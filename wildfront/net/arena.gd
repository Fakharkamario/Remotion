class_name Arena
extends Node
## What makes a fight between friends a game: the closing zone, the ways to
## win, things to find, and rivals to fill the seats. Places follow from a seed
## every device knows; what happens to them is decided by the host.

const MODES := {
	"free": {"title": "Free for all", "brief": "Everyone for themselves. First to the target wins.", "unit": "falls", "goals": [5, 10, 15, 25]},
	"teams": {"title": "Two teams", "brief": "Amber against Azure. Your side is always marked; arrows pass through friends.", "unit": "falls", "goals": [10, 20, 30, 50]},
	"last": {"title": "Last hunter standing", "brief": "One life a round and a zone that closes completely. Win rounds.", "unit": "rounds", "goals": [1, 2, 3, 5]},
	"crown": {"title": "Keep the crown", "brief": "Whoever carries the crown scores each second, and everyone can see them.", "unit": "seconds", "goals": [45, 90, 150, 240]},
}
const PACE := {"off": [0.0, 0.0], "slow": [80.0, 45.0], "normal": [50.0, 34.0], "fast": [28.0, 22.0]} # seconds waiting, closing
const DEFAULT := {"mode": "free", "goal": 10, "minutes": 10, "zone": "normal", "marks": "far", "bots": 3, "skill": 1, "orbs": true}
const BOT_NAMES := ["Ash", "Brann", "Cinder", "Dune", "Ember", "Flint", "Gale"]
const TEAM_NAMES := ["", "Amber", "Azure"]
const TEAM_TINT := [Color.WHITE, Color(1.0, 0.62, 0.20), Color(0.30, 0.66, 1.0)]
const BITE := [2.0, 3.0, 5.0, 7.0, 10.0, 14.0] # damage a second outside, by stage
const ORBS := {
	"swift": [Color(0.35, 1.0, 0.45), "Swift: run and ride faster", 14.0],
	"might": [Color(1.0, 0.30, 0.18), "Might: harder blows", 14.0],
	"soar": [Color(0.35, 0.72, 1.0), "Soar: the wing never tires", 16.0],
	"shield": [Color(1.0, 0.82, 0.30), "Shield", 0.0],
	"sight": [Color(0.72, 0.45, 1.0), "Sight: everyone shows", 9.0],
}
const ORB_COUNT := 16
const ORB_BACK := 28.0
const DROP_EVERY := 70.0
const NEXT_ROUND := 5.0

var session: Session
var rules := DEFAULT.duplicate()
var orbs: Array[Dictionary] = [] # {at, kind, node, wait}
var drop := {} # {at, node, land}
var crown := {} # {at, holder, node}
var round_ := 1
var began := 0.0 # hunts.elapsed when this round started
var rest := 0.0 # host: seconds until the next round
var bots := {} # host: id -> Rival
var streak := {} # id -> falls caused in a row
var wall := MeshInstance3D.new()

var _stages: Array[Dictionary] = []
var _planned := []
var _rng := RandomNumberGenerator.new()
var _second := 0.0
var _drop_in := DROP_EVERY * 0.5
var _start := 300.0


func _init(owner_: Session) -> void:
	session = owner_
	var side := CylinderMesh.new()
	side.top_radius = 1.0
	side.bottom_radius = 1.0
	side.height = 1.0
	side.radial_segments = 96
	side.rings = 0
	side.cap_top = false
	side.cap_bottom = false
	wall.mesh = side
	wall.material_override = curtain(Color(0.20, 0.50, 1.0), 2.6, 0.6, 120.0, 0.62)
	wall.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	wall.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	wall.custom_aabb = AABB(Vector3(-1, -0.5, -1), Vector3(2, 1, 2))


func _exit_tree() -> void:
	if is_instance_valid(wall) and wall.get_parent() == null:
		wall.free()


static func curtain(tint: Color, cells: float, rise: float, near := 0.0, strength := 1.0) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/column.gdshader")
	m.set_shader_parameter("tint", tint)
	m.set_shader_parameter("cell_size", cells)
	m.set_shader_parameter("rise", rise)
	m.set_shader_parameter("near_only", near)
	m.set_shader_parameter("strength", strength)
	return m


func mode() -> String:
	return rules.mode if MODES.has(rules.mode) else "free"


## Rules from another device are only used where they make sense.
func adopt(given: Dictionary) -> void:
	rules = DEFAULT.duplicate()
	for key in DEFAULT:
		var v: Variant = given.get(key)
		if v is float and DEFAULT[key] is int:
			v = int(v) # saved files know one kind of number
		if typeof(v) == typeof(DEFAULT[key]):
			rules[key] = v
	rules.goal = clampi(rules.goal, 1, 999)
	rules.minutes = clampi(rules.minutes, 1, 60)
	if not PACE.has(rules.zone):
		rules.zone = "normal"


# ---- the field ------------------------------------------------------------------------

func enter() -> void:
	clear()
	if not session.dueling():
		return
	session.main.hunts.elapsed = 0.0
	session.main.world.add_child(wall)
	if rules.orbs:
		_lay_orbs()
	begin_round(1, 0.0)
	_drop_in = DROP_EVERY * 0.5


func clear() -> void:
	for x in orbs:
		if is_instance_valid(x.node):
			x.node.queue_free()
	orbs.clear()
	for d in [drop, crown]:
		if d.has("node") and is_instance_valid(d.node):
			d.node.queue_free()
	drop = {}
	crown = {}
	bots.clear()
	streak.clear()
	rest = 0.0
	if is_instance_valid(wall) and wall.get_parent():
		wall.get_parent().remove_child(wall)


func begin_round(n: int, at: float) -> void:
	round_ = n
	began = at
	rest = 0.0
	_plan()
	if mode() == "crown" and crown.is_empty():
		var c: Vector2 = zone(0.0).at
		crown = {"at": session.main.world.field.ground(free_spot(c, 30.0, _rng)), "holder": 0, "node": _crown()}
		crown.node.position = crown.at


func clock() -> float:
	return maxf(session.main.hunts.elapsed - began, 0.0)


## Every circle of this round, one inside the other. Where people come back to
## life the last one is not a point but keeps wandering over the map.
func _plan() -> void:
	_stages.clear()
	_planned = [session.map, session.trip, round_]
	var f := session.main.world.field
	_rng.seed = hash([session.map, session.trip, round_])
	_start = lerpf(175.0, 330.0, clampf((session.roster.size() - 2) / 6.0, 0.0, 1.0))
	var at := Vector2.ZERO
	for attempt in 60:
		var trail: Array = f.info.trails[_rng.randi() % f.info.trails.size()]
		var p: Array = trail[_rng.randi() % trail.size()]
		at = Vector2(p[0], p[1])
		if at.length() < 230.0:
			break
	var r := _start
	var final := mode() == "last"
	var shares := [0.66, 0.42, 0.24, 0.12, 0.03] if final else [0.70, 0.48, 0.34]
	var pace: Array = PACE[rules.zone]
	for i in 40:
		var to_r: float = maxf(_start * shares[mini(i, shares.size() - 1)], 5.0 if final else 62.0)
		var roam := i >= shares.size()
		if roam and final:
			break
		var to := at
		for attempt in 50:
			var a := _rng.randf() * TAU
			var q := at + Vector2.from_angle(a) * (_rng.randf_range(0.8, 1.5) * to_r if roam else sqrt(_rng.randf()) * (r - to_r))
			if q.length() < 380.0 and f.height(q.x, q.y) > TerrainField.WATER + 0.6 and f.normal(q.x, q.y).y > 0.86:
				to = q
				break
		_stages.append({"at": at, "r": r, "to": to, "to_r": to_r, "wait": pace[0], "move": pace[1] * (1.5 if roam else 1.0)})
		at = to
		r = to_r


## The circle at a moment: {at, r, to, to_r, closing, left, stage}. Radius 0 = none.
func zone(t := -1.0) -> Dictionary:
	if t < 0.0:
		t = clock() if wall.get_parent() else 0.0 # before entering: as it will begin
	if _planned != [session.map, session.trip, round_] and session.main.world.map == session.map:
		_plan()
	if rules.zone == "off" or _stages.is_empty():
		var c: Vector2 = _stages[0].at if _stages.size() else Vector2.ZERO
		return {"at": c, "r": 0.0, "to": c, "to_r": 0.0, "closing": false, "left": 0.0, "stage": 0}
	for i in _stages.size():
		var s := _stages[i]
		if t < s.wait:
			return {"at": s.at, "r": s.r, "to": s.to, "to_r": s.to_r, "closing": false, "left": s.wait - t, "stage": i}
		t -= s.wait
		if t < s.move:
			var k: float = t / s.move
			return {"at": s.at.lerp(s.to, k), "r": lerpf(s.r, s.to_r, k), "to": s.to, "to_r": s.to_r, "closing": true, "left": s.move - t, "stage": i}
		t -= s.move
	var last := _stages[-1]
	return {"at": last.to, "r": last.to_r, "to": last.to, "to_r": last.to_r, "closing": false, "left": 0.0, "stage": _stages.size()}


func outside(at: Vector3) -> float: # metres beyond the edge, 0 when inside
	var z := zone()
	return maxf(Vector2(at.x, at.z).distance_to(z.at) - z.r, 0.0) if z.r > 0.0 else 0.0


## Dry, level and open ground within a circle.
func free_spot(at: Vector2, r: float, rng: RandomNumberGenerator) -> Vector2:
	var f := session.main.world.field
	var best := at
	for i in 60:
		var q := at + Vector2.from_angle(rng.randf() * TAU) * sqrt(rng.randf()) * r
		if absf(q.x) > 440.0 or absf(q.y) > 440.0 or f.height(q.x, q.y) < TerrainField.WATER + 0.4 or f.normal(q.x, q.y).y < 0.88:
			continue
		best = q
		if _open(f.ground(q)):
			return q
	return best


func _open(at: Vector3) -> bool:
	var q := PhysicsShapeQueryParameters3D.new()
	var ball := SphereShape3D.new()
	ball.radius = 0.8
	q.shape = ball
	q.collision_mask = 1
	q.transform.origin = at + Vector3.UP * 1.5
	var space := session.main.combat.get_world_3d().direct_space_state
	return space.intersect_shape(q, 1).is_empty() and space.intersect_ray(PhysicsRayQueryParameters3D.create(at + Vector3.UP * 1.5, at + Vector3.UP * 14.0, 1)).is_empty()


## Where to come in: inside the zone, away from rivals, near one's own side.
func spot(id: int) -> Array:
	var z := zone()
	var c: Vector2 = z.to if z.r > 0.0 else z.at
	var r: float = maxf(minf(z.to_r, z.r) * 0.85, 8.0) if z.r > 0.0 else _start * 0.6
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([session.trip, round_, id, session._tick])
	var best := c
	var most := -INF
	for i in 14:
		var q := free_spot(c, r, rng)
		var worth := 400.0
		for p in session.main.combat.hunters:
			if p.vitals.alive and session._id_of(p) != id:
				var d := Vector2(p.position.x, p.position.z).distance_to(q)
				worth = minf(worth, d if p.team == 0 or p.team != team(id) else 400.0)
		if worth > most:
			most = worth
			best = q
	return [best, atan2(best.x - c.x, best.y - c.y)]


# ---- things to find -------------------------------------------------------------------

func _lay_orbs() -> void:
	var f := session.main.world.field
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([session.map, session.trip, "orbs"])
	var kinds := ORBS.keys()
	for i in 300:
		if orbs.size() >= ORB_COUNT:
			break
		var at := Vector2.from_angle(rng.randf() * TAU) * sqrt(rng.randf()) * 380.0
		if f.height(at.x, at.y) < TerrainField.WATER + 0.3 or f.normal(at.x, at.y).y < 0.88 or orbs.any(func(x: Dictionary) -> bool: return Vector2(x.at.x, x.at.z).distance_to(at) < 60.0):
			continue
		var kind: String = kinds[orbs.size() % kinds.size()]
		var node := _orb(ORBS[kind][0])
		node.position = f.ground(at) + Vector3.UP * 1.1
		orbs.append({"at": node.position, "kind": kind, "node": node, "wait": 0.0})


func _orb(tint: Color) -> Node3D:
	var node := Node3D.new()
	var core := MeshInstance3D.new()
	var shape := PrismMesh.new() # a cut crystal: two prisms point to point
	shape.size = Vector3(0.42, 0.42, 0.42)
	core.mesh = shape
	var m := StandardMaterial3D.new()
	m.albedo_color = tint
	m.emission_enabled = true
	m.emission = tint
	m.emission_energy_multiplier = 1.6
	m.metallic = 0.6
	m.roughness = 0.15
	core.material_override = m
	core.position.y = 0.21
	var under := core.duplicate()
	under.rotation.x = PI
	under.position.y = -0.21
	node.add_child(core)
	node.add_child(under)
	var halo := MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size = Vector2(2.4, 2.4)
	halo.mesh = quad
	var gm := Effects._glow(Color(tint, 0.55))
	gm.albedo_texture = Effects._soft()
	gm.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	halo.material_override = gm
	halo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.add_child(halo)
	for c: GeometryInstance3D in node.get_children():
		c.visibility_range_end = 110.0
	session.main.world.add_child(node)
	return node


static func pillar(r: float, h: float, material: Material) -> MeshInstance3D:
	var p := MeshInstance3D.new()
	var c := CylinderMesh.new()
	c.top_radius = r
	c.bottom_radius = r
	c.height = h
	c.cap_top = false
	c.cap_bottom = false
	c.radial_segments = 24
	c.rings = 0
	p.mesh = c
	p.position.y = h * 0.5
	p.material_override = material
	p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return p


func _crown() -> Node3D:
	var node := Node3D.new()
	var gold := StandardMaterial3D.new()
	gold.albedo_color = Color(1.0, 0.72, 0.22)
	gold.metallic = 1.0
	gold.roughness = 0.25
	gold.emission_enabled = true
	gold.emission = Color(1.0, 0.55, 0.10)
	gold.emission_energy_multiplier = 0.8
	var band := MeshInstance3D.new()
	var ring := TorusMesh.new()
	ring.inner_radius = 0.15
	ring.outer_radius = 0.19
	ring.rings = 24
	ring.ring_segments = 8
	band.mesh = ring
	band.material_override = gold
	node.add_child(band)
	for i in 7:
		var spike := MeshInstance3D.new()
		var cone := CylinderMesh.new()
		cone.top_radius = 0.0
		cone.bottom_radius = 0.035
		cone.height = 0.17
		cone.radial_segments = 6
		cone.rings = 0
		spike.mesh = cone
		spike.material_override = gold
		var a := TAU * i / 7.0
		spike.position = Vector3(cos(a) * 0.17, 0.08, sin(a) * 0.17)
		node.add_child(spike)
	node.add_child(pillar(0.35, 26.0, curtain(Color(1.0, 0.66, 0.18), 1.2, 1.6, 0.0, 0.8)))
	session.main.world.add_child(node)
	return node


func _open_drop(at: Vector3) -> void:
	if drop.has("node") and is_instance_valid(drop.node):
		drop.node.queue_free()
	var node := session.main.combat.effects.cache()
	node.scale = Vector3.ONE * 1.35
	node.add_child(pillar(0.9, 70.0, curtain(Color(1.0, 0.45, 0.14), 2.0, 2.0)))
	node.position = at + Vector3.UP * 90.0
	var tween := node.create_tween()
	tween.tween_property(node, "position", at, 5.0).set_trans(Tween.TRANS_SINE)
	drop = {"at": at, "node": node, "land": 5.0}
	session.main.hud.note("Supply drop!", false)
	Sounds.ui("focus", -4.0)


func boost(p: Player, kind: String) -> void:
	match kind:
		"swift":
			p.haste = ORBS.swift[2]
		"might":
			p.might = ORBS.might[2]
		"soar":
			p.soar = ORBS.soar[2]
			p.wing = 1.0
		"shield":
			p.vitals.armor = 60.0
		"sight":
			if p == session.main.player:
				for id in session.bodies:
					session.main.hud.revealed[id] = session.main.hud._time + ORBS.sight[2]
		"drop":
			p.vitals.armor = 100.0
			p.vitals.heal(100.0)
			p.might = 20.0
			p.haste = 20.0
	if p == session.main.player:
		session.main.hud.note(ORBS[kind][1] if ORBS.has(kind) else "Supply drop: full armour, might and speed", false)
		Sounds.ui("heal", -3.0)


# ---- sides and seats --------------------------------------------------------------------

func team(id: int) -> int:
	return int(session.roster.get(id, {}).get("team", 0)) if mode() == "teams" else 0


## Puts everyone on a side, people first so that they are spread evenly.
func share_sides() -> void:
	var count := {1: 0, 2: 0}
	var ids := session.roster.keys()
	ids.sort_custom(func(a: int, b: int) -> bool: return [int(session.roster[a].get("bot", false)), a] < [int(session.roster[b].get("bot", false)), b])
	for id in ids:
		var r: Dictionary = session.roster[id]
		if int(r.get("team", 0)) in [1, 2] and r.get("chosen", false):
			count[int(r.team)] += 1
	for id in ids:
		var r: Dictionary = session.roster[id]
		if not (int(r.get("team", 0)) in [1, 2] and r.get("chosen", false)):
			r.team = 1 if count[1] <= count[2] else 2
			count[r.team] += 1


## The room's computer rivals: as many as asked for, fewer when people need the seats.
func seat_bots() -> void:
	var people := session.roster.keys().filter(func(id: int) -> bool: return not session.roster[id].get("bot", false))
	var want := clampi(rules.bots, 0, session.limit - people.size())
	var have := session.roster.keys().filter(func(id: int) -> bool: return session.roster[id].get("bot", false))
	while have.size() > want:
		dismiss(have.pop_back())
	while have.size() < want:
		var id := 2
		while session.roster.has(id):
			id += 1
		var taken := session.roster.values().map(func(r: Dictionary) -> String: return r.name)
		var free := BOT_NAMES.filter(func(n: String) -> bool: return n not in taken)
		session.roster[id] = {"name": free[0] if free.size() else "Rival %d" % id, "ping": 0, "here": true, "bot": true, "look": [id, id + 2, id + 4]}
		have.append(id)


func dismiss(id: int) -> void:
	session._remove_body(id)
	session.roster.erase(id)
	session.score.erase(id)
	bots.erase(id)


## Host: brings the computer rivals into the world.
func field_bots() -> void:
	for id: int in session.roster:
		if session.roster[id].get("bot", false) and not session.bodies.has(id):
			var p := Player.new()
			var where := spot(id)
			p.position = session.main.world.field.ground(where[0]) + Vector3.UP * 0.1
			p.facing = where[1]
			session._dress(id, p)
			session._judge_body(id, p)
			bots[id] = Rival.new(p, self, clampi(rules.skill, 0, 2) * 0.5, id)


# ---- keeping score ----------------------------------------------------------------------

func points(id: int) -> int:
	var s: Dictionary = session.score.get(id, {})
	match mode():
		"last":
			return int(s.get("wins", 0))
		"crown":
			return int(s.get("crown", 0))
	return int(s.get("felled", 0))


func team_points(t: int) -> int:
	var sum := 0
	for id in session.roster:
		if team(id) == t:
			sum += points(id)
	return sum


func reached() -> bool:
	if mode() == "teams":
		return maxi(team_points(1), team_points(2)) >= rules.goal
	return session.score.keys().any(func(id: int) -> bool: return points(id) >= rules.goal)


func objective() -> String:
	var secs := maxi(rules.minutes * 60 - int(session.main.hunts.elapsed), 0)
	var left := "     %d:%02d left" % [secs / 60, secs % 60]
	match mode():
		"teams":
			return "Amber %d  :  %d Azure     to %d" % [team_points(1), team_points(2), rules.goal] + left
		"last":
			return "Round %d     %d alive" % [round_, standing().size()]
		"crown":
			return "Hold the crown for %d s" % rules.goal + left
	return "First to %d" % rules.goal + left


func standing() -> Array: # ids alive
	var all := session.everyone()
	return all.keys().filter(func(id: int) -> bool: return is_instance_valid(all[id]) and all[id].vitals.alive)


## Host: someone fell. Runs, bounties and rounds.
func on_fall(killer: int, fallen: int) -> void:
	streak[fallen] = 0
	if killer and killer != fallen:
		streak[killer] = int(streak.get(killer, 0)) + 1
		var run: int = streak[killer]
		if run in [3, 5, 8]:
			session._on_message("%s: %d in a row%s" % [session.roster[killer].name, run, "!" if run < 5 else "!!"], false)
			session.main.hud.note("%s: %d in a row!" % [session.roster[killer].name, run])
		var by: Player = session.everyone().get(killer)
		if by: # a win gives back a little breath
			by.vitals.heal(25.0)
			by.power = minf(by.power + 0.35, 1.0)
	session._tell(["streak", streak.duplicate()])
	if crown.get("holder", 0) == fallen:
		crown.holder = 0
		var p: Player = session.everyone().get(fallen)
		if p:
			crown.at = p.global_position if outside(p.global_position) <= 0.0 else session.main.world.field.ground(zone().to)
		session._tell(["crown", 0, crown.at])


func _physics_process(delta: float) -> void:
	if not session.dueling() or not is_instance_valid(session.main.combat) or wall.get_parent() == null:
		return
	var z := zone()
	wall.visible = z.r > 0.0
	if wall.visible:
		var floor_y := session.main.world.field.height(z.at.x, z.at.y)
		wall.position = Vector3(z.at.x, floor_y + 60.0, z.at.y)
		wall.scale = Vector3(z.r, 260.0, z.r)
	for x in orbs:
		x.node.rotation.y += delta * 1.6
		x.node.position.y = x.at.y + sin(session._clock * 2.0 + x.at.x) * 0.12
	if crown.has("node"):
		var p: Player = session.everyone().get(crown.holder) if crown.holder else null
		crown.node.rotation.y += delta * 1.2
		crown.node.position = p.global_position + Vector3.UP * (p.height() + 0.42) if p else crown.at + Vector3.UP * (0.9 + 0.1 * sin(session._clock * 2.0))
	if drop.has("land"):
		drop.land = maxf(drop.land - delta, 0.0)
	if session.role != Session.Role.HOST or not session.main.hunts.running:
		return
	_referee(delta, z)


func _referee(delta: float, z: Dictionary) -> void:
	var all := session.everyone()
	for id: int in bots:
		if session.bodies.has(id):
			(session.bodies[id] as Player).simulate(bots[id].think(delta), Session.TICK)
	if rest > 0.0: # between rounds nothing counts
		rest -= delta
		if rest <= 0.0:
			_next()
		return
	for id: int in all:
		var p: Player = all[id]
		if not p.vitals.alive:
			continue
		for i in orbs.size():
			var x := orbs[i]
			if x.wait <= 0.0 and p.global_position.distance_to(x.at) < 1.9:
				x.wait = ORB_BACK
				x.node.visible = false
				boost(p, x.kind)
				session._tell(["orb", i, false, id])
		if drop.has("land") and drop.land <= 0.0 and p.global_position.distance_to(drop.at) < 2.3:
			p.arms.refill(1.0)
			boost(p, "drop")
			session._tell(["opened", id, p.arms.quiver.duplicate(), p.arms.medkits, p.arms.bombs])
			session.main.hud.feed("%s took the supply drop" % session.roster[id].name, Session.bright(id))
			drop.node.queue_free()
			drop = {}
		if crown.has("node") and crown.holder == 0 and p.global_position.distance_to(crown.at) < 1.9:
			crown.holder = id
			session._tell(["crown", id, crown.at])
			session._on_message("%s has the crown" % session.roster[id].name, false)
			session.main.hud.note("%s has the crown" % session.roster[id].name)
	for i in orbs.size():
		if orbs[i].wait > 0.0:
			orbs[i].wait -= delta
			if orbs[i].wait <= 0.0:
				orbs[i].node.visible = true
				session._tell(["orb", i, true, 0])
	_drop_in -= delta
	if _drop_in <= 0.0 and rules.orbs:
		_drop_in = DROP_EVERY
		var at := session.main.world.field.ground(free_spot(z.to, maxf(z.to_r * 0.7, 4.0) if z.r > 0.0 else 120.0, _rng))
		_open_drop(at)
		session._tell(["drop", at])
	_second -= delta
	if _second <= 0.0:
		_second = 1.0
		if crown.get("holder", 0) and all.has(crown.holder):
			session.score[crown.holder].crown += 1
			session._count()
		for id: int in all:
			var p: Player = all[id]
			if p.vitals.alive and outside(p.global_position) > 0.0:
				var bite: float = BITE[mini(z.stage, BITE.size() - 1)]
				session._tell(["hurt", id, bite, p.global_position + Vector3.UP, 0.0])
				p.vitals.damage(bite, "zone", p.global_position + Vector3.UP)
		if session._tick % 300 < 60:
			session._tell(["clock", session.main.hunts.elapsed])
		if mode() == "last":
			_check_round()


func _check_round() -> void:
	var up := standing()
	if session.everyone().size() < 2 or up.size() > 1:
		return
	if up.size() == 1:
		session.score[up[0]].wins += 1
		session._on_message("%s wins the round" % session.roster[up[0]].name, true)
		session.main.hud.note("%s wins the round" % session.roster[up[0]].name, true)
	session._count()
	rest = NEXT_ROUND


func _next() -> void:
	begin_round(round_ + 1, session.main.hunts.elapsed)
	session._tell(["round", round_, began])
	for id: int in session.everyone():
		session.bring_back(id, true)
	session._on_message("Round %d" % round_, true)
	session.main.hud.note("Round %d" % round_, true)


## Guests: what the host decided.
func play(e: Array) -> void:
	match e[0]:
		"orb":
			if e[1] < orbs.size():
				orbs[e[1]].node.visible = e[2]
				var p: Player = session.everyone().get(e[3]) if e[3] else null
				if p and not e[2]:
					boost(p, orbs[e[1]].kind)
		"drop":
			_open_drop(e[1])
		"opened":
			if drop.has("node") and is_instance_valid(drop.node):
				drop.node.queue_free()
			drop = {}
			var p: Player = session.everyone().get(e[1])
			if p:
				boost(p, "drop")
			if e[1] == session.me:
				session._supply(e[2], e[3], e[4])
			session.main.hud.feed("%s took the supply drop" % session.roster.get(e[1], {"name": "Someone"}).name, Session.bright(e[1]))
		"crown":
			if crown.has("node"):
				crown.holder = e[1]
				crown.at = e[2]
		"streak":
			streak = e[1]
		"clock":
			session.main.hunts.elapsed = e[1]
		"round":
			begin_round(e[1], e[2])
