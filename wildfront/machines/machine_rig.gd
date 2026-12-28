class_name MachineRig
extends Node3D
## Poses a machine from its rigid parts. Feet are planted and legs solved the
## same way as the survivor's; the body leans on whichever feet carry it.

const PAINT := {
	"gear": {}, "bulwark": {"shell": Color(0.36, 0.40, 0.42), "accent": Color(0.40, 0.13, 0.07)}, "ravager": {"shell": Color(0.50, 0.49, 0.46)}, "stalker": {"accent": Color(0.42, 0.28, 0.05), "shell": Color(0.44, 0.45, 0.45)},
}

signal stepped(at: Vector3, weight: float)

var data: Dictionary
var parts := {} # name -> Node3D
var joints := {} # name -> rest joint in machine space
var meshes: Array[MeshInstance3D] = []
var kind := ""
var ground := func(p: Vector3) -> Vector3: return Vector3(p.x, 0, p.z)

# What the brain asks for; everything is eased towards.
var gaze := Vector2.ZERO # head yaw, pitch
var crouch := 0.0
var rear := 0.0 # rises on its hind legs
var jaw := 0.0
var tail_swing := 0.0
var strike := [0.0, 0.0] # front paws thrown forward
var limp := 0.0
var fallen := 0.0
var speed := 0.0
var lean := 0.0
var jolt := 0.0

var _phase := 0.0
var _feet := {}
var _last := Vector3.INF
var _last_yaw := 0.0
var _time := 0.0
var _heave := 0.0
var _gaze := Vector2.ZERO
var _whip: Array[Vector2] = []
var _rest_bend := {}
static var _library := {}
static var _material := {}


static func source(id: String) -> Dictionary:
	if not _library.has(id):
		var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/machines/%s.json" % id))
		var shapes := {}
		var root: Node = (load("res://assets/machines/%s.glb" % id) as PackedScene).instantiate()
		for m: MeshInstance3D in root.find_children("*", "MeshInstance3D", true, false):
			shapes[String(m.name)] = m.mesh
		root.free()
		_library[id] = {"info": info, "shapes": shapes}
	return _library[id]


static func hull(id: String) -> ShaderMaterial:
	if not _material.has(id):
		var m := ShaderMaterial.new()
		m.shader = preload("res://world/shaders/machine.gdshader")
		m.set_shader_parameter("grime_map", preload("res://assets/ground/plate_n.png"))
		m.set_shader_parameter("rust_map", preload("res://assets/ground/rust_n.png"))
		m.set_shader_parameter("grain", {"ravager": 1.0, "bulwark": 1.5, "gear": 9.0}.get(id, 2.2))
		for key in PAINT[id]:
			m.set_shader_parameter(key, PAINT[id][key])
		_material[id] = m
	return _material[id]


static func vec(a: Array) -> Vector3:
	return Vector3(a[0], a[1], a[2])


func build(id: String) -> void:
	kind = id
	var lib := source(id)
	data = lib.info
	for n: String in data.parts:
		var node := Node3D.new()
		node.name = n
		parts[n] = node
		joints[n] = vec(data.parts[n].joint)
	for n: String in data.parts:
		var above: String = data.parts[n].parent
		(parts[above] if above != "" else self).add_child(parts[n])
		parts[n].position = vec(data.parts[n].at)
		for far in 2:
			var m := MeshInstance3D.new()
			m.mesh = lib.shapes[n + ("_far" if far else "")]
			m.material_override = hull(id)
			var split: float = 16.0 * data.scale + 10.0
			m.visibility_range_begin = split if far else 0.0
			m.visibility_range_end = 0.0 if far else split
			parts[n].add_child(m)
			meshes.append(m)
	for i in 5:
		_whip.append(Vector2.ZERO)
	for leg: String in data.legs:
		_feet[leg] = {"at": Vector3.INF, "from": Vector3.ZERO, "down": true}


func paint(parameter: StringName, value: float) -> void:
	for m in meshes:
		if is_instance_valid(m):
			m.set_instance_shader_parameter(parameter, value)


func glow(part: String, parameter: StringName, value: float) -> void:
	if parts.has(part):
		for m in parts[part].get_children():
			if m is MeshInstance3D:
				m.set_instance_shader_parameter(parameter, value)


func shed(part: String) -> Node3D:
	var node: Node3D = parts.get(part)
	parts.erase(part)
	return node


func stride() -> float:
	return data.height * lerpf(0.62, 1.55, clampf(speed / (data.height * 2.6), 0.0, 1.0))


func _home(leg: String) -> Vector3:
	var f := vec(data.legs[leg].foot)
	return ground.call(global_transform * Vector3(f.x, 0, f.z))


func advance(delta: float) -> void:
	_time += delta
	if _last == Vector3.INF or _last.distance_to(global_position) > 6.0:
		_last = global_position
		_last_yaw = global_rotation.y
		for leg in _feet:
			_feet[leg].at = _home(leg)
	var travel := (global_position - _last) * Vector3(1, 0, 1)
	var turned := wrapf(global_rotation.y - _last_yaw, -PI, PI)
	_last = global_position
	_last_yaw = global_rotation.y
	speed = lerpf(speed, travel.length() / delta, 1.0 - exp(-9.0 * delta))
	var way := signf(travel.dot(-global_basis.z)) if travel.length() > 0.001 else 1.0
	var moving := clampf(speed / (data.height * 0.35), 0.0, 1.0)
	var gallop := smoothstep(data.height * 1.5, data.height * 2.6, speed)
	var pace := maxf(travel.length() + absf(turned) * data.length * 0.42, 0.0)
	_phase = fposmod(_phase + pace / stride(), 1.0)
	var duty := lerpf(0.62, 0.36, gallop)
	# Walk: legs land one after another. Gallop: hind pair, then front pair.
	var beat := {"BL": lerpf(0.0, 0.0, gallop), "FL": lerpf(0.25, 0.45, gallop), "BR": lerpf(0.5, 0.10, gallop), "FR": lerpf(0.75, 0.55, gallop)}
	var busy: bool = pace / delta > data.height * 0.10
	var lifts := {}
	for leg: String in _feet:
		var f: Dictionary = _feet[leg]
		var p := fposmod(_phase + beat[leg], 1.0)
		var home := _home(leg)
		lifts[leg] = 0.0
		if not busy or fallen > 0.0:
			var gap: float = f.at.distance_to(home)
			if gap > data.height * 0.12 or f.has("creep"): # settle with a small step
				if not f.has("creep"):
					f["creep"] = 0.0
					f.from = f.at
				f.creep = minf(f.creep + delta * 3.2, 1.0)
				f.at = f.from.lerp(home, smoothstep(0.0, 1.0, f.creep))
				lifts[leg] = sin(f.creep * PI) * data.height * 0.07
				if f.creep >= 1.0:
					f.erase("creep")
					stepped.emit(f.at, 0.4)
			f.down = true
			continue
		f.erase("creep")
		if p < duty:
			if not f.down:
				f.at = ground.call(f.at)
				stepped.emit(f.at, lerpf(0.6, 1.0, gallop))
			f.down = true
			if f.at.distance_to(home) > data.height * 1.1:
				f.at = home
		else:
			if f.down:
				f.from = f.at
			f.down = false
			var u := (p - duty) / (1.0 - duty)
			var cycle: float = stride() / maxf(speed, 0.3)
			var land := home + travel / delta * ((1.0 - u) * (1.0 - duty) + duty * 0.46) * cycle
			f.at = f.from.lerp(land, smoothstep(0.0, 1.0, u))
			lifts[leg] = sin(PI * pow(u, 0.8)) * data.height * lerpf(0.13, 0.26, gallop)
	_pose(delta, moving, gallop, way, turned / delta, lifts)


func _pose(delta: float, moving: float, gallop: float, _way: float, turn: float, lifts: Dictionary) -> void:
	var h: float = data.height
	var breath := sin(_time * 1.5) * (1.0 - moving)
	var bob := sin(TAU * (_phase * 2.0)) * 0.016 * moving * (1.0 - gallop) + sin(TAU * _phase) * 0.055 * gallop
	var pitch := cos(TAU * _phase) * 0.09 * gallop - rear * 0.62 + jolt * 0.10
	# Settle the trunk on the ground under the feet.
	var front: Vector3 = (_feet.FL.at + _feet.FR.at) * 0.5
	var back: Vector3 = (_feet.BL.at + _feet.BR.at) * 0.5
	var slope := atan2(front.y - back.y, maxf(Vector2(front.x - back.x, front.z - back.z).length(), 0.5))
	var side: float = atan2((_feet.FR.at.y + _feet.BR.at.y - _feet.FL.at.y - _feet.BL.at.y) * 0.5, 2.0 * absf(float(data.legs.FR.foot[0])))
	_heave = lerpf(_heave, (front.y + back.y) * 0.5 - global_position.y, 1.0 - exp(-10.0 * delta))
	lean = lerpf(lean, clampf(turn * 0.10, -0.20, 0.20) * (0.4 + gallop), 1.0 - exp(-5.0 * delta))
	jolt = lerpf(jolt, 0.0, 1.0 - exp(-7.0 * delta))
	var chest: Node3D = parts.chest
	var down := smoothstep(0.0, 1.0, fallen)
	var base := joints.chest as Vector3
	var low: float = h * (0.17 * crouch + 0.05 * limp + 0.56 * down)
	chest.position = Vector3(sin(TAU * _phase) * 0.02 * h * moving, base.y + _heave - low + bob * h + breath * 0.006 * h + rear * h * 0.30, base.z + rear * h * 0.34 + sin(_time * 31.0) * jolt * 0.02 * h)
	chest.rotation = Vector3(slope - pitch * -1.0 * -1.0 + (-0.10 * crouch), 0, side * 0.6 + lean + 0.95 * down * signf(limp + 0.01))
	chest.rotation.x = slope - pitch - 0.08 * crouch
	(parts.rump as Node3D).rotation = Vector3(-cos(TAU * _phase + 0.6) * 0.14 * gallop + 0.05 * crouch + 0.10 * rear, sin(TAU * _phase) * 0.05 * moving - clampf(turn * 0.10, -0.25, 0.25), 0)
	_gaze = _gaze.lerp(gaze * (1.0 - down), 1.0 - exp(-7.0 * delta))
	var nod := sin(TAU * _phase * (2.0 - gallop) + 0.8) * 0.045 * moving
	for i in 2:
		(parts["neck%d" % (i + 1)] as Node3D).rotation = Vector3(_gaze.y * 0.30 - chest.rotation.x * 0.42 + 0.22 * rear - 0.12 * crouch - 0.25 * down, _gaze.x * 0.33, sin(_time * 0.9 + i) * 0.02)
	(parts.head as Node3D).rotation = Vector3(_gaze.y * 0.40 + nod - 0.15 * rear - 0.22 * jaw + 0.05 * breath - jolt * 0.25, _gaze.x * 0.34, -_gaze.x * 0.10)
	(parts.jaw as Node3D).rotation.x = -0.62 * jaw - 0.02 - 0.02 * breath - 0.35 * down
	for i in 5: # each segment chases the one before it
		var want := Vector2(sin(_time * 1.3 - i * 0.7) * 0.07 * (1.0 - down) + tail_swing * (0.42 + 0.05 * i) - clampf(turn * 0.12, -0.3, 0.3), 0.02 + 0.03 * sin(TAU * _phase * 2.0 - i * 0.8) * moving - 0.05 * down + absf(tail_swing) * 0.03)
		_whip[i] = _whip[i].lerp(want, 1.0 - exp(-(14.0 - i * 2.2) * delta))
		(parts["tail%d" % (i + 1)] as Node3D).rotation = Vector3(-_whip[i].y, _whip[i].x, 0)
	var to_model := global_transform.affine_inverse()
	for leg: String in data.legs:
		_leg(leg, to_model, lifts[leg], down)


func _leg(leg: String, to_model: Transform3D, lift: float, down: float) -> void:
	var info: Dictionary = data.legs[leg]
	var is_front := leg.begins_with("F")
	var trunk: Node3D = parts.chest if is_front else parts.rump
	var trunk_xf := (parts.chest as Node3D).transform if is_front else (parts.chest as Node3D).transform * trunk.transform
	var hip: Vector3 = trunk_xf * vec(data.parts["upper_" + leg].at)
	var rest_hip := vec(info.hip)
	var rest_knee := vec(info.knee)
	var rest_ankle := vec(info.ankle)
	var rest_foot := vec(info.foot)
	var h: float = data.height
	var foot: Vector3 = to_model * (_feet[leg].at as Vector3) + Vector3.UP * (info.ground + lift)
	var i := 0 if leg.ends_with("L") else 1
	if is_front:
		foot = foot.lerp(hip + Vector3(0, -h * 0.40, -h * 0.34), clampf(rear * 1.2, 0.0, 1.0))
		foot = foot.lerp(Vector3(rest_foot.x * 0.6, h * 0.42, rest_foot.z - h * 0.95), strike[i])
	foot = foot.lerp(hip + Vector3(signf(rest_foot.x) * h * 0.34, -h * 0.18, (-0.42 if is_front else 0.42) * h), down)
	var curl := clampf(lift / h * 3.0, 0.0, 1.0)
	var hock := (rest_ankle - rest_foot).rotated(Vector3.RIGHT, (-0.9 if is_front else 0.75) * curl)
	var ankle: Vector3 = foot + hock
	var a := rest_hip.distance_to(rest_knee)
	var b := rest_knee.distance_to(rest_ankle)
	var to: Vector3 = ankle - hip
	var d: float = clampf(to.length(), absf(a - b) + 0.03, (a + b) * 0.998)
	var dir: Vector3 = to.normalized()
	ankle = hip + dir * d
	var pole := Vector3(0, 0, 1.0 if is_front else -1.0)
	pole = (pole - dir * pole.dot(dir)).normalized()
	var x: float = (a * a - b * b + d * d) / (2.0 * d)
	var knee: Vector3 = hip + dir * x + pole * sqrt(maxf(a * a - x * x, 0.0))
	_aim("upper_" + leg, trunk_xf, hip, rest_knee - rest_hip, knee - hip)
	_aim("lower_" + leg, trunk_xf * (parts["upper_" + leg] as Node3D).transform, knee, rest_ankle - rest_knee, ankle - knee)
	var shin := trunk_xf * (parts["upper_" + leg] as Node3D).transform * (parts["lower_" + leg] as Node3D).transform
	_aim("hock_" + leg, shin, ankle, rest_foot - rest_ankle, -hock)
	var hock_xf := shin * (parts["hock_" + leg] as Node3D).transform
	var f: Node3D = parts["foot_" + leg]
	f.transform = Transform3D(hock_xf.basis.inverse() * Basis(Vector3.RIGHT, -0.8 * curl), hock_xf.affine_inverse() * (ankle - hock))


func _aim(part: String, above: Transform3D, at: Vector3, rest_dir: Vector3, dir: Vector3) -> void:
	var turn := Basis(Quaternion(rest_dir.normalized(), dir.normalized()))
	(parts[part] as Node3D).transform = above.affine_inverse() * Transform3D(turn, at)


func point(part: String) -> Vector3:
	return (parts[part] as Node3D).global_position if parts.has(part) else global_position
