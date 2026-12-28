class_name SurvivorRig
extends Node3D
## TEMPORARY character: a jointed survivor built in code and animated
## procedurally from the motor state. A skinned, authored character replaces it
## in Phase 5; nothing outside this file depends on its internals.

var player: Player

var _hips := Node3D.new()
var _chest := Node3D.new()
var _head := Node3D.new()
var _thigh: Array[Node3D] = []
var _shin: Array[Node3D] = []
var _foot: Array[Node3D] = []
var _upper: Array[Node3D] = []
var _fore: Array[Node3D] = []
var _phase := 0.0
var _speed := 0.0
var _crouch := 0.0
var _air := 0.0
var _swim := 0.0
var _aim := 0.0
var _land := 0.0
var _materials := {}


func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	top_level = player != null
	_materials = {
		"suit": _mat(Color(0.20, 0.215, 0.17), 0.85), "leather": _mat(Color(0.23, 0.14, 0.08), 0.6),
		"plate": _mat(Color(0.34, 0.36, 0.33), 0.42, 0.55), "skin": _mat(Color(0.52, 0.34, 0.24), 0.6),
		"hair": _mat(Color(0.05, 0.035, 0.03), 0.75), "cloth": _mat(Color(0.46, 0.20, 0.09), 0.95),
		"boot": _mat(Color(0.07, 0.06, 0.055), 0.7), "glow": _mat(Color(1.0, 0.6, 0.25), 0.4),
	}
	_materials.glow.emission_enabled = true
	_materials.glow.emission = Color(1.0, 0.5, 0.15)
	_materials.glow.emission_energy_multiplier = 1.6
	add_child(_hips)
	_part(_hips, _limb([[-0.10, 0.10], [-0.02, 0.165], [0.08, 0.16], [0.2, 0.135]], 0.72), "suit")
	_part(_hips, _limb([[0.05, 0.172], [0.115, 0.168]], 0.76), "leather")
	for s in [-1, 1]:
		_box(_hips, Vector3(0.17 * s, 0.03, 0.02), Vector3(0.06, 0.13, 0.11), "leather")
	_chest.position.y = 0.17
	_hips.add_child(_chest)
	_part(_chest, _limb([[0.0, 0.135], [0.12, 0.155], [0.27, 0.185], [0.37, 0.165], [0.43, 0.09], [0.47, 0.06]], 0.66), "suit")
	_part(_chest, _limb([[0.10, 0.165], [0.16, 0.18], [0.28, 0.2], [0.36, 0.172]], 0.72), "plate")
	_part(_chest, _limb([[0.38, 0.11], [0.43, 0.13], [0.48, 0.095], [0.51, 0.075]], 0.9), "cloth")
	_box(_chest, Vector3(0, 0.22, 0.19), Vector3(0.27, 0.36, 0.13), "leather") # pack
	_box(_chest, Vector3(0, 0.44, 0.19), Vector3(0.31, 0.09, 0.11), "cloth") # bedroll
	_box(_chest, Vector3(0.075, 0.27, -0.142), Vector3(0.035, 0.012, 0.012), "glow")
	_head.position.y = 0.52
	_chest.add_child(_head)
	_part(_head, _limb([[-0.06, 0.05], [0.0, 0.058], [0.04, 0.075], [0.11, 0.092], [0.18, 0.09], [0.235, 0.05], [0.25, 0.0]], 1.12), "skin")
	var hair := _part(_head, _limb([[0.03, 0.08], [0.12, 0.103], [0.2, 0.1], [0.25, 0.06], [0.268, 0.0]], 1.05), "hair")
	hair.position.z = 0.022
	_box(_head, Vector3(0, 0.125, -0.092), Vector3(0.15, 0.035, 0.03), "plate") # visor
	for s in [-1, 1]:
		var thigh := _joint(_hips, Vector3(0.095 * s, -0.04, 0))
		_part(thigh, _limb([[-0.43, 0.056], [-0.3, 0.068], [-0.12, 0.09], [0.03, 0.085]]), "suit")
		var shin := _joint(thigh, Vector3(0, -0.43, 0))
		_part(shin, _limb([[-0.42, 0.045], [-0.3, 0.052], [-0.13, 0.066], [0.03, 0.055]]), "suit")
		_part(shin, _limb([[-0.42, 0.06], [-0.25, 0.066], [-0.2, 0.07]]), "boot")
		_box(shin, Vector3(0, -0.01, -0.055), Vector3(0.095, 0.13, 0.04), "plate")
		var foot := _joint(shin, Vector3(0, -0.42, 0))
		_box(foot, Vector3(0, -0.035, -0.055), Vector3(0.095, 0.075, 0.27), "boot")
		_thigh.append(thigh)
		_shin.append(shin)
		_foot.append(foot)
		var upper := _joint(_chest, Vector3(0.205 * s, 0.36, 0))
		_part(upper, _limb([[-0.28, 0.042], [-0.14, 0.052], [0.0, 0.062], [0.05, 0.03]]), "suit")
		_part(upper, _limb([[-0.12, 0.066], [-0.03, 0.078], [0.055, 0.05], [0.07, 0.0]]), "plate")
		var fore := _joint(upper, Vector3(0, -0.28, 0))
		_part(fore, _limb([[-0.25, 0.031], [-0.1, 0.044], [0.02, 0.043]]), "skin")
		_part(fore, _limb([[-0.24, 0.041], [-0.08, 0.052]]), "leather")
		_part(fore, _limb([[-0.36, 0.012], [-0.32, 0.034], [-0.27, 0.038], [-0.23, 0.028]], 0.6), "leather")
		_upper.append(upper)
		_fore.append(fore)
	_pose(0.0)


func _process(delta: float) -> void:
	if player:
		global_transform = Transform3D(Basis(Vector3.UP, player.facing), player.get_global_transform_interpolated().origin)
		var flat := Vector2(player.velocity.x, player.velocity.z).length()
		var k := 1.0 - exp(-10.0 * delta)
		_speed = lerpf(_speed, flat, k)
		_crouch = lerpf(_crouch, float(player.crouching), k)
		_air = lerpf(_air, float(player.state == Player.State.AIR), k)
		_swim = lerpf(_swim, float(player.state == Player.State.SWIM), 1.0 - exp(-5.0 * delta))
		_aim = lerpf(_aim, float(player.aiming), k)
		_land = maxf(_land, clampf(player.landing_speed / 12.0, 0.0, 1.0))
		_land = lerpf(_land, 0.0, 1.0 - exp(-7.0 * delta))
	# Stride length grows with speed, which keeps the feet from skating.
	_phase += delta * TAU * (_speed / lerpf(1.5, 3.0, clampf(_speed / 6.8, 0, 1)) if _swim < 0.5 else 0.9)
	_pose(Time.get_ticks_msec() / 1000.0)


func _pose(t: float) -> void:
	var gait := clampf(_speed / 3.6, 0.0, 1.0) * (1.0 - _air) * (1.0 - _swim)
	var run := clampf((_speed - 3.8) / 3.0, 0.0, 1.0) * gait
	var breath := sin(t * 1.7)
	var back := 1.0 # stepping backwards or sideways while aiming
	if player and player.aiming and player.command.move.y < -0.2:
		back = -1.0
	var bob := absf(sin(_phase)) * lerpf(0.03, 0.075, run) * gait
	var dip := _crouch * 0.33 + _land * 0.25 + run * 0.04 + gait * 0.02
	_hips.position = Vector3(sin(_phase) * 0.018 * gait, 0.93 - dip + bob, 0)
	_hips.rotation = Vector3(-0.05 * gait - 0.24 * run - 0.32 * _crouch, sin(_phase) * 0.12 * gait * back, sin(_phase) * 0.035 * gait)
	_chest.rotation = Vector3(-0.05 * run - 0.12 * _crouch + breath * 0.012, -sin(_phase) * 0.24 * gait * back, 0)
	_head.rotation = Vector3(0.24 * run + 0.4 * _crouch - breath * 0.01, sin(_phase) * 0.1 * gait, 0)
	if player:
		var pitch := InputHub.pitch if player.controlled else player.command.pitch
		var twist := clampf(wrapf(player.command.yaw - player.facing, -PI, PI), -1.0, 1.0)
		_head.rotation.y += twist * 0.6
		_head.rotation.x += clampf(pitch, -0.6, 0.6) * 0.55
		_chest.rotation.x += clampf(pitch, -0.7, 0.7) * 0.5 * _aim
	for i in 2:
		var s := -1.0 if i == 0 else 1.0
		var c := sin(_phase + (PI if i == 0 else 0.0)) * back
		var lift := maxf(0.0, cos(_phase + (PI if i == 0 else 0.0)))
		var swing := lerpf(0.52, 0.95, run) * gait
		# The hip and knee pair keeps the sole near the ground when lowered.
		var bend := acos(clampf(1.0 - dip / 0.86, 0.3, 1.0))
		_thigh[i].rotation = Vector3(c * swing + bend - _hips.rotation.x, 0, -0.045 * s * (1.0 + _crouch * 2.0))
		_shin[i].rotation.x = -(bend * 2.0 + lift * lerpf(0.75, 1.65, run) * gait)
		_foot[i].rotation.x = bend * 0.95 - c * 0.25 * gait + lift * 0.25 * gait
		if _air > 0.01:
			_thigh[i].rotation.x = lerpf(_thigh[i].rotation.x, 0.75 if i == 0 else 0.15, _air)
			_shin[i].rotation.x = lerpf(_shin[i].rotation.x, -1.15 if i == 0 else -0.55, _air)
		_upper[i].rotation = Vector3(-c * lerpf(0.42, 0.85, run) * gait + 0.12 * _crouch - 0.05, 0, s * (0.13 + 0.1 * run + 0.5 * _air + breath * 0.012))
		_fore[i].rotation = Vector3(lerpf(0.25, 1.5, run) + 0.35 * _crouch + 0.25 * gait, 0, 0)
		if _aim > 0.01: # both hands forward, ready for the Phase 2 weapon
			_upper[i].rotation = _upper[i].rotation.lerp(Vector3(1.12, -s * 0.28 - 0.1, 0), _aim)
			_fore[i].rotation = _fore[i].rotation.lerp(Vector3(0.55, 0, -s * 0.35), _aim)
		if _swim > 0.01:
			var stroke := sin(_phase)
			_upper[i].rotation = _upper[i].rotation.lerp(Vector3(1.7 + stroke * 0.5, 0, s * (0.6 + stroke * 0.6)), _swim)
			_fore[i].rotation = _fore[i].rotation.lerp(Vector3(0.5 - stroke * 0.4, 0, 0), _swim)
			_thigh[i].rotation.x = lerpf(_thigh[i].rotation.x, 0.15 + sin(_phase * 2.0 + i * PI) * 0.35, _swim)
			_shin[i].rotation.x = lerpf(_shin[i].rotation.x, -0.45 + sin(_phase * 2.0 + i * PI + 1.0) * 0.3, _swim)
	_hips.rotation.x -= 0.75 * _swim
	_hips.position.y += _swim * 0.12
	if player == null:
		return
	if player.state == Player.State.DODGE:
		var r := clampf(player.state_time() / Player.DODGE_TIME, 0.0, 1.0)
		var tuck := sin(r * PI)
		_hips.position.y = lerpf(0.86, 0.46, tuck)
		_hips.rotation = Vector3(-TAU * smoothstep(0.05, 0.92, r), 0, 0)
		_chest.rotation.x = -0.7 * tuck
		for i in 2:
			_thigh[i].rotation.x = lerpf(0.3, 2.0, tuck)
			_shin[i].rotation.x = lerpf(-0.5, -2.2, tuck)
			_upper[i].rotation.x = 1.3 * tuck
			_fore[i].rotation.x = 1.6 * tuck
	elif player.state == Player.State.VAULT:
		var r := clampf(player.state_time() / 0.5, 0.0, 1.0)
		_hips.position.y = 0.75
		_hips.rotation.x = -0.35 - 0.35 * sin(r * PI)
		for i in 2:
			_upper[i].rotation = Vector3(lerpf(2.4, -0.3, r), 0, 0.15 * (i * 2 - 1))
			_fore[i].rotation.x = 0.3
			_thigh[i].rotation.x = 0.4 + sin(r * PI) * (1.5 if i == 1 else 0.9)
			_shin[i].rotation.x = -0.4 - sin(r * PI) * 1.5


func _joint(parent: Node3D, at: Vector3) -> Node3D:
	var j := Node3D.new()
	j.position = at
	parent.add_child(j)
	return j


func _part(parent: Node3D, mesh: Mesh, material: String) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.material_override = _materials[material]
	parent.add_child(node)
	return node


func _box(parent: Node3D, at: Vector3, size: Vector3, material: String) -> void:
	# Lofted with superellipse sections, so it reads as a padded shape.
	var h := size.y / 2
	var mesh := _limb([[-h, 0.40], [-h * 0.8, 0.5], [h * 0.8, 0.5], [h, 0.40]], 1.0, 5.0)
	var node := _part(parent, mesh, material)
	node.position = at
	node.scale = Vector3(size.x, 1, size.z)


## Lofts a closed limb through [height, radius] rings.
func _limb(rings: Array, depth := 1.0, power := 2.0) -> ArrayMesh:
	const SIDES := 14
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	st.set_smooth_group(0)
	var all := [[rings[0][0], 0.0]] + rings + [[rings[-1][0], 0.0]]
	var at := func(ring: Array, i: int) -> Vector3:
		var a := i * TAU / SIDES
		var c := cos(a)
		var s := sin(a)
		return Vector3(signf(c) * pow(absf(c), 2.0 / power) * ring[1], ring[0], signf(s) * pow(absf(s), 2.0 / power) * ring[1] * depth)
	for r in all.size() - 1:
		for i in SIDES:
			var a: Vector3 = at.call(all[r], i)
			var b: Vector3 = at.call(all[r], i + 1)
			var c: Vector3 = at.call(all[r + 1], i + 1)
			var d: Vector3 = at.call(all[r + 1], i)
			for v in [a, b, c, a, c, d]:
				st.add_vertex(v)
	st.index()
	st.generate_normals()
	return st.commit()


func _mat(color: Color, rough: float, metal := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.roughness = rough
	m.metallic = metal
	return m
