class_name Session
extends Node
## A hunt shared over Lan. The host runs the real world: it simulates every
## hunter from their commands and owns all machines and damage. A guest moves
## its own hunter at once, is corrected towards the host, and draws friends and
## machines a moment in the past, between the last two reports.

signal roster_changed
signal travel(id: String, map: String) # guests: go to this hunt
signal closed(reason: String)
signal standings(list: Array)
signal wavering(on: bool) # connection lost, trying again

enum Role { OFF, HOST, GUEST }

const VERSION := "5"
const TICK := 1.0 / 60.0
const EVERY := 2 # physics ticks between reports: 30 a second
const LATE := 0.09 # seconds a guest draws others in the past
const RELAY := ["ring", "kick", "shake", "hit", "pulse", "blast", "burst"]
const COLORS := [Color(0.40, 0.17, 0.095), Color(0.10, 0.28, 0.42), Color(0.42, 0.34, 0.08), Color(0.12, 0.34, 0.16), Color(0.32, 0.14, 0.36), Color(0.42, 0.40, 0.38), Color(0.08, 0.34, 0.34), Color(0.42, 0.12, 0.22)]
const RESPAWN := 7.0
const DUEL_RESPAWN := 4.0
const WARD := 3.0
const CACHES := 18
const CACHE_BACK := 40.0
enum { HELLO = 1, WELCOME, ROSTER, REFUSE, READY, COMMANDS, REPORT, EVENTS, BYE }

var role := Role.OFF
var lan := Lan.new()
var main: Main
var me := 0
var room := "" # its name
var limit := 4
var roster := {} # id -> {name, ping, here}; the same on every device
var bodies := {} # id -> Player (friends only)
var names := {} # Player -> name
var score := {} # host: id -> {damage, felled, falls}
var arena := Arena.new(self)
var caches: Array[Dictionary] = [] # {at, node, wait}
var hunt := "" # running or chosen
var map := ""
var trip := 0 # counts journeys, so late answers are ignored
var correction := 0.0 # metres of the last fix, for tests
var fixes := 0
var compared := 0
var snaps := 0

var _links := {} # host: peer -> id
var _slots := {} # host: id -> {peer, key, queue, ack, ready, gone, kept}
var _events: Array = []
var _tick := 0
var _sent: Array[PackedByteArray] = []
var _past := {} # guest: tick -> [position, state]
var _reports: Array[Dictionary] = []
var _clock := 0.0
var _offset := -INF
var _machines := {} # guest: uid -> Machine
var _fallen := {}
var _apart := 0
var _supplies := 0
var _key := ""
var _address := ""
var _port := 0
var _retry := 0
var _quiet := 0.0 # guest: seconds in a fight without a word from the host
const QUIET := 8.0
var _retry_in := -1.0
var _rigs := {}
var _wait_ready := 0.0


func _ready() -> void:
	add_child(lan)
	add_child(arena)
	lan.joined.connect(func(_peer: int) -> void: pass)
	lan.left.connect(_on_left)
	lan.received.connect(_on_packet)
	lan.connected.connect(func() -> void: lan.send(_pack(HELLO, [VERSION, _key, my_name(), my_look()]), true))
	lan.failed.connect(_on_failed)


## The host judges its own place before its record is written.
func settle_own() -> void:
	_judge(table())


static var sides := {} # id -> team, while there are teams


## The same colour for text and markers.
static func bright(id: int) -> Color:
	if sides.has(id):
		return Arena.TEAM_TINT[sides[id]]
	var c: Color = COLORS[(id - 1) % COLORS.size()]
	return Color.from_hsv(c.h, minf(c.s, 0.62), 1.0)


func on() -> bool:
	return role != Role.OFF


func guest() -> bool:
	return role == Role.GUEST


static func my_name() -> String:
	var n := String(Settings.get_value("hunter_name")).strip_edges().left(16)
	return n if n != "" else "Hunter"


static func my_look() -> Array:
	return Settings.get_value("look").map(func(x: Variant) -> int: return int(x))


func _pack(kind: int, body: Variant) -> PackedByteArray:
	var b := PackedByteArray([kind])
	b.append_array(var_to_bytes(body)) # plain data only; objects are never encoded or accepted
	return b


# ---- opening and closing ------------------------------------------------------

func host(title: String, seats: int, port := Lan.PORT) -> Error:
	close()
	var err := lan.host(port)
	if err != OK:
		return err
	role = Role.HOST
	room = title if title.strip_edges() != "" else my_name() + "'s hunt"
	limit = clampi(seats, 2, 8)
	me = 1
	roster = {1: {"name": my_name(), "ping": 0, "here": true, "look": my_look()}}
	score = {}
	_announce(port)
	arena.seat_bots()
	roster_changed.emit()
	return OK


func _announce(port := 0) -> void:
	lan.room = {"key": lan.room.get("key", str(randi())), "name": room, "host": my_name(), "players": roster.values().filter(func(r: Dictionary) -> bool: return not r.get("bot", false)).size(), "max": limit, "version": VERSION,
		"hunt": (Arena.MODES[arena.mode()].title if hunt == "duel" else Hunts.LIST[hunt].title) if hunt != "" else "Choosing", "port": port if port else lan.room.get("port", Lan.PORT)}


func join(address: String, port := Lan.PORT) -> Error:
	close()
	_address = address
	_port = port
	if _key == "":
		_key = "%x%x" % [randi(), randi()]
	_retry = 0
	var err := lan.join(address, port)
	if err == OK:
		role = Role.GUEST
	return err


func close(reason := "") -> void:
	if role == Role.HOST:
		lan.send(_pack(BYE, "The host closed the game."), true)
	elif role == Role.GUEST:
		lan.send(_pack(BYE, ""), true)
	lan.flush()
	var was := role
	role = Role.OFF
	lan.close(true)
	_forget_world()
	roster.clear()
	_links.clear()
	_slots.clear()
	_retry_in = -1.0
	hunt = ""
	if main:
		main.hunts.mirror = false
		main.hunts.party = 1
		if is_instance_valid(main.combat):
			main.combat.authority = true
	if was != Role.OFF and reason != "":
		closed.emit(reason)


func _on_failed() -> void:
	if role != Role.GUEST:
		return
	if me == 0 and _retry == 0:
		close("No answer from that game.")
	elif _retry >= 6:
		close("The host is gone.")
	else:
		_retry += 1
		_retry_in = 1.5
		wavering.emit(true)


func _on_left(peer: int) -> void:
	if not _links.has(peer):
		return
	var id: int = _links[peer]
	_links.erase(peer)
	var s: Dictionary = _slots[id]
	s.peer = 0
	s.gone = 45.0 # their place is kept this long
	if bodies.has(id):
		var p: Player = bodies[id]
		s.kept = {"health": p.vitals.health, "quiver": p.arms.quiver.duplicate(), "medkits": p.arms.medkits, "bombs": p.arms.bombs, "at": p.position, "down": not p.vitals.alive}
	_remove_body(id)
	roster[id].here = false
	_tell(["note", "%s lost the connection" % roster[id].name, false])
	main.hud.note("%s lost the connection" % roster[id].name)
	_send_roster()


func _send_roster() -> void:
	_take_sides()
	for id in roster:
		if _slots.has(id) and _slots[id].peer:
			roster[id].ping = lan.ping(_slots[id].peer)
	lan.send(_pack(ROSTER, [roster, arena.rules]), true)
	_announce()
	roster_changed.emit()


## Rosters say who is on which side; everything else asks here.
func _take_sides() -> void:
	sides = {}
	if arena.mode() == "teams":
		if role == Role.HOST:
			arena.share_sides()
		for id: int in roster:
			sides[id] = arena.team(id)
	for id: int in bodies:
		bodies[id].team = arena.team(id)
	if main and is_instance_valid(main.player):
		main.player.team = arena.team(me) if dueling() else 0


# ---- journeys ------------------------------------------------------------------

## Host: everyone goes to this hunt.
func begin(id: String, to: String) -> void:
	hunt = id
	map = to
	trip += 1
	_forget_world()
	arena.round_ = 1
	arena.began = 0.0
	arena.seat_bots()
	_take_sides()
	for s in _slots.values():
		s.ready = false
		s.queue.clear()
		s.kept = {}
	for i in roster:
		score[i] = _blank()
	lan.send(_pack(ROSTER, [roster, arena.rules]), true)
	lan.send(_pack(EVENTS, [["travel", id, to, trip, _rules()]]), true)
	_announce()


func _rules() -> Dictionary:
	return arena.rules.merged({"difficulty": main.hunts.difficulty})


static func _blank() -> Dictionary:
	return {"damage": 0.0, "felled": 0, "falls": 0, "wins": 0, "crown": 0}


func dueling() -> bool:
	return on() and hunt == "duel"


func _forget_world() -> void:
	arena.clear()
	for x in caches:
		if is_instance_valid(x.node):
			x.node.queue_free()
	caches.clear()
	for id in bodies.keys():
		_remove_body(id)
	_machines.clear()
	_reports.clear()
	_past.clear()
	_events.clear()
	_sent.clear()
	_fallen.clear()
	_offset = -INF


## Called by Main once a map stands and its own hunter is in it.
func enter() -> void:
	var c := main.combat
	if role == Role.OFF:
		return
	names[main.player] = my_name()
	c.authority = role == Role.HOST
	c.duel = dueling()
	main.player.dueling = c.duel
	main.player.power = 1.0
	main.player.ward = WARD if c.duel else 0.0
	main.hunts.minutes = arena.rules.minutes
	main.player.team = arena.team(me) if c.duel else 0
	main.player.haste = 0.0
	main.player.might = 0.0
	main.player.soar = 0.0
	arena.enter()
	if c.duel:
		_lay_caches()
		if not main.player.scanned.is_connected(_on_scan):
			main.player.scanned.connect(_on_scan.bind(main.player))
			main.player.cloaked.connect(func(on_: bool) -> void: Sounds.ui("focus" if on_ else "unfocus", -6.0))
	main.hunts.mirror = role == Role.GUEST
	if role == Role.HOST:
		if not c.relayed.is_connected(_on_relay):
			c.relayed.connect(_on_relay)
			main.hunts.spawned.connect(_on_spawn) if not main.hunts.spawned.is_connected(_on_spawn) else null
			main.hunts.time_up.connect(_settle) if not main.hunts.time_up.is_connected(_settle) else null
			main.hunts.felled.connect(fell) if not main.hunts.felled.is_connected(fell) else null
			main.hunts.message.connect(_on_message) if not main.hunts.message.is_connected(_on_message) else null
			main.player.vitals.died.connect(_on_fall.bind(1))
			main.player.arms.struck.connect(_on_own_hit)
			main.player.burst.connect(func() -> void: _tell(["burst", 1]))
		if c.duel:
			arena.field_bots()
	else:
		if not main.player.acted.is_connected(_on_acted):
			main.player.acted.connect(_on_acted)
		lan.send(_pack(READY, trip), true)


func _dress(id: int, p: Player) -> void:
	p.controlled = false
	p.water_level = main.player.water_level
	bodies[id] = p
	names[p] = roster[id].name if roster.has(id) else "Hunter"
	p.team = arena.team(id) if dueling() else 0
	p.pads = main.player.pads
	main.world.add_child(p)
	var rig := SurvivorRig.new()
	rig.player = p
	rig.style = outfit(roster.get(id, {}).get("look", [id, id, id]))
	if sides.has(id): # sides must read at a glance
		var cloth: Color = Arena.TEAM_TINT[sides[id]]
		rig.style = {"scarf": cloth * 0.75, "jacket": (cloth * 0.42).lerp(Color(0.22, 0.24, 0.21), 0.25), "coat": (cloth * 0.42).lerp(Color(0.21, 0.24, 0.2), 0.25)}
	main.world.add_child(rig)
	rig.stepped.connect(main._on_step)
	_rigs[id] = rig
	p.dueling = dueling()
	main.combat.enlist(p)


## Three picks from COLORS: scarf, jacket, coat. -1 keeps the cloth as it is.
static func outfit(look: Variant) -> Dictionary:
	var out := {}
	if look is Array and look.size() == 3:
		for i in 3:
			var n := int(look[i]) if look[i] is int or look[i] is float else -1
			if n >= 0:
				var c: Color = COLORS[n % COLORS.size()]
				out[["scarf", "jacket", "coat"][i]] = c if i == 0 else c.lerp(Color(0.22, 0.24, 0.21), 0.35)
	return out


func _remove_body(id: int) -> void:
	if not bodies.has(id):
		return
	var p: Player = bodies[id]
	bodies.erase(id)
	if is_instance_valid(p):
		names.erase(p)
		if main and is_instance_valid(main.combat):
			main.combat.hunters.erase(p)
			for m in main.combat.machines:
				if m.target == p:
					m.target = null
		p.queue_free()
	if is_instance_valid(_rigs.get(id)):
		_rigs[id].queue_free()
	_rigs.erase(id)


func everyone() -> Dictionary: # id -> Player, on the host
	var all := bodies.duplicate()
	all[me] = main.player
	return all


func _id_of(p: Player) -> int:
	if p == main.player:
		return me
	var id: Variant = bodies.find_key(p)
	return id if id != null else 0


# ---- the host ------------------------------------------------------------------

func _on_packet(peer: int, data: PackedByteArray) -> void:
	if data.size() < 2:
		return
	var kind := data[0]
	if role == Role.HOST:
		_from_guest(peer, kind, data)
	elif role == Role.GUEST:
		_quiet = 0.0
		_from_host(kind, data)


func _from_guest(peer: int, kind: int, data: PackedByteArray) -> void:
	if kind == HELLO:
		var said: Variant = bytes_to_var(data.slice(1)) if data.size() < 400 else null
		if not (said is Array and said.size() == 4 and said[0] is String and said[1] is String and said[2] is String and said[3] is Array and said[3].size() == 3):
			lan.drop(peer)
			return
		_admit(peer, said)
		return
	var id: int = _links.get(peer, 0)
	if id == 0:
		return
	var s: Dictionary = _slots[id]
	match kind:
		READY:
			var said: Variant = bytes_to_var(data.slice(1))
			if said is int and said == trip and not s.ready:
				s.ready = true
				_arrive(id)
		COMMANDS:
			if not s.ready or data.size() < 5 or (data.size() - 5) % PlayerCommand.SIZE != 0 or data.size() > 5 + PlayerCommand.SIZE * 12:
				return
			if bodies.has(id):
				main.combat.lag[bodies[id]] = clampi(_tick - data.decode_u32(1), 0, Combat.TRAIL - 1)
			for i in (data.size() - 5) / PlayerCommand.SIZE:
				var c := PlayerCommand.decode(data.slice(5 + i * PlayerCommand.SIZE, 5 + (i + 1) * PlayerCommand.SIZE))
				if c and c.tick > s.newest and s.queue.size() < 40:
					s.newest = c.tick
					s.queue.append(c)
		BYE:
			var who: String = roster[id].name
			_remove_body(id)
			_links.erase(peer)
			_slots.erase(id)
			roster.erase(id)
			_tell(["note", who + " left", false])
			main.hud.note(who + " left")
			_send_roster()


func _admit(peer: int, said: Array) -> void:
	var id := 0
	for i in _slots:
		if _slots[i].key == said[1]: # someone coming back
			id = i
	if said[0] != VERSION:
		lan.send(_pack(REFUSE, "That game runs a different version of WILDFRONT."), true, peer)
		return
	if id == 0:
		if roster.size() >= limit:
			var spare := roster.keys().filter(func(i: int) -> bool: return roster[i].get("bot", false))
			if spare.is_empty():
				lan.send(_pack(REFUSE, "That game is full."), true, peer)
				return
			arena.dismiss(spare[-1]) # people before machines
		id = 2
		while roster.has(id):
			id += 1
		_slots[id] = {"peer": peer, "key": said[1], "queue": [], "newest": 0, "ack": 0, "ready": false, "gone": 0.0, "kept": {}, "dry": 0}
		score[id] = _blank()
	else:
		if _slots[id].peer:
			_links.erase(_slots[id].peer)
			lan.drop(_slots[id].peer)
			_remove_body(id)
		_slots[id].merge({"peer": peer, "queue": [], "newest": 0, "ack": 0, "ready": false, "gone": 0.0}, true)
	_links[peer] = id
	var who := String(said[2]).strip_edges().left(16)
	roster[id] = {"name": who if who != "" else "Hunter %d" % id, "ping": 0, "here": true, "look": said[3].map(func(x: Variant) -> int: return int(x) if x is int else -1)}
	arena.seat_bots()
	var travelling: Array = [hunt, map, trip, _rules()] if hunt != "" and main.hunts.running else []
	lan.send(_pack(WELCOME, [id, room, limit, travelling]), true, peer)
	main.hud.note("%s joined" % roster[id].name)
	_tell(["note", "%s joined" % roster[id].name, false])
	_send_roster()


## A guest's world is built: put their hunter in it and tell them what stands there.
func _arrive(id: int) -> void:
	var s: Dictionary = _slots[id]
	var p := Player.new()
	var where: Array = main._approach(hunt, true if s.kept else false, id)
	var down: bool = s.kept.get("down", false) # left while felled: they stand up afresh, or wait for the round
	p.position = s.kept.at if s.kept and not down else main.world.field.ground(where[0]) + Vector3.UP * 0.1
	p.facing = where[1]
	_dress(id, p)
	if s.kept:
		p.vitals.health = p.vitals.health if down else s.kept.health
		p.arms.quiver = s.kept.quiver
		p.arms.medkits = s.kept.medkits
		p.arms.bombs = s.kept.bombs
		s.kept = {}
	_judge_body(id, p)
	p.ward = WARD if dueling() else 0.0
	p.reset_physics_interpolation()
	if arena.mode() == "last" and dueling() and (down or arena.clock() > 25.0): # wait for the next round
		p.vitals.damage(9999.0, "wait")
		_fallen.erase(id)
	var h := main.hunts
	var state := [["start", hunt, h.difficulty, h.wave, h.kills, h.elapsed], ["sky", main.world.time_of_day, main.world._weather_time], ["scores", _tally()], ["caches", caches.map(func(x: Dictionary) -> bool: return x.wait <= 0.0)], ["place", id, p.position, p.facing, false], ["supplies", p.arms.quiver, p.arms.medkits, p.arms.bombs]]
	if dueling():
		state.append(["clock", h.elapsed])
		state.append(["round", arena.round_, arena.began])
		state.append(["streak", arena.streak.duplicate()])
		if arena.crown.has("node"):
			state.append(["crown", arena.crown.holder, arena.crown.at])
		if arena.drop.has("at"):
			state.append(["drop", arena.drop.at])
		for i in arena.orbs.size():
			if not arena.orbs[i].node.visible:
				state.append(["orb", i, false, 0])
	for m in main.combat.machines:
		state.append(_describe(m))
	lan.send(_pack(EVENTS, state), true, s.peer)
	h.party = roster.values().filter(func(r: Dictionary) -> bool: return r.here).size()


## Listens to what a hunter of the host's world does and suffers.
func _judge_body(id: int, p: Player) -> void:
	p.arms.struck.connect(func(at: Vector3, amount: float, critical: bool, killed: bool) -> void:
		score[id].damage += amount
		score[id].felled += int(killed)
		if _slots.has(id) and _slots[id].peer:
			lan.send(_pack(EVENTS, [["struck", at, amount, critical, killed]]), true, _slots[id].peer))
	p.burst.connect(func() -> void:
		main.combat.effects.wingburst(p.global_position)
		Sounds.play("wing", p.global_position, 0.0)
		_tell(["burst", id]))
	p.launched.connect(func() -> void: main.combat.cast("ring", [p.global_position, Color(0.35, 0.8, 1.0), 5.0], p))
	p.vitals.died.connect(_on_fall.bind(id))
	p.scanned.connect(_on_scan.bind(p))
	p.ward = WARD if dueling() else 0.0


func _describe(m: Machine) -> Array:
	return ["machine", m.uid, m.kind, m.position, m.rotation.y, m.armor.keys(), m.full]


func _on_spawn(m: Machine) -> void:
	_tell.call_deferred(_describe(m)) # after its armour and place are settled


func _on_message(text: String, big: bool) -> void:
	_tell(["note", text, big])
	if big:
		_tell(["wave", main.hunts.wave, main.hunts.kills])


func _on_own_hit(_at: Vector3, amount: float, _critical: bool, killed: bool) -> void:
	score[1].damage += amount
	score[1].felled += int(killed)


func _on_fall(by: Object, part: String, id: int) -> void:
	if role != Role.HOST or not main.hunts.running:
		return
	if part == "wait":
		return
	if not (dueling() and arena.mode() == "last"):
		_fallen[id] = DUEL_RESPAWN if dueling() else RESPAWN
	score[id].falls += 1
	var killer := _id_of(by) if by is Player else 0
	var line := "%s was caught outside the zone" % roster[id].name if part == "zone" else "%s fell" % roster[id].name
	if killer and killer != id:
		line = "%s  →  %s%s" % [roster[killer].name, roster[id].name, "   headshot" if part == "head" else ""]
	if dueling():
		main.hud.feed(line, bright(killer if killer else id))
		_tell(["feed", line, killer if killer else id])
		arena.on_fall(killer, id)
		if arena.mode() != "last" and int(roster[id].get("bot", false)) == 0 and id != me:
			_tell(["fallen", id, line])
		elif id == me and killer:
			main.hud.fell_to = roster[killer].name
	else:
		_on_message(line, false)
		main.hud.note(line)
	_count.call_deferred() # `struck` credits the winner a moment after this


func _count() -> void:
	if role != Role.HOST:
		return
	_tell(["scores", _tally()])
	if dueling() and arena.reached():
		_settle()


func _settle() -> void:
	if main.hunts.running:
		settle_own()
		main.hunts.finish(true)


func _tally() -> Dictionary:
	var out := {}
	for i in score:
		out[i] = [score[i].felled, score[i].falls, score[i].wins, score[i].crown]
	return out


# ---- supplies hidden around the map ------------------------------------------------

func _lay_caches() -> void:
	var f := main.world.field
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([main.world.map, trip]) # the same places on every device
	var names_ := f.places.keys()
	for i in 400:
		if caches.size() >= CACHES:
			break
		var at := Vector2.ZERO
		if i < names_.size() * 2:
			var place: Dictionary = f.places[names_[i % names_.size()]]
			at = Vector2(place.at.x, place.at.z) + Vector2.from_angle(rng.randf() * TAU) * rng.randf_range(4.0, 24.0)
		else:
			at = Vector2(rng.randf_range(-400, 400), rng.randf_range(-400, 400))
		var h := f.height(at.x, at.y)
		if h < TerrainField.WATER + 0.3 or f.normal(at.x, at.y).y < 0.90 or caches.any(func(x: Dictionary) -> bool: return Vector2(x.at.x, x.at.z).distance_to(at) < 45.0):
			continue
		var node := main.combat.effects.cache()
		node.position = f.ground(at)
		node.rotation.y = rng.randf() * TAU
		caches.append({"at": node.position, "node": node, "wait": 0.0})


func _tend_caches(delta: float) -> void:
	var all := everyone()
	for i in caches.size():
		var x := caches[i]
		if x.wait > 0.0:
			x.wait -= delta
			if x.wait <= 0.0:
				x.node.visible = true
				_tell(["cache", i, true])
			continue
		for id: int in all:
			var p: Player = all[id]
			if p.vitals.alive and p.global_position.distance_to(x.at) < 1.9:
				x.wait = CACHE_BACK
				x.node.visible = false
				p.arms.refill(0.4)
				p.vitals.heal(40.0)
				p.power = 1.0
				_tell(["cache", i, false])
				_tell(["took", id, p.arms.quiver.duplicate(), p.arms.medkits, p.arms.bombs])
				if id == me:
					_boast()
				break


func _boast() -> void:
	main.hud.note("Supplies found")
	Sounds.ui("hit", -4.0)


## A pulse that shows who is near, and tells them so. A cloak hides from it
## except at close range.
func _on_scan(by: Player) -> void:
	main.combat.effects.ring(by.global_position, Color(0.55, 0.40, 1.0), 14.0, 0.7)
	Sounds.play("focus", by.global_position, 0.0)
	if role == Role.HOST:
		_tell(["fx", "ring", [by.global_position, Color(0.55, 0.40, 1.0), 14.0, 0.7]], _id_of(by))
	var all := everyone()
	for id: int in all:
		var p: Player = all[id]
		if p == by or not p.vitals.alive or p.global_position.distance_to(by.global_position) > (12.0 if p.cloak > 0.0 else 70.0):
			continue
		if by == main.player:
			main.hud.revealed[id] = main.hud._time + 4.0
		if role == Role.HOST:
			if id == me:
				main.hud.tip("You were seen!", 1.8)
			else:
				_tell(["seen", id])


## Events reach everyone after this tick, in order, exactly once.
func _tell(event: Array, but := 0) -> void:
	if role == Role.HOST:
		_events.append([event, but])


func _on_relay(event: Array, by: Player) -> void:
	if role != Role.HOST:
		return
	for i in event.size():
		if event[i] is Player:
			event[i] = _id_of(event[i])
	_tell(event, _id_of(by) if by else 0)


func fell(m: Machine) -> void:
	_tell(["fell", m.uid])


func finish(won: bool) -> void:
	_tell(["finish", won, main.hunts.wave, main.hunts.kills, main.hunts.elapsed, table()])
	standings.emit(table())


func _judge(list: Array) -> void:
	for i in list.size():
		if list[i][4] == me:
			main.hunts.outcome = {"place": i + 1 if list[i][5] == 0 or list[i][5] != list[0][5] else 1, "felled": list[i][2]}


func table() -> Array:
	var out := []
	for id in score:
		if roster.has(id):
			out.append([roster[id].name, int(score[id].damage), score[id].felled, score[id].falls, id, arena.team(id), arena.points(id) if dueling() else 0])
	if dueling(): # most falls caused, then fewest suffered, then damage
		var side := {0: 0, 1: arena.team_points(1), 2: arena.team_points(2)}
		out.sort_custom(func(a: Array, b: Array) -> bool: return [-side[a[5]], -a[6], a[3], -a[1]] < [-side[b[5]], -b[6], b[3], -b[1]])
	else:
		out.sort_custom(func(a: Array, b: Array) -> bool: return a[1] > b[1])
	return out


func _host_tick(delta: float) -> void:
	for id: int in _slots.keys():
		var s: Dictionary = _slots[id]
		if s.gone > 0.0:
			s.gone -= delta
			if s.gone <= 0.0:
				_slots.erase(id)
				roster.erase(id)
				_send_roster()
			continue
		if not bodies.has(id):
			continue
		# One command per tick; two when they pile up, none when they are late.
		var turns := 0 if s.queue.is_empty() else (2 if s.queue.size() > 6 else 1)
		if s.dry > 0 and s.queue.size() < 3 and s.dry < 12: # rebuild a small cushion after running dry
			turns = 0
			s.dry += 1
		elif turns == 0:
			s.dry = 1
		else:
			s.dry = 0
		for i in turns:
			var c: PlayerCommand = s.queue.pop_front()
			s.ack = c.tick
			bodies[id].simulate(c, TICK)
	if dueling() and main.hunts.running:
		_tend_caches(delta)
		for p: Player in everyone().values():
			if p.burning > 0.0 and p.vitals.alive and _tick % 30 == 0:
				var last: Object = p.get_meta("lit") if p.has_meta("lit") and is_instance_valid(p.get_meta("lit")) else null
				_burn(p, last)
	_tend_fallen(delta)
	if _tick % 60 == 0:
		_send_roster()


func _burn(p: Player, by: Object) -> void:
	_tell(["hurt", _id_of(p), 3.0, p.global_position + Vector3.UP, 0.0])
	p.vitals.damage(3.0, "torso", p.global_position + Vector3.UP, by)
	if by is Player:
		by.arms.struck.emit(p.global_position + Vector3.UP * 1.4, 3.0, false, not p.vitals.alive)


func _tend_fallen(delta: float) -> void:
	if not main.hunts.running:
		return
	var all := everyone()
	if main.hunts.info.get("endless", false) and all.values().all(func(p: Player) -> bool: return not p.vitals.alive):
		main.hunts.finish(false)
		return
	for id in _fallen.keys():
		_fallen[id] -= delta
		if _fallen[id] > 0.0:
			continue
		_fallen.erase(id)
		if not all.has(id):
			continue
		bring_back(id)


## Stands a fallen hunter up again somewhere safe.
func bring_back(id: int, full := false) -> void:
	var p: Player = everyone().get(id)
	if p == null:
		return
	var where: Array = main._approach(hunt, true, id)
	p.arms.refill(1.0 if full else 0.25)
	if id == me:
		main._place(where, true)
	else:
		p.position = main.world.field.ground(where[0]) + Vector3.UP * 0.1
		p.velocity = Vector3.ZERO
		p.facing = where[1]
		p.state = Player.State.AIR
		p.vitals.revive()
		p.reset_physics_interpolation()
	p.chill = 0.0
	p.burning = 0.0
	p.ward = WARD if dueling() else 0.0
	_tell(["place", id, p.position, where[1], true])
	if id != me:
		_tell(["supplies_of", id, p.arms.quiver, p.arms.medkits, p.arms.bombs])


func _flush() -> void:
	if _events.is_empty():
		return
	for id in _slots:
		if _slots[id].ready and _slots[id].peer:
			var mine := _events.filter(func(e: Array) -> bool: return e[1] != id).map(func(e: Array) -> Array: return e[0])
			if mine.size():
				lan.send(_pack(EVENTS, mine), true, _slots[id].peer)
	_events.clear()


static func _s16(v: float, unit: float) -> int:
	return clampi(roundi(v * unit), -32767, 32767)


static func _put_player(b: StreamPeerBuffer, id: int, p: Player) -> void:
	b.put_u8(id)
	for v in [p.position.x, p.position.y, p.position.z]:
		b.put_float(v)
	for v in [p.velocity.x, p.velocity.y, p.velocity.z]:
		b.put_16(_s16(v, 500.0))
	b.put_16(_s16(wrapf(p.facing, -PI, PI), 10000.0))
	b.put_16(_s16(wrapf(p.command.yaw, -PI, PI), 10000.0))
	b.put_16(_s16(p.command.pitch, 10000.0))
	b.put_8(roundi(p.command.move.x * 127))
	b.put_8(roundi(p.command.move.y * 127))
	b.put_u8(p.state)
	b.put_u8(clampi(roundi(p.state_time() * 50.0), 0, 255))
	b.put_u8(int(p.crouching) | int(p.aiming) << 1 | int(p.sprinting) << 2 | int(p.vitals.alive) << 3 | int(p.arms.drawing) << 4 | int(p.arms.raised > 0.0) << 5 | int(p.cloak > 0.0) << 6 | int(p.ward > 0.0) << 7)
	b.put_u8(roundi(p.arms.draw * 255))
	b.put_u8((["", "swing", "heal", "throw"].find(p.arms.action)) | p.arms.step << 2 | Arrows.ORDER.find(p.arms.kind) << 4)
	b.put_u8(roundi(p.arms.progress() * 255))
	b.put_u8(roundi(p.wing * 255))
	b.put_8(clampi(roundi(p.bank * 100), -127, 127))
	b.put_u8(ceili(clampf(p.vitals.health, 0, Vitals.MAX) * 2.55))
	b.put_u8(clampi(roundi(p.vitals.armor), 0, 255))
	b.put_u8(int(p.haste > 0.0) | int(p.might > 0.0) << 1 | int(p.soar > 0.0) << 2)


static func _get_player(b: StreamPeerBuffer) -> Dictionary:
	var d := {"id": b.get_u8(), "at": Vector3(b.get_float(), b.get_float(), b.get_float()), "v": Vector3(b.get_16(), b.get_16(), b.get_16()) / 500.0,
		"facing": b.get_16() / 10000.0, "yaw": b.get_16() / 10000.0, "pitch": b.get_16() / 10000.0, "move": Vector2(b.get_8(), b.get_8()) / 127.0,
		"state": b.get_u8(), "time": b.get_u8() / 50.0, "flags": b.get_u8(), "draw": b.get_u8() / 255.0}
	var act := b.get_u8()
	d.action = ["", "swing", "heal", "throw"][act & 3]
	d.step = act >> 2 & 3
	d.kind = Arrows.ORDER[mini(act >> 4, Arrows.ORDER.size() - 1)]
	d.progress = b.get_u8() / 255.0
	d.wing = b.get_u8() / 255.0
	d.bank = b.get_8() / 100.0
	d.health = b.get_u8() / 2.55
	d.armor = float(b.get_u8())
	d.boosts = b.get_u8()
	return d


static func _put_machine(b: StreamPeerBuffer, m: Machine) -> void:
	b.put_u16(m.uid)
	b.put_16(_s16(m.position.x, 60.0))
	b.put_u16(clampi(roundi((m.position.y + 20.0) * 100.0), 0, 65535))
	b.put_16(_s16(m.position.z, 60.0))
	b.put_16(_s16(wrapf(m.rotation.y, -PI, PI), 10000.0))
	b.put_u8(m.state)
	b.put_u8(Machine.TIMING.keys().find(m.move) + 1)
	b.put_u16(roundi(clampf(m.health_share(), 0, 1) * 65535))
	b.put_8(clampi(roundi(m.rig.gaze.x * 60), -127, 127))
	b.put_8(clampi(roundi(m.rig.gaze.y * 60), -127, 127))
	for v in [m.rig.crouch, m.rig.rear, m.rig.jaw, m.rig.strike[0], m.rig.strike[1], m.rig.fallen]:
		b.put_u8(roundi(clampf(v, 0, 1) * 255))
	b.put_8(clampi(roundi(m.rig.tail_swing * 60), -127, 127))
	b.put_8(clampi(roundi(m.rig.limp * 100), -127, 127))
	for e in ["frost", "burn", "shock"]:
		b.put_u8(roundi(clampf(m.gauge[e], 0, 100)) if m.status[e] <= 0.0 else 100 + clampi(ceili(m.status[e] * 10), 1, 150))


static func _get_machine(b: StreamPeerBuffer) -> Dictionary:
	var d := {"uid": b.get_u16(), "at": Vector3(b.get_16() / 60.0, b.get_u16() / 100.0 - 20.0, b.get_16() / 60.0), "yaw": b.get_16() / 10000.0, "state": b.get_u8(), "move": b.get_u8(),
		"health": b.get_u16() / 65535.0, "gaze": Vector2(b.get_8(), b.get_8()) / 60.0, "pose": []}
	for i in 6:
		d.pose.append(b.get_u8() / 255.0)
	d.tail = b.get_8() / 60.0
	d.limp = b.get_8() / 100.0
	d.elements = [b.get_u8(), b.get_u8(), b.get_u8()]
	return d


func _report() -> void:
	var all := everyone()
	for id: int in _slots:
		var s: Dictionary = _slots[id]
		if not s.ready or s.peer == 0 or not bodies.has(id):
			continue
		var b := StreamPeerBuffer.new()
		b.put_u8(REPORT)
		b.put_u32(_tick)
		b.put_u32(s.ack)
		b.put_u8(all.size())
		for i: int in all:
			_put_player(b, i, all[i])
		# Near machines every time, far ones in turn: a report stays inside one packet.
		var list: Array[Machine] = []
		for m in main.combat.machines:
			if m.state != Machine.State.DEAD or m._time < 1.0:
				if m.position.distance_to(bodies[id].position) < 140.0 or (m.uid + _tick / EVERY) % 8 == 0:
					list.append(m)
		list = list.slice(0, 20)
		b.put_u8(list.size())
		for m in list:
			_put_machine(b, m)
		lan.send(b.data_array, false, s.peer)


# ---- the guest ------------------------------------------------------------------

func _from_host(kind: int, data: PackedByteArray) -> void:
	if kind == REPORT:
		_take_report(data)
		return
	var said: Variant = bytes_to_var(data.slice(1))
	match kind:
		WELCOME:
			if not (said is Array and said.size() == 4):
				return
			me = said[0]
			room = said[1]
			limit = said[2]
			_retry = 0
			wavering.emit(false)
			if said[3] is Array and said[3].size() == 4:
				_depart(said[3][0], said[3][1], said[3][2], said[3][3])
			roster_changed.emit()
		ROSTER:
			if said is Array and said.size() == 2 and said[0] is Dictionary and said[1] is Dictionary:
				roster = said[0]
				arena.adopt(said[1])
				_take_sides()
				for id in bodies:
					if roster.has(id):
						names[bodies[id]] = roster[id].name
				roster_changed.emit()
		REFUSE, BYE:
			close(str(said))
		EVENTS:
			if said is Array:
				for e in said:
					if e is Array and e.size() > 0 and role == Role.GUEST:
						_play(e)


func _depart(id: String, to: String, journey: int, rules: Dictionary) -> void:
	if not Hunts.LIST.has(id) or not TerrainField.MAPS.has(to):
		return
	hunt = id
	map = to
	trip = journey
	main.hunts.difficulty = str(rules.get("difficulty", "normal"))
	_forget_world()
	arena.adopt(rules)
	arena.round_ = 1
	arena.began = 0.0
	_take_sides()
	travel.emit(id, to)


func _play(e: Array) -> void:
	var c := main.combat
	match e[0]:
		"travel":
			_depart(e[1], e[2], e[3], e[4])
		"start":
			main.hunts.difficulty = e[2]
			main.hunts.start(e[1], c, main.world.field)
			main.hunts.wave = e[3]
			main.hunts.kills = e[4]
			main.hunts.elapsed = e[5]
		"sky":
			main.world.time_of_day = e[1]
			main.world._weather_time = e[2]
		"scores":
			for i in e[1]:
				score[i] = {"damage": 0.0, "felled": e[1][i][0], "falls": e[1][i][1], "wins": e[1][i][2], "crown": e[1][i][3]}
		"caches":
			for i in mini(e[1].size(), caches.size()):
				caches[i].node.visible = e[1][i]
		"cache":
			if e[1] < caches.size():
				caches[e[1]].node.visible = e[2]
		"took":
			if e[1] == me:
				_supply(e[2], e[3], e[4])
				main.player.power = 1.0
				_boast()
		"seen":
			if e[1] == me:
				main.hud.tip("You were seen!", 1.8)
		"afflict":
			if e[1] == me:
				c.afflict(main.player, e[2])
		"machine":
			_build(e)
		"note":
			main.hud.note(e[1], e[2])
		"feed":
			main.hud.feed(e[1], bright(e[2]))
		"fallen":
			if e[1] == me:
				main.hud.fell_to = str(e[2]).get_slice("  →  ", 0) if "→" in str(e[2]) else ""
		"orb", "drop", "opened", "crown", "streak", "clock", "round":
			arena.play(e)
		"wave":
			main.hunts.wave = e[1]
			main.hunts.kills = e[2]
		"fx":
			if e[1] in RELAY:
				c.effects.callv(e[1], e[2])
		"say":
			if FileAccess.file_exists("res://assets/sounds/%s.wav.import" % e[1]) or ResourceLoader.exists("res://assets/sounds/%s.wav" % e[1]) or Sounds.VARIANTS.has(e[1]):
				Sounds.play(e[1], e[2], e[3])
		"loose":
			if bodies.has(e[1]):
				c.fly(bodies[e[1]], e[2], e[3], e[4], e[5])
				bodies[e[1]].arms.loosed.emit(e[2], e[3])
		"lob":
			if bodies.has(e[1]):
				c.lob(bodies[e[1]], e[2], e[3])
		"spit":
			c.spit(e[1], e[2], 0.0, e[3], e[4])
		"burst":
			if bodies.has(e[1]):
				c.effects.wingburst(bodies[e[1]].global_position)
				Sounds.play("wing", bodies[e[1]].global_position, 0.0)
		"shed":
			if _has(e[1]):
				_machines[e[1]].lose_part(e[2], e[3])
		"aura":
			if _has(e[1]):
				_machines[e[1]].status[e[2]] = e[3]
				c.effects.aura(_machines[e[1]], e[2], e[3])
		"fell":
			if _has(e[1]):
				var m: Machine = _machines[e[1]]
				m.vitals.alive = false
				m.vitals.health = 0.0
				m.become(Machine.State.DEAD)
				main.hunts._on_fell(m, null)
		"struck":
			main.player.arms.struck.emit(e[1], e[2], e[3], e[4])
		"hurt":
			if e[1] == me:
				var p := main.player
				p.unveil()
				p.vitals.damage(minf(e[2], maxf(p.vitals.health - 1.0, 0.0)), "torso", e[3]) # only the host may end a life
				if e[4] > 0.0:
					p.knock(((p.global_position - e[3]) * Vector3(1, 0, 1)).normalized() * e[4] + Vector3.UP * e[4] * 0.45)
		"place":
			if e[1] == me:
				main._put(e[2], e[3], e[4])
				main.player.ward = WARD if dueling() else 0.0
				main.player.chill = 0.0
				main.player.burning = 0.0
				_past.clear()
				_apart = 0
		"supplies":
			_supply(e[1], e[2], e[3])
		"supplies_of":
			if e[1] == me:
				_supply(e[2], e[3], e[4])
		"finish":
			standings.emit(e[5])
			main.hunts.wave = e[2]
			main.hunts.kills = e[3]
			main.hunts.elapsed = e[4]
			_judge(e[5])
			main.hunts.finish(e[1])


func _supply(quiver: Dictionary, medkits: int, bombs: int) -> void:
	var a := main.player.arms
	for k in a.quiver:
		a.quiver[k] = int(quiver.get(k, a.quiver[k]))
	a.medkits = medkits
	a.bombs = bombs
	a.changed.emit()


func _has(uid: int) -> bool:
	return _machines.has(uid) and is_instance_valid(_machines[uid])


func _build(e: Array) -> void:
	if _has(e[1]) or not Machine.KINDS.has(e[2]):
		return
	var m := Machine.new()
	main.combat.add_child(m)
	m.setup(e[2], main.combat, main.world.field, e[3], 1)
	m.puppet = true
	m.uid = e[1]
	m.position = e[3]
	m.rotation.y = e[4]
	m.full = e[6]
	m.vitals.health = e[6]
	for part in m.armor.keys():
		if part not in e[5]:
			m.lose_part(part, Vector3.UP, true)
	m.reset_physics_interpolation()
	_machines[e[1]] = m
	main.hunts._left.append(m)


func _take_report(data: PackedByteArray) -> void:
	var b := StreamPeerBuffer.new()
	b.data_array = data
	b.seek(1)
	var r := {"t": b.get_u32() * TICK, "ack": b.get_u32(), "hunters": {}, "machines": {}}
	if _reports.size() and r.t <= _reports[-1].t:
		return
	for i in b.get_u8():
		var d := _get_player(b)
		r.hunters[d.id] = d
	for i in b.get_u8():
		if b.get_available_bytes() < 26:
			break
		var d := _get_machine(b)
		r.machines[d.uid] = d
	# The least delayed report says how far apart the two clocks are.
	_offset = maxf(_offset - 0.0004, r.t - _clock)
	_reports.append(r)
	while _reports.size() > 40:
		_reports.pop_front()
	if r.hunters.has(me):
		_correct(r.hunters[me], r.ack)


## Compares where the host had us at a command with where we thought we were.
func _correct(d: Dictionary, ack: int) -> void:
	var p := main.player
	if (d.flags & 8) == 0 and p.vitals.alive:
		p.vitals.damage(9999.0)
	elif p.vitals.alive:
		p.vitals.health = d.health
		p.vitals.armor = d.armor
	if not _past.has(ack):
		return
	var then: Array = _past[ack]
	compared += 1
	var off: Vector3 = d.at - then[0]
	correction = off.length()
	_apart = _apart + 1 if then[1] != d.state else 0
	if correction > 2.5 or _apart > 14:
		snaps += 1
		p.position = d.at
		p.velocity = d.v
		if _apart > 14 and d.state != Player.State.VAULT:
			p._enter(d.state)
		p.reset_physics_interpolation()
		_past.clear()
		_apart = 0
	elif correction > 0.02:
		fixes += 1
		var nudge := off * 0.2
		p.position += nudge
		for t in _past:
			_past[t][0] += nudge


func _on_acted(c: PlayerCommand) -> void:
	if role != Role.GUEST or me == 0:
		return
	_past[c.tick] = [main.player.position, main.player.state]
	_past.erase(c.tick - 150)
	_sent.append(c.encode())
	if _sent.size() > 8:
		_sent.pop_front()
	if c.tick % 2 == 0: # each command travels four times, so a lost packet costs nothing
		var b := PackedByteArray([COMMANDS, 0, 0, 0, 0])
		b.encode_u32(1, maxi(int((_clock + _offset - LATE) / TICK), 0) if _offset > -1e9 else 0)
		for x in _sent:
			b.append_array(x)
		lan.send(b, false)


func _guest_tick(delta: float) -> void:
	if _reports.size() < 2 or not is_instance_valid(main.combat):
		return
	var now := _clock + _offset - LATE
	var i := _reports.size() - 1
	while i > 0 and _reports[i].t > now:
		i -= 1
	var a: Dictionary = _reports[i]
	var b: Dictionary = _reports[mini(i + 1, _reports.size() - 1)]
	var k := clampf((now - a.t) / maxf(b.t - a.t, 0.001), 0.0, 1.0)
	for id: int in b.hunters:
		if id != me:
			_move_friend(id, a.hunters.get(id, b.hunters[id]), b.hunters[id], k)
	for id in bodies.keys():
		if not b.hunters.has(id):
			_remove_body(id)
	for uid: int in b.machines:
		if _has(uid):
			_move_machine(_machines[uid], a.machines.get(uid, {}), b.machines[uid], k, delta)
	while _reports.size() > 3 and _reports[1].t < now:
		_reports.pop_front()


func _move_friend(id: int, a: Dictionary, b: Dictionary, k: float) -> void:
	if not bodies.has(id):
		var fresh := Player.new()
		fresh.position = b.at
		_dress(id, fresh)
		fresh.reset_physics_interpolation()
	var p: Player = bodies[id]
	var leap: bool = a.at.distance_to(b.at) > 6.0
	var to: Vector3 = b.at if leap else a.at.lerp(b.at, k)
	var far := p.position.distance_to(to) > 6.0
	p.position = to
	if far:
		p.reset_physics_interpolation()
	p.velocity = a.v.lerp(b.v, k)
	p.facing = lerp_angle(a.facing, b.facing, k)
	p.command.yaw = lerp_angle(a.yaw, b.yaw, k)
	p.command.pitch = lerpf(a.pitch, b.pitch, k)
	p.command.move = a.move.lerp(b.move, k)
	if p.state == Player.State.AIR and a.state == Player.State.GROUND:
		p.landing_speed = 5.0
	p.state = a.state
	p._state_time = a.time + k * EVERY * TICK
	p.crouching = a.flags & 1
	p._set_height(Player.CROUCH_HEIGHT if p.crouching or p.state in [Player.State.DODGE, Player.State.SLIDE, Player.State.KNOCK] else Player.STAND_HEIGHT)
	p.cloak = 1.0 if a.flags & 64 else 0.0
	p.ward = 1.0 if a.flags & 128 else 0.0
	p.aiming = a.flags & 2
	p.sprinting = a.flags & 4
	p.vitals.alive = a.flags & 8
	p.vitals.health = a.health
	p.vitals.armor = a.armor
	p.haste = float(a.boosts & 1)
	p.might = float(a.boosts >> 1 & 1)
	p.soar = float(a.boosts >> 2 & 1)
	p.arms.drawing = a.flags & 16
	p.arms.raised = 0.2 if a.flags & 32 else 0.0
	p.arms.draw = lerpf(a.draw, b.draw, k) if b.draw >= a.draw else a.draw
	p.arms.kind = a.kind
	if a.action == "swing" and (p.arms.action != "swing" or p.arms.step != a.step):
		p.arms.step = a.step
		p.arms.swung.emit(a.step)
	p.arms.action = a.action
	p.arms.step = a.step
	p.arms.action_length = 1.0
	p.arms.action_time = lerpf(a.progress, b.progress, k) if b.progress >= a.progress else a.progress
	p.wing = a.wing
	p.bank = lerpf(a.bank, b.bank, k)


func _move_machine(m: Machine, a: Dictionary, b: Dictionary, k: float, delta: float) -> void:
	if a.is_empty(): # a far one, reported now and then
		a = b
		k = 1.0 - exp(-3.0 * delta)
		m.position = m.position.lerp(b.at, k) if m.position.distance_to(b.at) < 25.0 else b.at
		m.rotation.y = lerp_angle(m.rotation.y, b.yaw, k)
	else:
		m.position = a.at.lerp(b.at, k)
		m.rotation.y = lerp_angle(a.yaw, b.yaw, k)
	if m.vitals.alive:
		m.move = Machine.TIMING.keys()[clampi(a.move - 1, 0, Machine.TIMING.size() - 1)]
		if a.state != Machine.State.DEAD: # its end is told as an event
			m.become(a.state)
		m.vitals.health = b.health * m.full
	var r := m.rig
	r.gaze = a.gaze.lerp(b.gaze, k)
	var mix := func(n: int) -> float: return lerpf(a.pose[n], b.pose[n], k)
	r.crouch = mix.call(0)
	r.rear = mix.call(1)
	r.jaw = mix.call(2)
	r.strike = [mix.call(3), mix.call(4)]
	r.fallen = maxf(mix.call(5), move_toward(r.fallen, 1.0, delta * 1.25) if m.state == Machine.State.DEAD else 0.0)
	r.tail_swing = lerpf(a.tail, b.tail, k)
	r.limp = lerpf(a.limp, b.limp, k)
	var n := 0
	for e in ["frost", "burn", "shock"]:
		var v: int = b.elements[n]
		m.gauge[e] = float(v) if v <= 100 else 0.0
		m.status[e] = (v - 100) / 10.0 if v > 100 else 0.0
		n += 1


# ---- every tick ------------------------------------------------------------------

func _physics_process(delta: float) -> void:
	if role == Role.OFF:
		if caches.size() and main.hunts.running and main.mode == Main.Mode.PLAYING:
			_tend_caches(delta) # supplies to find when hunting alone
		return
	_tick += 1
	_clock += delta
	if role == Role.HOST:
		_host_tick(delta)
		_flush()
		if _tick % EVERY == 0 and hunt != "":
			_report()
	else:
		if _retry_in > 0.0:
			_retry_in -= delta
			if _retry_in <= 0.0:
				lan.join(_address, _port)
				_quiet = 0.0
		elif hunt != "" and main.hunts.running and lan.active:
			_quiet += delta
			if _quiet > QUIET: # joined on paper, but nothing comes: knock again
				_quiet = 0.0
				lan.close()
				_on_failed()
		_guest_tick(delta)
