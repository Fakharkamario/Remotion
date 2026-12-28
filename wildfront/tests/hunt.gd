extends Node
## Combat checks and a bot that plays whole hunts through the same commands a
## person sends.   godot --headless --fixed-fps 60 res://tests/hunt.tscn -- moves | weapons | duel | bot HUNT [seconds]

var main: Main
var p: Player
var failures := 0
var checks := 0
var _tick := 0


func _ready() -> void:
	if OS.has_environment("COLLECT"):
		get_tree().node_added.connect(func(n: Node) -> void: _collect.call_deferred(n))
	var args := OS.get_cmdline_user_args()
	Settings.path = "user://test_hunt_%d.json" % OS.get_process_id()
	Settings.reload()
	main = Main.new()
	main.hunts = Hunts.new("user://test_record_%d.json" % OS.get_process_id())
	add_child(main)
	match args[0]:
		"moves":
			await _moves()
		"weapons":
			await _weapons()
		"duel":
			await _duel()
		"arena":
			await _fight_arena(args[1], args[2], float(args[3]) if args.size() > 3 else 240.0)
		"bot":
			await _bot(args[1], float(args[2]) if args.size() > 2 else 240.0)
	for f in [Settings.path, main.hunts._path]:
		for suffix in ["", ".bak"]:
			DirAccess.remove_absolute(f + suffix)
	print("%d checks, %d failed" % [checks, failures])
	get_tree().quit(1 if failures else 0)


func check(ok: bool, what: String) -> void:
	checks += 1
	failures += 0 if ok else 1
	print(("  ok   " if ok else "  FAIL ") + what)


func step(move := Vector2.ZERO, buttons := 0, yaw := 0.0, pitch := 0.0, slot := 0) -> void:
	await get_tree().physics_frame
	var c := PlayerCommand.new()
	_tick += 1
	c.tick = _tick
	c.move = move
	c.buttons = buttons
	c.yaw = wrapf(yaw, -PI, PI)
	c.pitch = pitch
	c.slot = slot
	p.simulate(PlayerCommand.decode(c.encode()), 1.0 / 60.0) # exactly what a LAN peer would receive


func steps(n: int, move := Vector2.ZERO, buttons := 0, yaw := 0.0, pitch := 0.0) -> void:
	for i in n:
		await step(move, buttons, yaw, pitch)


func _arena(map: String, place: String) -> void:
	main.open_world(map)
	main.play()
	p = main.player
	p.controlled = false
	p.position = main.world.field.places[place].at + Vector3.UP * 0.2
	p.velocity = Vector3.ZERO
	await steps(30)


func _machine(kind: String, ahead: float) -> Machine:
	var m := Machine.new()
	main.combat.add_child(m)
	m.setup(kind, main.combat, main.world.field, p.position + Vector3(0, 0, -ahead), 3)
	m.rotation.y = PI
	return m


func _moves() -> void:
	print("Movement of the hunt")
	await _arena("summit", "clearing")
	await steps(50, Vector2(0, 1), PlayerCommand.SPRINT)
	await step(Vector2(0, 1), PlayerCommand.SPRINT | PlayerCommand.CROUCH)
	check(p.state == Player.State.SLIDE, "crouching at a sprint slides")
	var from := p.position
	var fastest := 0.0
	var ticks := 0
	while p.state == Player.State.SLIDE and ticks < 120:
		await step(Vector2(0, 1), PlayerCommand.AIM)
		fastest = maxf(fastest, Vector2(p.velocity.x, p.velocity.z).length())
		ticks += 1
	check(fastest > 8.5 and p.position.distance_to(from) > 4.0 and ticks < 110, "a slide covers %.1f m at up to %.1f m/s" % [p.position.distance_to(from), fastest])
	check(absf(p._shape.height - Player.STAND_HEIGHT) < 0.01, "and ends standing")
	# Flat ground: jump, open the wing, burst, glide.
	await steps(200)
	var ground := p.position.y
	from = p.position
	await step(Vector2(0, 1), PlayerCommand.JUMP)
	await steps(14, Vector2(0, 1))
	await step(Vector2(0, 1), PlayerCommand.FLY)
	check(p.state == Player.State.GLIDE and p.wing < 0.6, "FLY opens the wing and the burst costs charge")
	var peak := 0.0
	ticks = 0
	while p.state == Player.State.GLIDE and ticks < 900:
		await step(Vector2(0, 1))
		peak = maxf(peak, p.position.y - ground)
		ticks += 1
	check(peak > 3.0 and peak < 6.5, "the burst lifts %.1f m from flat ground" % peak)
	check(p.position.distance_to(from) > 18.0, "and carries %.0f m in %.1f s" % [p.position.distance_to(from), ticks / 60.0])
	await step(Vector2.ZERO, PlayerCommand.FLY)
	await steps(14)
	await step(Vector2.ZERO, PlayerCommand.FLY)
	check(p.wing < 0.95, "the burst is not free: %.2f charge right after landing" % p.wing)
	# From the summit.
	p.position = main.world.spawn_point()
	p.velocity = Vector3.ZERO
	p.state = Player.State.AIR
	await steps(200)
	var yaw := main.spawn_yaw()
	var left := false
	from = p.position
	for i in 260: # run until the ground falls away
		await step(Vector2(0, 1), PlayerCommand.SPRINT, yaw)
		if p.state == Player.State.AIR and p.position.y - p._floor_below() > 6.0:
			left = true
			break
	check(left, "the summit's edge can be run off")
	await step(Vector2(0, 1), 0, yaw)
	await step(Vector2(0, 1), PlayerCommand.FLY, yaw)
	ticks = 0
	while p.state == Player.State.GLIDE and ticks < 3600:
		await step(Vector2(0, 1), 0, yaw)
		ticks += 1
	var way := Vector2(p.position.x - from.x, p.position.z - from.z).length()
	check(way > 180.0, "gliding from the summit carries %.0f m, %.0f m down, in %.0f s" % [way, from.y - p.position.y, ticks / 60.0])
	# Plunge.
	await steps(30)
	p.position.y += 12.0
	p.state = Player.State.AIR
	await steps(10)
	var m := _machine("stalker", 1.5)
	await step(Vector2.ZERO, PlayerCommand.MELEE)
	check(p.state == Player.State.PLUNGE, "striking from height plunges")
	ticks = 0
	while p.state == Player.State.PLUNGE and ticks < 200:
		await step()
		ticks += 1
	check(m.health_share() < 0.9, "the plunge hurts what it lands beside (%.0f%% left)" % (m.health_share() * 100.0))
	m.queue_free()
	p.knock(Vector3(0, 3, 9))
	check(p.state == Player.State.KNOCK and p.untouchable(), "a heavy blow throws the hunter, who cannot be hit again mid-fall")
	await steps(120)
	check(p.state == Player.State.GROUND, "and they get back up")
	print("New ways to move")
	await steps(60)
	ground = p.position.y
	peak = 0.0
	await step(Vector2.ZERO, PlayerCommand.JUMP)
	await steps(16)
	await step(Vector2.ZERO, PlayerCommand.JUMP)
	check(p.state == Player.State.FLIP, "a second press in the air leaps again")
	for i in 80:
		await step()
		peak = maxf(peak, p.position.y - ground)
	check(peak > 2.2, "and reaches %.1f m" % peak)
	await steps(180)
	await steps(150, Vector2(0, 1), PlayerCommand.FLY, yaw)
	check(p.position.y - ground > 6.0, "holding FLY climbs: %.0f m up" % (p.position.y - ground))
	await steps(700)
	from = p.position
	await step(Vector2(0, 1), PlayerCommand.RIDE, yaw)
	await steps(120, Vector2(0, 1), 0, yaw)
	check(p.state == Player.State.RIDE and p.position.distance_to(from) > 14.0, "the board covers %.0f m in 2 s" % p.position.distance_to(from))
	await step(Vector2.ZERO, PlayerCommand.RIDE, yaw)
	await steps(90)
	check(p.state == Player.State.GROUND, "and is stepped off")
	await step(Vector2.ZERO, 0, 0.0, 0.0, PlayerCommand.EMOTES + 1)
	await steps(20)
	check(p.state == Player.State.EMOTE, "dancing")
	await steps(3, Vector2(0, 1))
	check(p.state == Player.State.GROUND, "ends with a step")
	check(p.pads.size() >= 8, "%d launch pads on the map" % p.pads.size())
	p.position = p.pads[0] + Vector3.UP * 0.1
	peak = 0.0
	for i in 90:
		await step()
		peak = maxf(peak, p.position.y - p.pads[0].y)
	check(peak > 6.0, "a pad throws a hunter %.0f m up" % peak)


## A whole fight against computer rivals, by the host's clock.
func _fight_arena(mode: String, map: String, seconds: float) -> void:
	print("Arena: %s on %s" % [mode, map])
	var s := main.session
	check(s.host("Test", 5, 47000 + randi() % 700) == OK, "a room opens")
	s.arena.adopt({"mode": mode, "goal": {"free": 8, "teams": 8, "last": 2, "crown": 45}[mode], "bots": 4, "zone": "fast", "minutes": 8, "skill": 2})
	s.arena.seat_bots()
	check(s.roster.size() == 5, "rivals fill the seats")
	await main.hunt("duel", map)
	p = main.player
	p.controlled = false
	check(s.bodies.size() == 4, "and stand in the world")
	s._slots[9] = {"peer": 0, "key": "x", "queue": [], "newest": 0, "ack": 0, "ready": true, "gone": 0.0, "kept": {}, "dry": 0}
	s.roster[9] = {"name": "Visitor", "ping": 0, "here": true, "look": [-1, -1, -1]}
	s.score[9] = Session._blank()
	s._arrive(9)
	s.bodies[9].vitals.damage(9999.0)
	s._links[77] = 9
	s._on_left(77)
	s._slots[9].gone = 0.0
	s._arrive(9)
	var back: Vitals = s.bodies[9].vitals
	check(not back.alive if mode == "last" else back.alive and back.health >= 100.0, "a friend who lost the connection while down %s" % ("waits for the next round" if mode == "last" else "comes back whole"))
	s._remove_body(9)
	for d: Dictionary in [s._slots, s.roster, s.score]:
		d.erase(9)
	var z := s.arena.zone(0.0)
	check(z.r > 150.0 and s.everyone().values().all(func(b: Player) -> bool: return s.arena.outside(b.position) <= 0.0), "everyone starts inside a circle of %.0f m" % z.r)
	var ended := []
	main.hunts.finished.connect(func(won: bool, r: Dictionary) -> void: ended.append([won, r]))
	var way := {}
	var was := {}
	var out := 0
	var idle := 0
	var n := 0
	var states := {}
	while ended.is_empty() and n < seconds * 60:
		n += 1
		await get_tree().physics_frame
		p.simulate(PlayerCommand.new(), 1.0 / 60.0)
		for id in s.bodies:
			var b: Player = s.bodies[id]
			states[Player.State.keys()[b.state]] = states.get(Player.State.keys()[b.state], 0) + 1
			if was.has(id) and b.vitals.alive and b.position.distance_to(was[id]) < 3.0:
				way[id] = way.get(id, 0.0) + b.position.distance_to(was[id])
			was[id] = b.position
			if b.vitals.alive:
				out += int(s.arena.outside(b.position) > 0.0)
				idle += int(b.velocity.length() < 0.3)
	print("  after %.0f s: " % (n / 60.0), s.table(), "\n  states ", states)
	var total := float(n * 4)
	check(way.values().all(func(w: float) -> bool: return w > n / 60.0 * 0.7), "every rival keeps moving: %s m" % str(way.values().map(func(w: float) -> int: return int(w))))
	check(out / total < 0.25, "they mind the zone: outside %.0f%% of the time" % (out / total * 100.0))
	check(idle / total < 0.35, "standing still %.0f%% of the time" % (idle / total * 100.0))
	check(s.score.values().any(func(x: Dictionary) -> bool: return x.felled > 0), "they fell each other")
	var z2 := s.arena.zone()
	check(z2.r < z.r * 0.8, "the circle has closed to %.0f m" % z2.r)
	check(ended.size() > 0, "the fight ends with a winner")
	s.close()


## Draws fully at a point, then looses.
func _shoot(at: Vector3) -> void:
	for i in 50:
		var to := at - p.eye()
		await step(Vector2.ZERO, PlayerCommand.AIM | PlayerCommand.FIRE, atan2(-to.x, -to.z), atan2(to.y, Vector2(to.x, to.z).length()))
	var to := at - p.eye()
	await step(Vector2.ZERO, PlayerCommand.AIM, atan2(-to.x, -to.z), atan2(to.y, Vector2(to.x, to.z).length()))
	for i in 40:
		await step(Vector2.ZERO, PlayerCommand.AIM, atan2(-to.x, -to.z), atan2(to.y, Vector2(to.x, to.z).length()))


func _still(m: Machine) -> void:
	m._enter(Machine.State.STUN)
	m._hold = 9999.0
	m.rig.fallen = 0.0
	m.set_physics_process(false)


func _weapons() -> void:
	print("Bow")
	await _arena("summit", "clearing")
	var m := _machine("ravager", 20.0)
	_still(m)
	var had: int = p.arms.quiver.hunter
	var seen := []
	p.arms.struck.connect(func(at: Vector3, amount: float, critical: bool, killed: bool) -> void: seen.append([at, amount, critical, killed]))
	await _shoot(m.rig.point("head"))
	check(p.arms.quiver.hunter == had - 1, "an arrow leaves the quiver")
	check(seen.size() == 1, "and hits what the reticle was on, 20 m away")
	var far := _machine("stalker", 62.0)
	_still(far)
	seen.clear()
	await _shoot(far.centre())
	await steps(40)
	check(seen.size() == 1, "gravity is allowed for at 62 m")
	far.queue_free()
	seen.clear()
	for i in 4:
		await step(Vector2.ZERO, PlayerCommand.FIRE)
	await steps(30)
	check(seen.is_empty() and p.arms.quiver.hunter == had - 2, "a barely drawn string looses nothing")
	print("Machines come apart")
	var tank: Vector3 = m.rig.point("tank_L")
	var before := m.health_share()
	m.strike({"part": "tank_L", "at": tank, "distance": 5.0, "factor": 0.35, "node": m.rig.parts.chest}, 12.0, 200.0, "", 0.0, p, Vector3.FORWARD)
	check(not m.armor.has("tank_L") and m.status.burn > 0.0 and before - m.health_share() > 0.08, "a canister bursts, burns and costs it %.0f%%" % ((before - m.health_share()) * 100.0))
	var probe := m.rig.point("core") + Vector3.DOWN * 3.0
	var shielded := m.trace(probe, m.rig.point("core"))
	m.strike({"part": "guard_belly", "at": tank, "distance": 5.0, "factor": 0.35, "node": m.rig.parts.chest}, 12.0, 999.0, "", 0.0, p, Vector3.FORWARD)
	var bare := m.trace(probe, m.rig.point("core"))
	check(shielded.part == "guard_belly" and bare.part == "core" and bare.factor > 3.0, "the belly guard covers the core until it is torn off")
	check(main.combat.effects._flying.size() >= 1, "torn plates fly off as debris")
	print("Elements")
	for e in ["frost", "burn", "shock"]:
		var s := _machine("stalker", 9.0)
		s.set_physics_process(false)
		for i in 4:
			s.strike({"part": "chest", "at": s.centre(), "distance": 9.0, "factor": 1.0, "node": s.rig.parts.chest}, 1.0, 0.0, e, 34.0, p, Vector3.FORWARD)
		check(s.status[e] > 0.0, "%s takes hold after repeated hits" % e)
		if e == "shock":
			check(s.stunned(), "and shock stuns")
		s.queue_free()
	print("Spear")
	await steps(5)
	m.queue_free()
	await steps(3)
	var s := _machine("stalker", 2.0)
	_still(s)
	s.vitals.health = 2000.0
	s.full = 2000.0
	seen.clear()
	for i in 130:
		await step(Vector2.ZERO, PlayerCommand.MELEE if i % 12 < 2 else 0)
	check(seen.size() >= 3, "pressing on chains %d blows" % seen.size())
	check(seen.any(func(x: Array) -> bool: return x[2]), "a stunned machine takes a finishing blow (%.0f)" % (seen[0][1] if seen else 0.0))
	s.queue_free()
	print("Care")
	await steps(70)
	p.vitals.damage(60.0)
	await steps(110, Vector2.ZERO, PlayerCommand.HEAL)
	check(p.vitals.health > 90.0 and p.arms.medkits == 2, "a medkit heals to %.0f" % p.vitals.health)
	await step(Vector2.ZERO, 0, 0.0, 0.0, 2)
	check(p.arms.kind == "frost", "the wheel's choice travels in the command")
	p.state = Player.State.DODGE
	p._state_time = 0.2
	check(not main.combat.hurt(p, 30.0, p.position + Vector3.FORWARD), "a roll passes through a blow")
	print("Supplies and scan when hunting alone")
	await main.hunt("first")
	p = main.player
	p.controlled = false
	check(main.session.caches.size() > 5, "%d supply caches lie on the map" % main.session.caches.size())
	p.arms.quiver.hunter = 1
	p.position = main.session.caches[0].at + Vector3.UP * 0.2
	await steps(6)
	check(p.arms.quiver.hunter > 10 and not main.session.caches[0].node.visible, "one refills the quiver to %d" % p.arms.quiver.hunter)
	p.power = 1.0
	await step(Vector2.ZERO, PlayerCommand.INTERACT)
	check(main.hud.scan > 5.0, "a scan marks machines")
	print("Hunters fall and records last")
	p.state = Player.State.GROUND
	p.vitals.damage(500.0)
	check(not p.vitals.alive, "health runs out")
	main.hunts.record.xp = 1234
	main.hunts.record.best["first"] = 61.5
	main.hunts.save()
	var again := Hunts.new(main.hunts._path)
	check(again.record.xp == 1234 and again.record.best.first == 61.5, "the hunter's record survives a restart")
	again.free()
	check(Hunts.level_of(0)[0] == 1 and Hunts.level_of(400)[0] == 2 and Hunts.level_of(1000)[0] == 3, "levels grow with experience")


## Plays like a careful person: keeps its distance, draws fully, rolls out of
## wind-ups, heals when low, spears what is stunned.
func _bot(id: String, limit: float) -> void:
	print("Bot hunts: ", id)
	var ended := []
	main.hunts.finished.connect(func(won: bool, reward: Dictionary) -> void: ended.append([won, reward]))
	main.open_world(Hunts.LIST[id].map)
	main.play()
	p = main.player
	p.controlled = false
	main._place(main._approach(id), true)
	seed(5)
	main.hunts.start(id, main.combat, main.world.field, 11)
	var falls := 0
	var moves := {}
	var taken := [0.0]
	var worst := 0.0
	var rng := RandomNumberGenerator.new()
	rng.seed = 2
	p.vitals.hurt.connect(func(a: float, _part: String, _from: Vector3, _by: Object) -> void: taken[0] += a)
	var clock := 0
	var stuck := 0
	while ended.is_empty() and clock < limit * 60:
		clock += 1
		if not p.vitals.alive:
			falls += 1
			await steps(20)
			main._place(main._approach(id, true), true)
			p.arms.refill(0.25)
			continue
		var m: Machine = main.hunts.nearest(p.position)
		if m == null:
			await step()
			continue
		for x in main.combat.machines:
			if x.state == Machine.State.ATTACK:
				moves[x.move] = moves.get(x.move, 0) + 1
			worst = maxf(worst, absf(x.position.y - main.world.field.height(x.position.x, x.position.z)))
		var aim := m.rig.point("head") if not m.spec.boss else (m.rig.point("core") if not m.armor.has("guard_belly") else m.centre())
		var to := aim - p.eye()
		var d := Vector2(to.x, to.z).length()
		var yaw := atan2(-to.x, -to.z)
		var pitch := atan2(to.y, d)
		var buttons := 0
		var move := Vector2.ZERO
		var close: float = m.rig.data.length * 0.9 + 1.5
		var danger := false
		for x in main.combat.machines:
			danger = danger or (x.state == Machine.State.ATTACK and x.global_position.distance_to(p.position) < x.rig.data.length + 6.0)
		if m.stunned() and d < 14.0:
			move = Vector2(0, 1)
			buttons = PlayerCommand.SPRINT if d > close else (PlayerCommand.MELEE if clock % 14 < 2 else 0)
		elif danger and clock % 40 < 2:
			move = Vector2(1 if rng.randf() < 0.5 else -1, 0)
			buttons = PlayerCommand.DODGE
		elif p.vitals.health < 45.0 and p.arms.medkits > 0:
			move = Vector2(0.4, -1)
			buttons = PlayerCommand.HEAL if clock % 30 < 2 else 0
		elif d > 38.0:
			move = Vector2(0, 1)
			buttons = PlayerCommand.SPRINT
		else:
			move = Vector2(sin(clock * 0.012), -0.6 if d < close + 5.0 else 0.0)
			buttons = PlayerCommand.AIM | (0 if p.arms.draw >= 1.0 or p.arms._wait > 0.0 else PlayerCommand.FIRE)
		stuck = stuck + 1 if move.y > 0.5 and Vector2(p.velocity.x, p.velocity.z).length() < 1.5 else maxi(stuck - 1, 0)
		if stuck > 30: # walk round whatever is in the way, as anyone would
			yaw += 1.4 * (1 if (clock / 240) % 2 == 0 else -1)
		var slot := 0
		if p.arms.count() == 0 or clock % 900 == 0:
			slot = 1 + rng.randi() % 5
		await step(move, buttons, yaw, pitch, slot)
		if clock % 600 == 0:
			print("  %3d s  me %s %s v%.1f | %s %s at %.0f m, health %.0f%%, armour %d, hunter %.0f, arrows %d" % [clock / 60, p.position.round(), Player.State.keys()[p.state], p.velocity.length(), m.kind, Machine.State.keys()[m.state], d, m.health_share() * 100.0, m.armor.size(), p.vitals.health, p.arms.count()])
	check(not ended.is_empty() and ended[0][0], "%s won in %.0f s, falling %d times, %.0f damage taken" % [id, clock / 60.0, falls, taken[0]])
	check(taken[0] > 0.0, "the machines landed blows")
	check(moves.size() >= (3 if id in ["ravager", "whitefall"] else 2), "attacks seen: %s" % ", ".join(moves.keys()))
	check(worst < 2.6, "machines keep to the ground (%.1f m at most, mid-leap)" % worst)
	if ended.size():
		print("  reward ", ended[0][1])


## Two hunters in one world, judged as a host would.
func _duel() -> void:
	for map: String in TerrainField.MAPS: # what ships must match what the maps say
		var f := TerrainField.new(map)
		check(Vegetation.layout(f) == Vegetation.arrange(f), map + "'s stored plants are up to date")
	print("Hunter against hunter")
	await _arena("summit", "clearing")
	var c := main.combat
	c.duel = true
	p.dueling = true
	var foe := Player.new()
	foe.controlled = false
	foe.dueling = true
	foe.position = p.position + Vector3(0, 0, -18)
	main.world.add_child(foe)
	c.enlist(foe)
	var calm := PlayerCommand.new()
	for i in 30:
		await step()
		foe.simulate(calm, 1.0 / 60.0)
	var seen := []
	p.arms.struck.connect(func(at: Vector3, amount: float, critical: bool, killed: bool) -> void: seen.append([at, amount, critical, killed]))
	await _shoot(foe.global_position + Vector3.UP * 1.0)
	check(seen.size() == 1 and absf(seen[0][1] - 34.0) < 1.0 and foe.vitals.health < 67.0, "a full draw to the body costs %.0f" % (100.0 - foe.vitals.health))
	foe.vitals.revive()
	seen.clear()
	await _shoot(foe.global_position + Vector3.UP * (foe.height() - 0.16))
	check(seen.size() == 1 and seen[0][2] and seen[0][1] > 60.0, "a headshot costs %.0f" % (seen[0][1] if seen else 0.0))
	for pair in [["frost", 2], ["burn", 3], ["shock", 4], ["", 5]]:
		foe.vitals.revive()
		foe.state = Player.State.GROUND
		await step(Vector2.ZERO, 0, 0.0, 0.0, pair[1])
		await steps(20)
		await _shoot(foe.global_position + Vector3.UP * 1.0)
		var took: bool = {"frost": foe.chill > 0.0, "burn": foe.burning > 0.0}.get(pair[0], foe.state == Player.State.KNOCK)
		check(took, "%s arrows leave their mark" % ("breaker" if pair[0] == "" else pair[0]))
		foe.chill = 0.0
		foe.burning = 0.0
	foe.state = Player.State.GROUND
	foe.position = p.position + Vector3(0, 0, -1.7)
	foe.vitals.revive()
	seen.clear()
	for i in 34:
		await step(Vector2.ZERO, PlayerCommand.MELEE if i < 2 else 0)
	check(seen.size() == 1 and foe.vitals.health < 85.0, "the spear costs %.0f" % (100.0 - foe.vitals.health))
	foe.vitals.revive()
	foe.position = p.position + Vector3(2.0, 0, 0)
	p.position.y += 9.0
	p.state = Player.State.AIR
	await steps(8)
	await step(Vector2.ZERO, PlayerCommand.MELEE)
	await steps(60)
	check(foe.vitals.health < 80.0, "a plunge beside them costs %.0f" % (100.0 - foe.vitals.health))
	print("Safety and hiding")
	foe.vitals.revive()
	foe.state = Player.State.GROUND
	foe.ward = 3.0
	c.wound(p, {"rival": foe, "at": foe.global_position, "head": true}, 90.0)
	check(foe.vitals.health >= 100.0, "someone who has just arrived cannot be hurt")
	foe.ward = 0.0
	p.power = 1.0
	await step(Vector2.ZERO, PlayerCommand.FOCUS)
	await steps(3)
	check(p.cloak > 7.0 and p.power < 0.6, "a cloak costs half the power")
	var rig := main.rig
	await get_tree().process_frame
	await get_tree().process_frame
	check(not rig._bare.is_empty(), "and hides the body")
	await steps(60, Vector2.ZERO, PlayerCommand.AIM | PlayerCommand.FIRE)
	check(p.cloak > 0.0, "drawing keeps it")
	await steps(2, Vector2.ZERO, PlayerCommand.AIM)
	await get_tree().process_frame
	await get_tree().process_frame
	check(p.cloak == 0.0 and rig._bare.is_empty(), "loosing ends it, and the body is itself again")
	print("Fair to distant friends")
	foe.position = p.position + Vector3(0, 0, -14)
	for i in 30: # crossing at walking speed
		foe.position.x += 0.06
		await step()
	c.lag[p] = 12
	var was: Vector3 = c._seen_at(foe, p) + Vector3.UP
	check(absf(foe.position.x - was.x - 0.72) < 0.15, "12 ticks ago the rival was %.2f m further back" % (foe.position.x - was.x))
	check(not c.trace_rival(p, p.eye(), was + (was - p.eye()) * 0.1).is_empty(), "a guest who aims at what they see hits")
	c.lag[p] = 0
	check(c.trace_rival(p, p.eye(), was + (was - p.eye()) * 0.1).is_empty(), "without that allowance it would have missed")
	check(c.machines.is_empty(), "no machines anywhere")
	check(not "duel" in Hunts.for_map("summit"), "and the duel is not offered in solo play")


var _kinds := {}


## Saves one of every material the code makes while running, so the export can
## compile their shaders ahead of time: COLLECT=1 … tests/hunt.tscn -- weapons
func _collect(n: Node) -> void:
	if not is_instance_valid(n) or not n is GeometryInstance3D:
		return
	var found: Array[Material] = [n.material_override]
	if n is GPUParticles3D:
		found.append(n.process_material)
		if n.draw_pass_1:
			found.append(n.draw_pass_1.surface_get_material(0))
	var mesh: Mesh = n.mesh if n is MeshInstance3D else (n.multimesh.mesh if n is MultiMeshInstance3D and n.multimesh else null)
	if mesh:
		for i in mesh.get_surface_count():
			found.append(mesh.surface_get_material(i))
	for m in found:
		if m == null or m is ShaderMaterial or m.resource_path.begins_with("res://"):
			continue
		var key := m.get_class()
		for p in m.get_property_list(): # what changes the shader: switches, modes, and which textures are there
			if p.usage & PROPERTY_USAGE_STORAGE and p.name not in ["resource_name", "resource_path"]:
				var v: Variant = m.get(p.name)
				if v is bool or v is int:
					key += "|%s=%s" % [p.name, v]
				elif v is Object:
					key += "|" + p.name
				elif v is float:
					key += "|%s:%s" % [p.name, v != 0.0]
		var path := "res://assets/materials/made_%s.tres" % key.md5_text().left(10)
		if not _kinds.has(key) and not FileAccess.file_exists(path):
			ResourceSaver.save(m, path)
			print("material ", path, " ", m.get_class())
		_kinds[key] = true
