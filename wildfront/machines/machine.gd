class_name Machine
extends Node3D
## A hunting machine: armour that tears off, canisters that burst, elements that
## build up, and a brain that stalks, warns and attacks with readable wind-ups.

signal fell(m: Machine, by: Player)
signal roused(m: Machine)

enum State { ROAM, ALERT, HUNT, WINDUP, ATTACK, RECOVER, STUN, DEAD }

const KINDS := {
	"ravager": {"title": "RAVAGER", "health": 2600.0, "walk": 2.4, "run": 11.5, "turn": 1.5, "sight": 75.0, "resist": 2.6, "bite": 34.0, "boss": true, "keep": 13.0,
		"moves": {"charge": [9.0, 42.0, 3.0], "slam": [0.0, 13.0, 3.0], "tail": [0.0, 9.5, 2.2], "volley": [12.0, 60.0, 2.6], "breath": [5.0, 20.0, 1.8], "swipe": [0.0, 8.0, 2.6]}},
	"bulwark": {"title": "Bulwark", "health": 820.0, "walk": 1.8, "run": 9.6, "turn": 2.0, "sight": 55.0, "resist": 1.7, "bite": 22.0, "boss": false, "keep": 9.0,
		"moves": {"charge": [7.0, 34.0, 3.4], "slam": [0.0, 7.0, 2.4], "swipe": [0.0, 5.0, 2.0], "volley": [14.0, 42.0, 1.0]}},
	"stalker": {"title": "Stalker", "health": 260.0, "walk": 1.6, "run": 8.8, "turn": 3.4, "sight": 48.0, "resist": 1.0, "bite": 14.0, "boss": false, "keep": 8.0,
		"moves": {"pounce": [3.5, 13.0, 3.0], "swipe": [0.0, 3.4, 2.0], "spit": [8.0, 34.0, 1.2]}},
}
# wind-up, attack, recovery seconds
const TIMING := {"charge": [0.95, 2.1, 0.8], "slam": [0.85, 0.42, 1.0], "tail": [0.55, 0.55, 0.6], "volley": [0.9, 1.5, 0.6], "breath": [0.8, 2.0, 0.7],
	"swipe": [0.42, 0.34, 0.55], "pounce": [0.55, 0.62, 0.65], "spit": [0.5, 0.45, 0.5]}
const CALM := Color(0.20, 0.75, 1.0)
const WARY := Color(1.0, 0.62, 0.10)
const ANGRY := Color(1.0, 0.09, 0.04)

var kind := "stalker"
var spec: Dictionary
var rig := MachineRig.new()
var vitals := Vitals.new()
var full := 1.0
var combat: Combat
var field: TerrainField
var home := Vector3.ZERO
var state := State.ROAM
var move := ""
var target: Player
var uid := 0 # its number on every screen
var puppet := false # moved by the host, not by its own brain
var armor := {} # part -> {hp, radius, kind}
var gauge := {"frost": 0.0, "burn": 0.0, "shock": 0.0}
var status := {"frost": 0.0, "burn": 0.0, "shock": 0.0} # seconds left
var pack: Array[Machine] = []

var _time := 0.0
var _hold := 0.0
var _goal := Vector3.INF
var _speed := 0.0
var _want := 0.0
var _heading := Vector3.FORWARD
var _sense := 0.0
var _unseen := 0.0
var _side := 1.0
var _done := 0
var _hit := {}
var _leap := Vector3.ZERO
var _air := 0.0
var _rng := RandomNumberGenerator.new()
var _shown := {}
var _mood := CALM
var _last_move := ""
var _enraged := false


func setup(id: String, referee: Combat, ground: TerrainField, at: Vector3, seed := 1) -> void:
	kind = id
	spec = KINDS[id]
	combat = referee
	field = ground
	home = at
	_rng.seed = seed
	_side = 1.0 if seed % 2 else -1.0
	vitals.health = spec.health
	full = spec.health
	rig.ground = func(p: Vector3) -> Vector3: return Vector3(p.x, field.height(p.x, p.z), p.z)
	add_child(rig)
	rig.build(id)
	rig.stepped.connect(_on_step)
	for a: Dictionary in rig.data.armor:
		armor[a.name] = {"hp": a.hp, "radius": a.radius, "kind": a.kind}
	position = field.ground(Vector2(at.x, at.z))
	rotation.y = _rng.randf() * TAU
	_heading = -basis.z
	combat.machines.append(self)
	combat.born += 1
	uid = combat.born
	combat.noise.connect(_hear)
	_tint(CALM)
	combat.effects.eyes(rig, kind == "ravager")


func _exit_tree() -> void:
	if combat:
		combat.machines.erase(self)


func centre() -> Vector3:
	return rig.point("chest")


func health_share() -> float:
	return vitals.health / full


func stunned() -> bool:
	return state == State.STUN


# ---- being hit ----------------------------------------------------------

func _shapes() -> Array: # [name, from, to, radius, factor]
	var s: float = rig.data.scale
	var g: float = rig.data.girth
	var out := [
		["chest", rig.point("chest"), rig.point("neck1"), g * 0.98, 1.0], ["rump", rig.point("rump"), rig.point("tail1"), g * 0.86, 1.0],
		["neck", rig.point("neck1"), rig.point("head"), g * 0.62, 1.15], ["tail", rig.point("tail2"), rig.point("tail5"), g * 0.32, 0.8]]
	var head: Node3D = rig.parts.head
	var snout := MachineRig.vec(rig.data.muzzle) - (rig.joints.head as Vector3)
	out.append(["head", head.global_position, head.to_global(snout), 0.42 * s, 1.5])
	for e in 2:
		var eye := head.to_global(MachineRig.vec(rig.data.eyes[e]) - (rig.joints.head as Vector3))
		out.append(["eye", eye, eye + Vector3.UP * 0.01, 0.24 * s, 2.6])
	for leg: String in rig.data.legs:
		out.append(["leg", rig.point("upper_" + leg), rig.point("lower_" + leg), 0.30 * s, 0.75])
		out.append(["leg", rig.point("lower_" + leg), rig.point("foot_" + leg), 0.20 * s, 0.75])
	if not armor.has("guard_belly"):
		out.append(["core", rig.point("core"), rig.point("core") + Vector3.UP * 0.01, 0.42 * s, 3.4])
	for a: String in armor:
		out.append([a, rig.point(a), rig.point(a) + Vector3.UP * 0.01, armor[a].radius, 0.35])
	return out


## First part a segment touches: {part, at, distance, factor, node}, or {}.
func trace(from: Vector3, to: Vector3) -> Dictionary:
	if state == State.DEAD:
		return {}
	var reach: float = rig.data.length * 1.35
	if Geometry3D.get_closest_point_to_segment(centre(), from, to).distance_to(centre()) > reach:
		return {}
	var best := {}
	for x in _shapes():
		var pair := Geometry3D.get_closest_points_between_segments(from, to, x[1], x[2])
		var gap := pair[0].distance_to(pair[1])
		if gap < x[3]:
			var d := maxf(from.distance_to(pair[0]) - sqrt(x[3] * x[3] - gap * gap), 0.0)
			# Small vital parts win over the hull they sit in.
			if x[0] in ["eye", "core"] or armor.has(x[0]):
				d -= 0.35 * rig.data.scale
			if best.is_empty() or d < best.distance:
				best = {"part": x[0], "distance": d, "at": from + (to - from).normalized() * maxf(d, 0.0), "factor": x[4]}
	if not best.is_empty():
		best.distance = maxf(best.distance, 0.0)
		var holder: String = {"neck": "neck2", "tail": "tail3", "eye": "head", "leg": "chest"}.get(best.part, best.part)
		best["node"] = rig.parts.get(holder, rig.parts.chest)
	return best


func strike(hit: Dictionary, damage: float, tear: float, element: String, build: float, by: Player, dir: Vector3, pure := false) -> Dictionary:
	var part: String = hit.part
	var factor: float = 1.0 if pure else hit.factor
	var critical := factor > 2.0 or pure
	if status.frost > 0.0:
		factor *= 1.45
	if state in [State.ROAM, State.ALERT]:
		factor *= 1.6 # it never saw this coming
	if armor.has(part):
		armor[part].hp -= tear + damage * 0.35
		rig.glow(part, "flash", 1.0)
		_shown[part] = 0.16
		if armor[part].hp <= 0.0:
			_shed(part, dir, by)
			critical = true
	else:
		rig.paint("flash", 0.55)
		_shown["*"] = 0.10
	rig.jolt = maxf(rig.jolt, 0.35 if damage < 60.0 else 1.0)
	if element != "" and status[element] <= 0.0:
		gauge[element] += build / float(spec.resist)
		if gauge[element] >= 100.0:
			_afflict(element)
	var dealt := damage * factor
	_lose(dealt, by)
	if vitals.alive:
		_rouse(by)
	return {"damage": dealt, "critical": critical, "killed": not vitals.alive}


func _lose(amount: float, by: Player) -> void:
	if not vitals.alive:
		return
	vitals.damage(amount, "", Vector3.INF, by)
	if not vitals.alive:
		_die(by)
	elif spec.boss and not _enraged and health_share() < 0.45:
		_enraged = true
		_enter(State.ALERT)
		_hold = 1.5


func _shed(part: String, dir: Vector3, by: Player) -> void:
	combat.relayed.emit(["shed", uid, part, dir], null)
	var info: Dictionary = armor[part]
	armor.erase(part)
	var node := rig.shed(part)
	var at := node.global_position
	if info.kind == "tank":
		node.queue_free()
		combat.cast("blast", [at, 0.85])
		combat.say("blast", at, 3.0)
		_lose(float(spec.health) * 0.09, by)
		_afflict("burn")
		_stagger(1.6)
	else:
		_toss(node, dir)
		combat.cast("hit", [at, (at - centre()).normalized(), Color(1.0, 0.75, 0.4), "", true])
		combat.say("rip", at, 4.0)
		_lose(float(spec.health) * 0.03, by)
		if not spec.boss or part.begins_with("shield"):
			_stagger(0.8)


func _toss(node: Node3D, dir: Vector3) -> void:
	combat.effects.debris(node, (dir * 0.35 + (node.global_position - centre()).normalized()).normalized() * randf_range(6.0, 9.0) + Vector3.UP * 4.5)


## The host says this part came off. Blasts and sparks arrive on their own.
func lose_part(part: String, dir: Vector3, quiet := false) -> void:
	if not armor.has(part):
		return
	var tank: bool = armor[part].kind == "tank"
	armor.erase(part)
	var node := rig.shed(part)
	if tank or quiet:
		node.queue_free()
	else:
		_toss(node, dir)


func _afflict(element: String) -> void:
	gauge[element] = 0.0
	status[element] = {"frost": 11.0, "burn": 9.0, "shock": 5.0}[element]
	combat.cast("burst", [centre(), element, rig.data.scale])
	combat.effects.aura(self, element, status[element])
	combat.relayed.emit(["aura", uid, element, status[element]], null)
	combat.say({"frost": "freeze", "burn": "ignite", "shock": "zap"}[element], centre(), 4.0)
	if element == "shock":
		_enter(State.STUN)
		_hold = status.shock


func _stagger(time: float) -> void:
	rig.jolt = 1.6
	if state != State.STUN and state != State.DEAD:
		_enter(State.RECOVER)
		_hold = time


func _die(by: Player) -> void:
	_enter(State.DEAD)
	rig.limp = _side
	combat.cast("blast", [centre(), 0.9 if spec.boss else 0.5])
	combat.cast("shake", [centre(), 1.0])
	combat.say("powerdown", centre(), 5.0)
	fell.emit(self, by)


# ---- senses ---------------------------------------------------------------

func _hear(at: Vector3, loud: float, by: Player) -> void:
	if not puppet and state == State.ROAM and centre().distance_to(at) < loud * 1.6:
		target = by
		_enter(State.ALERT)
		_hold = 1.6
		_goal = at


func _rouse(by: Player) -> void:
	if by != null:
		target = by
	if state in [State.ROAM, State.ALERT] and _hold < 9.0:
		_enter(State.HUNT)
		_hold = 0.8
		roused.emit(self)
	for m in pack:
		if m != self and is_instance_valid(m) and m.state == State.ROAM:
			m.target = target
			m._enter(State.HUNT)
			m._hold = _rng.randf_range(0.6, 2.2)


func _sees(p: Player) -> bool:
	var eye := rig.point("head")
	var to := p.global_position + Vector3.UP * 1.0 - eye
	var reach: float = spec.sight * (0.42 if p.crouching else 1.0)
	if to.length() > reach or (state == State.ROAM and (-global_basis.z).dot(to.normalized()) < 0.25 and to.length() > 7.0):
		return false
	return combat.world_ray(eye, eye + to).is_empty()


func _look(delta: float) -> void:
	_sense -= delta
	if _sense > 0.0:
		return
	_sense = 0.2
	var best: Player
	for p in combat.hunters:
		if p.vitals.alive and (best == null or p.global_position.distance_to(global_position) < best.global_position.distance_to(global_position)) and _sees(p):
			best = p
	if best:
		_unseen = 0.0
		if state == State.ROAM:
			target = best
			_enter(State.ALERT)
			_hold = 1.1 if spec.boss else 0.7
			roused.emit(self)
		elif state == State.HUNT:
			target = best
	else:
		_unseen += 0.2


# ---- brain ----------------------------------------------------------------

func _enter(next: State) -> void:
	state = next
	_time = 0.0
	_done = 0
	_hit.clear()
	if next in [State.ALERT, State.WINDUP]:
		rig.jaw = 1.0 if next == State.ALERT else 0.6
	if next == State.ALERT:
		combat.say("roar_big" if spec.boss else "roar_small", rig.point("head"), 6.0 if spec.boss else 0.0)
	_tint(CALM if state == State.ROAM else (WARY if state == State.ALERT else ANGRY))


func _tint(c: Color) -> void:
	_mood = c
	combat.effects.mood(rig, c)


func _physics_process(delta: float) -> void:
	_time += delta
	if puppet:
		_follow(delta)
		return
	_hold -= delta
	for key in _shown.keys():
		_shown[key] -= delta
		if _shown[key] <= 0.0:
			_shown.erase(key)
			if key == "*":
				rig.paint("flash", 0.0)
			else:
				rig.glow(key, "flash", 0.0)
	_elements(delta)
	_want = 0.0
	rig.strike = [move_toward(rig.strike[0], 0.0, delta * 3.5), move_toward(rig.strike[1], 0.0, delta * 3.5)]
	rig.tail_swing = lerpf(rig.tail_swing, 0.0, 1.0 - exp(-5.0 * delta))
	rig.rear = lerpf(rig.rear, 0.0, 1.0 - exp(-6.0 * delta))
	rig.crouch = lerpf(rig.crouch, 0.0, 1.0 - exp(-6.0 * delta))
	if state != State.ALERT and state != State.WINDUP and state != State.ATTACK:
		rig.jaw = lerpf(rig.jaw, 0.0, 1.0 - exp(-6.0 * delta))
	if state != State.DEAD and state != State.STUN:
		_look(delta)
		if target != null and (not is_instance_valid(target) or not target.vitals.alive):
			target = null
			_enter(State.ROAM)
	match state:
		State.ROAM:
			_roam(delta)
		State.ALERT:
			if target:
				_face(target.global_position, delta, 0.8)
			if _hold <= 0.0:
				_enter(State.HUNT if target and (_unseen < 1.0 or _enraged) else State.ROAM)
				_hold = 0.3
		State.HUNT:
			_hunt(delta)
		State.WINDUP:
			_windup(delta)
		State.ATTACK:
			_attack(delta)
		State.RECOVER:
			if _hold <= 0.0:
				_enter(State.HUNT)
				_hold = _rng.randf_range(0.5, 1.4) * (1.0 if spec.boss else 1.7) * (0.45 if _enraged else 1.0)
		State.STUN:
			rig.fallen = move_toward(rig.fallen, 0.62, delta * 1.9)
			rig.limp = _side * 0.35
			if _hold <= 0.0:
				_enter(State.HUNT)
				_hold = 0.7
		State.DEAD:
			rig.fallen = move_toward(rig.fallen, 1.0, delta * 1.25)
			rig.paint("dead", minf(_time * 0.8, 1.0))
			if _time > (45.0 if spec.boss else 25.0):
				queue_free()
	if state not in [State.STUN, State.DEAD]:
		rig.fallen = move_toward(rig.fallen, 0.0, delta * 1.6)
	_travel(delta)
	rig.advance(delta)


func _elements(delta: float) -> void:
	for e in status:
		if status[e] > 0.0:
			status[e] -= delta
			if e == "burn" and vitals.alive:
				_lose(float(spec.health) * 0.006 * delta + 9.0 * delta, target)
		gauge[e] = maxf(gauge[e] - 3.0 * delta, 0.0)
		_show_element(e, clampf(status[e], 0.0, 1.0) if status[e] > 0.0 else gauge[e] / 100.0 * 0.45)


func _show_element(e: String, level: float) -> void:
	if absf(_shown.get("_" + e, -1.0) - 99.0 - level) > 0.02:
		_shown["_" + e] = 99.0 + level # far above zero, so the flash timer never clears it
		rig.paint(e, level)


## On a guest's screen: the host sends where it stands and how it holds itself
## (net/session.gd); this only adds what follows from that.
func _follow(delta: float) -> void:
	rig.jolt = lerpf(rig.jolt, 0.0, 1.0 - exp(-6.0 * delta))
	for e in status:
		status[e] = maxf(status[e] - delta, 0.0)
		_show_element(e, clampf(status[e], 0.0, 1.0) if status[e] > 0.0 else gauge[e] / 100.0 * 0.45)
	if state == State.ATTACK and move == "breath":
		combat.effects.breath(rig.point("jaw") - basis.z * 0.6, (-basis.z + Vector3.DOWN * 0.12).normalized(), delta)
	elif state == State.WINDUP:
		combat.effects.mood(rig, ANGRY, 1.0 + 2.5 * clampf(_time / _pace(0), 0.0, 1.0))
	elif state == State.DEAD:
		rig.paint("dead", minf(_time * 0.8, 1.0))
		if _time > (45.0 if spec.boss else 25.0):
			queue_free()
	rig.advance(delta)


func become(next: State) -> void:
	if next != state:
		state = next
		_time = 0.0
		_tint(CALM if state == State.ROAM else (WARY if state == State.ALERT else ANGRY))


func _slow() -> float:
	return 0.62 if status.frost > 0.0 else 1.0


func _face(at: Vector3, delta: float, rate := 1.0) -> float:
	var to := at - global_position
	var off := wrapf(atan2(-to.x, -to.z) - rotation.y, -PI, PI)
	var turn: float = spec.turn * rate * _slow() * delta
	rotation.y += clampf(off, -turn, turn)
	var head := rig.point("head")
	var aim := at + Vector3.UP * 1.2 - head
	rig.gaze = Vector2(clampf(off, -1.1, 1.1), clampf(atan2(aim.y, Vector2(aim.x, aim.z).length()), -0.7, 0.6))
	return absf(off)


func _roam(delta: float) -> void:
	rig.gaze = Vector2(sin(_time * 0.5) * 0.7, -0.15)
	if _goal == Vector3.INF:
		if _hold <= 0.0:
			var a := _rng.randf() * TAU
			_goal = home + Vector3(cos(a), 0, sin(a)) * _rng.randf_range(4.0, 16.0)
	elif Vector2(_goal.x - position.x, _goal.z - position.z).length() < rig.data.length:
		_goal = Vector3.INF
		_hold = _rng.randf_range(2.0, 5.0)
	else:
		var to := _goal - global_position
		var off := wrapf(atan2(-to.x, -to.z) - rotation.y, -PI, PI)
		rotation.y += clampf(off, -spec.turn * 0.4 * delta, spec.turn * 0.4 * delta)
		_want = spec.walk * clampf(1.2 - absf(off), 0.25, 1.0)
		_heading = -basis.z


func _hunt(delta: float) -> void:
	if target == null:
		_enter(State.ROAM)
		return
	var to := (target.global_position - global_position) * Vector3(1, 0, 1)
	var d := to.length()
	if _unseen > 14.0 or global_position.distance_to(home) > 120.0:
		target = null
		_goal = home
		_enter(State.ROAM)
		return
	var off := _face(target.global_position, delta)
	var keep: float = spec.keep
	# Close in when far; otherwise pace around the prey, looking for an opening.
	if d > keep * 1.7:
		_heading = _way(to.normalized())
		_want = spec.run * (0.85 if d > keep * 2.6 else 0.5) * clampf(1.4 - off, 0.2, 1.0)
	else:
		var around := to.normalized().cross(Vector3.UP) * _side
		_heading = _way((around + to.normalized() * clampf((d - keep) / keep, -0.8, 0.8)).normalized())
		_want = spec.walk * (1.25 if spec.boss else 2.0)
	if _hold <= 0.0:
		var pick := _choose(d, off)
		if pick != "":
			move = pick
			_last_move = pick
			_enter(State.WINDUP)
		else:
			_hold = 0.25
			if _rng.randf() < 0.12:
				_side = -_side


func _choose(d: float, off: float) -> String:
	if not spec.boss: # a pack takes turns
		var busy := 0
		for m in pack:
			busy += int(m != self and is_instance_valid(m) and m.state in [State.WINDUP, State.ATTACK])
		if busy > 1 or (busy == 1 and _rng.randf() < 0.92):
			return ""
	var total := 0.0
	var odds := {}
	for m: String in spec.moves:
		var x: Array = spec.moves[m]
		if d < x[0] or d > x[1] or (off > 0.6 and m != "tail") or (m == "tail" and off < 1.3):
			continue
		if m in ["charge", "volley", "spit", "breath"] and _unseen > 0.5:
			continue
		odds[m] = x[2] * (0.25 if m == _last_move else 1.0)
		total += odds[m]
	var roll := _rng.randf() * total
	for m in odds:
		roll -= odds[m]
		if roll <= 0.0:
			return m
	return ""


func _pace(i: int) -> float:
	return TIMING[move][i] * (0.78 if _enraged and i != 1 else 1.0) / _slow()


func _windup(delta: float) -> void:
	var t := clampf(_time / _pace(0), 0.0, 1.0)
	if target:
		_face(target.global_position, delta, 1.35 if move != "tail" else 0.1)
	rig.jaw = lerpf(rig.jaw, 1.0, 1.0 - exp(-8.0 * delta))
	combat.effects.mood(rig, ANGRY, 1.0 + 2.5 * t) # the eyes flare just before it moves
	match move:
		"slam":
			rig.rear = smoothstep(0.0, 1.0, t)
		"charge", "pounce":
			rig.crouch = smoothstep(0.0, 0.8, t)
		"tail":
			rig.tail_swing = -1.0 * _side * t
		"swipe":
			rig.strike[0 if _side > 0 else 1] = 0.0
			rig.crouch = 0.4 * t
		"volley", "breath":
			rig.gaze.y = 0.5 * t if move == "volley" else rig.gaze.y
	if _done == 0:
		_done = 1
		combat.say("growl_big" if spec.boss else "growl_small", rig.point("head"), 3.0)
	if t >= 1.0:
		_enter(State.ATTACK)
		if target:
			var to := (target.global_position - global_position) * Vector3(1, 0, 1)
			_heading = to.normalized()
			if move == "pounce":
				_leap = to.limit_length(12.0) * 1.12
				_air = 0.0


func _attack(delta: float) -> void:
	var length := _pace(1)
	var t := clampf(_time / length, 0.0, 1.0)
	var bite: float = spec.bite * (1.2 if _enraged else 1.0)
	match move:
		"charge":
			_want = spec.run * 1.35
			_speed = maxf(_speed, _want * 0.6)
			if target and t < 0.5: # it can only bend its path so far
				var to := (target.global_position - global_position) * Vector3(1, 0, 1)
				_heading = _heading.slerp(to.normalized(), clampf(0.9 * delta, 0.0, 1.0)).normalized()
			rotation.y = lerp_angle(rotation.y, atan2(-_heading.x, -_heading.z), 1.0 - exp(-7.0 * delta))
			rig.gaze = Vector2(0, -0.45)
			_ram(rig.point("head"), 2.1 * rig.data.scale, bite, 13.0)
			_ram(centre(), 1.7 * rig.data.scale, bite, 11.0)
		"slam":
			rig.rear = 1.0 - smoothstep(0.0, 0.75, t)
			if _done == 0 and t > 0.72:
				_done = 1
				rig.jolt = 1.3
				var at := field.ground(Vector2(global_position.x, global_position.z) + Vector2(-basis.z.x, -basis.z.z) * rig.data.length * 0.55)
				combat.quake(at, 17.0, bite * 0.8, Color(0.45, 0.80, 1.0))
				_ram(at, 3.4, bite * 1.3, 12.0)
		"tail":
			rotation.y += _side * delta * 3.6
			rig.tail_swing = _side * 1.7
			for i in [2, 3, 4, 5]:
				_ram(rig.point("tail%d" % i), 1.35 * rig.data.scale, bite * 0.9, 12.0)
		"swipe":
			var paw := 0 if _side > 0 else 1
			rig.strike[paw] = sin(t * PI)
			_want = spec.walk * 1.8
			_heading = -basis.z
			if t > 0.35:
				_ram(rig.point("foot_FL" if paw == 0 else "foot_FR"), 1.3 * rig.data.scale + 0.25, bite * 0.8, 8.0 if spec.boss else 0.0)
		"pounce":
			_air = sin(t * PI) * 1.7
			position += _leap * delta / length
			rig.rear = sin(t * PI) * 0.35
			rig.strike = [sin(t * PI), sin(t * PI)]
			if t > 0.3:
				_ram(rig.point("head"), 1.25, bite, 7.0)
		"volley":
			rig.gaze.y = 0.45
			if target and _done < 7 and t > (_done + 0.5) / 7.5:
				_done += 1
				var from: Vector3 = rig.point("chest") + Vector3.UP * rig.data.girth * 1.2
				var aim: Vector3 = target.global_position + target.velocity * 0.75 + Vector3(_rng.randf_range(-2.4, 2.4), 0, _rng.randf_range(-2.4, 2.4))
				var flight := 1.15
				combat.spit(from, (aim - from) / flight + Vector3.UP * 0.5 * 14.0 * flight, bite * 0.45, Color(1.0, 0.30, 0.08), 14.0)
		"breath":
			if target:
				_face(target.global_position, delta, 0.42)
			var mouth := rig.point("jaw") - basis.z * 0.6
			var dir := (-basis.z + Vector3.UP * (((target.global_position.y + 0.8 - mouth.y) / maxf(target.global_position.distance_to(mouth), 2.0)) if target else 0.0)).normalized()
			combat.effects.breath(mouth, dir, delta)
			rig.jaw = 1.0
			if _done == 0:
				_done = 1
				combat.say("breath", mouth, 4.0)
			for p in combat.hunters:
				var to := p.global_position + Vector3.UP * 0.9 - mouth
				if to.length() < 17.0 and dir.dot(to.normalized()) > 0.955 and not _hit.has(p) and combat.world_ray(mouth, mouth + to).is_empty() and combat.hurt(p, bite * 0.75, mouth, 5.0):
					_hit[p] = true
		"spit":
			if target and _done < 3 and t > (_done + 0.3) / 3.3:
				_done += 1
				var from: Vector3 = rig.point("jaw")
				var aim: Vector3 = target.global_position + Vector3.UP * 1.0 + target.velocity * from.distance_to(target.global_position) / 26.0
				combat.spit(from, (aim - from).normalized() * 26.0, bite * 0.6, Color(0.60, 0.32, 1.0))
	if t >= 1.0:
		_air = 0.0
		_enter(State.RECOVER)
		_hold = _pace(2)
		_side = -_side if _rng.randf() < 0.5 else _side


func _ram(at: Vector3, radius: float, amount: float, push: float) -> void:
	for p in combat.hunters:
		if not _hit.has(p) and (p.global_position + Vector3.UP * 0.9).distance_to(at) < radius + 0.35 and combat.hurt(p, amount, at, push):
			_hit[p] = true


## Bends a heading around trunks, rocks and water.
func _way(want: Vector3) -> Vector3:
	var reach: float = rig.data.length * 1.3 + 2.0
	var from: Vector3 = global_position + Vector3.UP * rig.data.height * 0.45
	for turn: float in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
		var d := Basis(Vector3.UP, turn * _side) * want
		var ahead := global_position + d * reach
		if field.height(ahead.x, ahead.z) > TerrainField.WATER - 0.6 and combat.world_ray(from, from + d * reach).is_empty():
			return d
	return want


func _travel(delta: float) -> void:
	_speed = lerpf(_speed, _want * _slow(), 1.0 - exp(-(4.5 if state == State.ATTACK else 2.8) * delta))
	if state in [State.STUN, State.DEAD, State.RECOVER]:
		_speed = lerpf(_speed, 0.0, 1.0 - exp(-5.0 * delta))
	var next := position + _heading * _speed * delta
	var here := field.height(position.x, position.z)
	if field.height(next.x, next.z) - here > _speed * delta * 1.3 + 0.02: # too steep to climb
		next = position
		_speed = 0.0
	next.y = field.height(next.x, next.z) + _air
	position = next


func _on_step(at: Vector3, weight: float) -> void:
	var big: float = rig.data.scale
	combat.effects.pressed.emit(at, rotation.y, Vector2(0.95, 1.15) * big)
	if spec.boss:
		combat.effects.shook.emit(at, 0.16 * weight)
		Sounds.play("stomp", at, -2.0 + 4.0 * weight)
		combat.effects.kick(at, 0.9)
	elif weight > 0.7:
		Sounds.play("clank", at, -12.0)
		combat.effects.kick(at, 0.35 * big)
