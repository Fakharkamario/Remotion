class_name Hunts
extends Node
## Runs one hunt: brings out the machines wave by wave, follows the hunters'
## fortunes, and keeps the record.

signal changed
signal finished(won: bool, reward: Dictionary)
signal time_up
signal felled(m: Machine)
signal spawned(m: Machine)
signal message(text: String, big: bool)

const PATH := "user://hunter.json"
## place = a named spot of the map; waves = lists of [machine, how many].
const LIST := {
	"first": {"title": "First Tracks", "map": "valley", "place": "camp", "brief": "Three stalkers have followed the river to the old camp. Bring them down.", "waves": [[["stalker", 3]]], "xp": 120},
	"street": {"title": "Teeth in the Ruins", "map": "valley", "place": "city", "brief": "A pack nests in the overgrown city. Expect a second one.", "waves": [[["stalker", 3]], [["stalker", 4]]], "xp": 240},
	"ravager": {"title": "Ravager of the Valley", "map": "valley", "place": "outpost", "brief": "It walks where the outpost fell. Tear off its armour and strike the core.", "waves": [[["ravager", 1]]], "xp": 500},
	"wall": {"title": "The Walking Wall", "map": "valley", "place": "lab", "brief": "Two Bulwarks guard the research site. Let them charge past, then strike from behind.", "waves": [[["bulwark", 2]]], "xp": 380},
	"pale": {"title": "The Pale Pack", "map": "summit", "place": "clearing", "brief": "Four stalkers circle the clearing below the summit. Leap, glide, strike.", "waves": [[["stalker", 4]]], "xp": 160},
	"whitefall": {"title": "Whitefall Ravager", "map": "summit", "place": "clearing", "brief": "The great machine of the snowfield. Fire slows its frost; the glow under its belly is its heart.", "waves": [[["ravager", 1]]], "xp": 600},
	"avalanche": {"title": "Avalanche", "map": "summit", "place": "terrace", "brief": "Bulwarks hold the terrace, and a pack runs with them.", "waves": [[["bulwark", 1], ["stalker", 2]], [["bulwark", 1], ["stalker", 3]]], "xp": 560},
	"icebound": {"title": "Icebound", "map": "summit", "place": "lake", "brief": "On open ice there is nowhere to hide. A pack first, then its master.", "waves": [[["stalker", 4]], [["ravager", 1], ["stalker", 2]]], "xp": 850},
	"winter": {"title": "The Long Winter", "map": "summit", "place": "clearing", "brief": "Wave after wave until you fall. How long can you last?", "waves": [], "xp": 90, "endless": true},
	"duel": {"title": "Hunters' Duel", "map": "", "place": "", "brief": "Friends against friends. No machines.", "waves": [], "xp": 0, "duel": true},
	"wander": {"title": "Free Roam", "map": "", "place": "", "brief": "No task. Machines roam the whole map; pick your own fights.", "waves": [], "xp": 60, "roam": true},
}
const TROPHIES := [["First iron", "Fell a machine"], ["Pack breaker", "Fell 25 stalkers"], ["Core striker", "Bring down a ravager"], ["Giant killer", "Bring down 10 ravagers"],
	["Keeper of the valley", "Finish every hunt in the valley"], ["Keeper of the snow", "Finish every hunt on the summit"], ["Winter's guest", "Reach wave 5 of The Long Winter"], ["Winter's end", "Reach wave 10 of The Long Winter"],
	["Good company", "Finish a fight with friends or rivals"], ["Champion", "Win a fight"], ["Undisputed", "Win 10 fights"], ["Seasoned", "Reach hunter level 5"], ["Legend", "Reach hunter level 10"]]
const DIFFICULTY := {"easy": [0.6, 0.75], "normal": [1.0, 1.0], "hard": [1.45, 1.35]} # damage taken, machine health
const LEVEL := 400 # xp for the first level, growing by half that each time

var combat: Combat
var field: TerrainField
var id := ""
var info := {}
var wave := 0
var kills := 0
var running := false
var elapsed := 0.0
var centre := Vector3.ZERO
var record := {"xp": 0, "best": {}, "felled": {}, "duels": 0, "won": 0}
var difficulty := "normal"

var mirror := false # a guest follows the host's hunt
var party := 1
var minutes := 10
var arena: Arena
var outcome := {} # duel: {place, felled} of this device's hunter

var _gap := 0.0
var _left: Array[Machine] = []
var _rng := RandomNumberGenerator.new()
var _path := PATH


func _init(path := PATH) -> void:
	_path = path
	var saved := SaveStore.read(path)
	for key in record:
		if saved.has(key) and (typeof(saved[key]) == typeof(record[key]) or (record[key] is int and saved[key] is float)):
			record[key] = int(saved[key]) if record[key] is int else saved[key]


static func level_of(xp: int) -> Array: # level, xp into it, xp it needs
	var n := 1
	var need := LEVEL
	while xp >= need:
		xp -= need
		n += 1
		need += LEVEL / 2
	return [n, xp, need]


static func for_map(map: String) -> Array:
	return LIST.keys().filter(func(k: String) -> bool: return LIST[k].map in [map, ""] and not LIST[k].has("duel"))


## Which of TROPHIES are earned, in their order.
func trophies() -> Array:
	var f: Dictionary = record.felled
	var all := func(map: String) -> bool:
		return LIST.keys().filter(func(k: String) -> bool: return LIST[k].map == map and not LIST[k].get("endless", false)).all(func(k: String) -> bool: return record.best.has(k))
	var stalkers := int(f.get("stalker", 0))
	var ravagers := int(f.get("ravager", 0))
	var wave_ := int(record.best.get("winter", 0))
	var level: int = level_of(record.xp)[0]
	return [f.size() > 0, stalkers >= 25, ravagers > 0, ravagers >= 10, all.call("valley"), all.call("summit"), wave_ >= 5, wave_ >= 10,
		record.duels > 0, record.won > 0, record.won >= 10, level >= 5, level >= 10]


func start(hunt: String, referee: Combat, ground: TerrainField, seed := 0) -> void:
	id = hunt
	info = LIST[hunt]
	combat = referee
	field = ground
	combat.clear()
	combat.pain = DIFFICULTY[difficulty][0]
	_left.clear()
	_rng.seed = seed if seed else int(Time.get_ticks_usec())
	wave = 0
	kills = 0
	elapsed = 0.0
	running = true
	centre = field.places[info.place].at if info.place != "" else field.ground(field.spawn)
	combat.duel = info.has("duel")
	if mirror:
		pass
	elif info.has("duel"):
		message.emit(Arena.MODES[arena.mode()].title if arena else info.title, true)
	elif info.get("roam", false):
		_scatter()
		message.emit(info.title, true)
	else:
		_next_wave()
	changed.emit()


func stop() -> void:
	running = false
	_left.clear()


func alive() -> int:
	return _left.size()


func boss() -> Machine:
	for m: Variant in _left:
		if is_instance_valid(m) and m.spec.boss and m.state != Machine.State.ROAM:
			return m
	return null


## Nearest machine still to be felled, for the marker on the map.
func nearest(to: Vector3) -> Machine:
	var best: Machine
	for m in _left:
		if is_instance_valid(m) and (best == null or m.global_position.distance_to(to) < best.global_position.distance_to(to)):
			best = m
	return best


func _process(_delta: float) -> void:
	_left = _left.filter(func(m: Variant) -> bool: return is_instance_valid(m))


func objective() -> String:
	if not running:
		return ""
	if info.has("duel"):
		return arena.objective() if arena else ""
	if info.get("roam", false):
		return "Machines felled: %d" % kills
	if _left.is_empty():
		return "Something else is coming…"
	var what := "Bring down the Ravager" if boss() or _left[0].spec.boss else "Bring down the pack"
	var count := "   %d left" % _left.size() if _left.size() > 1 else ""
	return ("Wave %d   ·   " % wave if info.get("endless", false) else "") + what + count


func _next_wave() -> void:
	wave += 1
	var list: Array
	if info.get("endless", false):
		list = [["stalker", mini(1 + wave, 7)]]
		if wave % 3 == 0:
			list = [["ravager", 1 + wave / 9], ["stalker", wave / 3]]
		elif wave % 3 == 2:
			list = [["bulwark", 1 + wave / 6], ["stalker", mini(wave, 5)]]
	else:
		list = info.waves[wave - 1]
	var group: Array[Machine] = []
	for entry in list:
		for i in entry[1]:
			group.append(_spawn(entry[0], centre, 10.0 if entry[0] == "stalker" else 4.0))
	for m in group:
		m.pack = group.filter(func(x: Machine) -> bool: return not x.spec.boss)
		if wave > 1: # later waves already know where the noise is
			m.target = _closest_hunter(m.position)
			if m.target:
				m._enter(Machine.State.HUNT)
				m._hold = 2.0
	message.emit(info.title if wave == 1 else ("Wave %d" % wave if info.get("endless", false) else "Another pack!"), true)
	changed.emit()


func _closest_hunter(at: Vector3) -> Player:
	var best: Player
	for p in combat.hunters:
		if p.vitals.alive and (best == null or p.position.distance_to(at) < best.position.distance_to(at)):
			best = p
	return best


func _spawn(kind: String, about: Vector3, spread: float) -> Machine:
	var at := about
	for attempt in 40:
		var a := _rng.randf() * TAU
		var p := Vector2(about.x, about.z) + Vector2(cos(a), sin(a)) * (_rng.randf() * spread + (0.0 if wave <= 1 else 26.0))
		at = field.ground(p)
		var room := PhysicsShapeQueryParameters3D.new()
		var ball := SphereShape3D.new()
		ball.radius = {"ravager": 2.6, "bulwark": 1.7}.get(kind, 1.0)
		room.shape = ball
		room.collision_mask = 1
		room.transform.origin = at + Vector3.UP * (ball.radius + 0.9)
		var free := combat.get_world_3d().direct_space_state.intersect_shape(room, 1).is_empty()
		if at.y > TerrainField.WATER + 0.4 and field.normal(p.x, p.y).y > 0.93 and free and not _crowded(at, ball.radius * 2.0):
			break
	var m := Machine.new()
	combat.add_child(m)
	m.setup(kind, combat, field, at, _rng.randi())
	m.vitals.health *= DIFFICULTY[difficulty][1] * (1.0 + (0.55 if m.spec.boss else 0.25) * (party - 1))
	m.full = m.vitals.health
	m.fell.connect(_on_fell)
	_left.append(m)
	spawned.emit(m)
	return m


func _crowded(at: Vector3, room: float) -> bool:
	for m in _left:
		if is_instance_valid(m) and m.position.distance_to(at) < room + 1.0:
			return true
	return false


func _scatter() -> void:
	var spots := field.places.keys()
	for i in spots.size():
		var at: Vector3 = field.places[spots[i]].at
		if Vector2(at.x, at.z).distance_to(field.spawn) < 50.0:
			continue
		var group: Array[Machine] = []
		if i % 3 == 2:
			_spawn("ravager", at, 5.0)
		else:
			for k in 3:
				group.append(_spawn("bulwark" if k == 0 and i % 3 == 1 else "stalker", at, 12.0))
			for m in group:
				m.pack = group


func _on_fell(m: Machine, _by: Player) -> void:
	_left.erase(m)
	kills += 1
	felled.emit(m)
	record.felled[m.kind] = int(record.felled.get(m.kind, 0)) + 1
	record.xp += 90 if m.spec.boss else 40 if m.kind == "bulwark" else 15
	if not mirror:
		message.emit("%s felled" % String(m.spec.title).capitalize(), false)
	for p in combat.hunters: # salvage from the wreck
		p.arms.refill(0.5 if m.spec.boss else 0.15)
	_gap = 5.0
	changed.emit()


func _physics_process(delta: float) -> void:
	if not running:
		return
	elapsed += delta
	if mirror:
		return
	if info.has("duel"):
		if elapsed >= minutes * 60.0:
			time_up.emit()
		return
	if _left.is_empty() and not info.get("roam", false):
		_gap -= delta
		if _gap <= 0.0:
			if info.get("endless", false) or wave < info.waves.size():
				_next_wave()
			else:
				finish(true)


func finish(won: bool) -> void:
	if not running:
		return
	running = false
	var before: int = level_of(record.xp)[0]
	var had := trophies()
	var earned: int = info.xp if won else (info.xp * maxi(wave - 1, 0) if info.get("endless", false) else 0)
	if info.has("duel"):
		won = outcome.get("place", 2) == 1
		earned = 25 * int(outcome.get("felled", 0)) + (150 if won else 40)
		record.duels += 1
		record.won += int(won)
	record.xp += earned
	var better := false
	if won and not info.has("duel") and (not record.best.has(id) or elapsed < record.best[id]):
		record.best[id] = snappedf(elapsed, 0.1)
		better = true
	elif info.get("endless", false) and wave > int(record.best.get(id, 0)):
		record.best[id] = wave
		better = true
	save()
	finished.emit(won, {"xp": earned, "time": elapsed, "kills": kills, "wave": wave, "record": better, "level": level_of(record.xp)[0], "rose": level_of(record.xp)[0] > before, "trophies": range(TROPHIES.size()).filter(func(i: int) -> bool: return trophies()[i] and not had[i]).map(func(i: int) -> String: return TROPHIES[i][0])})


func save() -> void:
	var err := SaveStore.write(_path, record)
	if err != OK:
		push_error("The hunter's record could not be saved: " + error_string(err))
