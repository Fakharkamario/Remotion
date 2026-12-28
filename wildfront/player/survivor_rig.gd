class_name SurvivorRig
extends Node3D
## Animates the skinned survivor from the motor state. Feet are planted in the
## world: once a boot touches down, that point does not move until it lifts, so
## walking cannot skate at any speed. Knees are solved with a forward pole and
## cannot invert. Head, pack and coat trail the body in that order.

signal stepped(at: Vector3, speed: float)

const OUTFIT := {
	"jacket": ["canvas", Color(0.235, 0.265, 0.225), 0.05], "coat": ["canvas", Color(0.215, 0.240, 0.205), 0.05],
	"trousers": ["twill", Color(0.225, 0.200, 0.165), 0.0], "leather": ["leather", Color(0.235, 0.145, 0.090), 0.15],
	"strap": ["leather", Color(0.300, 0.190, 0.110), 0.12], "rubber": ["leather", Color(0.060, 0.058, 0.055), 0.0],
	"pack": ["canvas", Color(0.330, 0.270, 0.180), 0.0], "scarf": ["wool", Color(0.400, 0.170, 0.095), 0.0],
}
const MEANS := {"canvas": 0.14, "twill": 0.018, "leather": 0.10, "wool": 0.15} # linear averages
const SLOTS := ["skin", "eye", "trousers", "jacket", "leather", "rubber", "strap", "scarf", "coat", "pack"] # make_human.py order
const COAT := ["coatL", "coatB", "coatR"]
const SIDES := ["L", "R"]

var player: Player
var style := {} # outfit part -> tint, for other factions
var phase := 0.0 # one full cycle = two steps
var skeleton: Skeleton3D
var stance := [true, true] # which boots carry weight, for tests and footsteps

var _id := {}
var _rest := {} # name -> Transform3D in skeleton space
var _now := {} # name -> Transform3D being built
var _turn := {} # name -> Basis from bind pose to the current pose
var _ball := [Vector3.ZERO, Vector3.ZERO] # planted or swinging ball of the foot, world space
var _lift := [Vector3.ZERO, Vector3.ZERO]
var _foot_yaw := [0.0, 0.0]
var _step := [1.0, 1.0] # idle re-step progress
var _step_to := [Vector3.ZERO, Vector3.ZERO]
var _speed := 0.0
var _crouch := 0.0
var _air := 0.0
var _swim := 0.0
var _aim := 0.0
var _land := 0.0
var _lean := Vector2.ZERO
var _head_bob := 0.0
var _head_turn := Quaternion.IDENTITY
var _cloth: Array = [] # [point, previous] per coat link, world space
var _carry := Vector3.ZERO
var _last := Vector3.INF
var _time := 0.0
var _leg := 0.0
var gear: HunterGear
var _recoil := 0.0
var _draw := 0.0
var _slide := 0.0
var _glide := 0.0
var _plunge := 0.0
var _knock := 0.0
var _melee := 0.0
var _dead := 0.0
var _fall := -1.0 # -1 backwards, +1 forwards
var _flinch := 0.0
var _slope := 0.0
static var _shimmer: Array[ShaderMaterial] = []
var _bare := {} # mesh -> its own material, while cloaked


func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	top_level = player != null
	var body: Node3D = preload("res://assets/characters/survivor.glb").instantiate()
	body.rotation.y = PI # authored facing +Z
	add_child(body)
	skeleton = body.find_children("*", "Skeleton3D", true, false)[0]
	for mesh: MeshInstance3D in body.find_children("*", "MeshInstance3D", true, false):
		var far := String(mesh.name).contains("Far")
		mesh.visibility_range_begin = 26.0 if far else 0.0
		mesh.visibility_range_end = 0.0 if far else 26.0
		for i in mesh.mesh.get_surface_count():
			mesh.set_surface_override_material(i, _material(SLOTS[i], style))
	for i in skeleton.get_bone_count():
		var n := skeleton.get_bone_name(i).replace("_", ".")
		_id[n] = i
		_rest[n] = skeleton.get_bone_global_rest(i)
	if player:
		player.arms.loosed.connect(func(_k: String, _p: float) -> void: _recoil = 1.0)
		gear = HunterGear.new()
		skeleton.add_child(gear)
		gear.build(self)
		player.vitals.hurt.connect(_on_hurt)
	_leg = _bone_length("thigh.L", "shin.L") + _bone_length("shin.L", "foot.L")
	_reset()


## Swaps every surface for a shimmer, and back. The wing stays bright: gliding
## gives a hunter away.
func veil(on: bool) -> void:
	if on == not _bare.is_empty():
		return
	if not on:
		for m in _bare:
			if is_instance_valid(m):
				m.material_override = _bare[m]
				m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		_bare.clear()
		return
	if _shimmer.is_empty(): # shared and kept, so it outlives any body that wears it
		for seen: float in [0.06, 0.9]: # to others, to oneself
			var m := ShaderMaterial.new()
			m.shader = preload("res://world/shaders/cloak.gdshader")
			m.set_shader_parameter("seen", seen)
			_shimmer.append(m)
	var shimmer := _shimmer[int(player.controlled)]
	for m: MeshInstance3D in find_children("*", "MeshInstance3D", true, false):
		var own := m.material_override
		if own is StandardMaterial3D or (own is ShaderMaterial and own.shader.resource_path.ends_with("wing.gdshader")):
			continue
		_bare[m] = own
		m.material_override = shimmer
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


static func _material(id: String, tints := {}) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	if id in ["skin", "eye"]:
		m.shader = preload("res://world/shaders/skin.gdshader")
		m.set_shader_parameter("eye", id == "eye")
		return m
	var spec: Array = OUTFIT[id]
	m.shader = preload("res://world/shaders/person.gdshader")
	m.set_shader_parameter("color_map", load("res://assets/ground/%s_c.jpg" % spec[0]))
	m.set_shader_parameter("detail_map", load("res://assets/ground/%s_n.png" % spec[0]))
	m.set_shader_parameter("tint", tints.get(id, spec[1]))
	m.set_shader_parameter("mean", MEANS[spec[0]])
	m.set_shader_parameter("gloss", spec[2])
	return m


func _bone_length(a: String, b: String) -> float:
	return _rest[a].origin.distance_to(_rest[b].origin)


func _reset() -> void:
	for i in 2:
		_ball[i] = _home(i)
		_lift[i] = _ball[i]
		_step[i] = 1.0
		_foot_yaw[i] = global_rotation.y
	_cloth.clear()


## Ground point below where the ball of this foot belongs when standing.
func _home(i: int) -> Vector3:
	var r: Vector3 = _rest["toe." + SIDES[i]].origin
	return _ground(global_transform * Vector3(-r.x * 0.82, 0, -r.z + (0.05 if i == 0 else -0.05)))


func _ground(p: Vector3) -> Vector3:
	if player == null or not player.is_inside_tree():
		return Vector3(p.x, global_position.y, p.z)
	var from := Vector3(p.x, global_position.y + 0.7, p.z)
	var hit := player.get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(from, from + Vector3.DOWN * 1.3, 1))
	return hit.position if not hit.is_empty() else Vector3(p.x, global_position.y, p.z)


func _process(delta: float) -> void:
	if player:
		veil(player.cloak > 0.0)
	if player:
		var k := 1.0 - exp(-10.0 * delta)
		global_transform = Transform3D(Basis(Vector3.UP, player.facing), player.get_global_transform_interpolated().origin)
		_crouch = lerpf(_crouch, float(player.crouching), k)
		_air = lerpf(_air, float(player.state in [Player.State.AIR, Player.State.PLUNGE, Player.State.KNOCK, Player.State.GLIDE]), k)
		_swim = lerpf(_swim, float(player.state == Player.State.SWIM), 1.0 - exp(-5.0 * delta))
		var S := Player.State
		var up := (player.aiming or player.arms.raised > 0.0 or player.arms.drawing) and player.arms.action == ""
		_aim = lerpf(_aim, float(up), 1.0 - exp(-14.0 * delta))
		_draw = player.arms.draw if player.arms.drawing else lerpf(_draw, 0.0, 1.0 - exp(-40.0 * delta))
		_slide = lerpf(_slide, float(player.state == S.SLIDE), 1.0 - exp(-13.0 * delta))
		_glide = lerpf(_glide, float(player.state == S.GLIDE), 1.0 - exp(-8.0 * delta))
		_plunge = lerpf(_plunge, float(player.state == S.PLUNGE), 1.0 - exp(-13.0 * delta))
		_knock = lerpf(_knock, float(player.state == S.KNOCK), 1.0 - exp(-12.0 * delta))
		_melee = lerpf(_melee, float(player.arms.action == "swing" or player.state == S.PLUNGE), 1.0 - exp(-24.0 * delta))
		_dead = move_toward(_dead, float(not player.vitals.alive), delta / 0.62) if not player.vitals.alive else 0.0
		_land = maxf(_land, clampf(player.landing_speed / 12.0, 0.0, 1.0))
	advance(delta)


## Moves the animation on by however far the body really travelled.
func advance(delta: float) -> void:
	if skeleton == null or delta <= 0.0:
		return
	_time += delta
	if _last == Vector3.INF or _last.distance_to(global_position) > 3.0:
		_last = global_position
		_reset()
	var travel := global_position - _last
	_last = global_position
	travel.y = 0.0
	var velocity := travel / delta
	var was := _speed
	_speed = lerpf(_speed, velocity.length(), 1.0 - exp(-14.0 * delta))
	_land = lerpf(_land, 0.0, 1.0 - exp(-7.0 * delta))
	_recoil = lerpf(_recoil, 0.0, 1.0 - exp(-16.0 * delta))
	_flinch = lerpf(_flinch, 0.0, 1.0 - exp(-9.0 * delta))
	var local := global_basis.inverse() * velocity
	_lean = _lean.lerp(Vector2(clampf(local.x * 0.02, -0.12, 0.12), clampf((_speed - was) / delta * 0.012, -0.16, 0.16)), 1.0 - exp(-6.0 * delta))
	phase = fposmod(phase + travel.length() / stride(_speed), 1.0)
	_feet(delta, travel / delta)
	_carry = _carry.lerp(travel / delta * 0.80, 1.0 - exp(-8.0 * delta))
	_build(delta)


static func stride(speed: float) -> float:
	return maxf(0.62 + 0.483 * speed, 0.8)


## Share of the cycle each boot spends on the ground.
static func duty(speed: float) -> float:
	return clampf(remap(speed, 1.5, 3.6, 0.62, 0.36), 0.36, 0.66) if speed < 3.6 else maxf(remap(speed, 3.6, 6.8, 0.36, 0.24), 0.22)


func _feet(delta: float, velocity: Vector3) -> void:
	var moving := _speed > 0.35
	var d := duty(_speed)
	var cycle := stride(_speed) / maxf(_speed, 0.35)
	for i in 2:
		var p := fposmod(phase + 0.5 * i, 1.0)
		if not moving:
			_idle_step(i, delta)
			continue
		_step[i] = 1.0
		var down := p < d
		if down and not stance[i]: # touchdown: this point now stays put
			_ball[i] = _ground(_ball[i])
			_foot_yaw[i] = global_rotation.y
			stepped.emit(_ball[i], _speed)
		elif not down:
			if stance[i]:
				_lift[i] = _ball[i]
			var u := (p - d) / (1.0 - d)
			var land := _home(i) + velocity * ((1.0 - u) * (1.0 - d) + d * 0.44) * cycle # lands a little nearer than it leaves
			_ball[i] = _lift[i].lerp(land, smoothstep(0.0, 1.0, u))
			_foot_yaw[i] = lerp_angle(_foot_yaw[i], global_rotation.y, u)
		elif _ball[i].distance_to(global_position) > 1.15: # turned too hard: let go
			_ball[i] = _home(i)
		stance[i] = down


func _idle_step(i: int, delta: float) -> void:
	stance[i] = _step[i] >= 1.0
	if _step[i] < 1.0:
		_step[i] = minf(_step[i] + delta / 0.26, 1.0)
		_ball[i] = _lift[i].lerp(_step_to[i], smoothstep(0.0, 1.0, _step[i]))
		_foot_yaw[i] = lerp_angle(_foot_yaw[i], global_rotation.y, _step[i])
	elif _step[1 - i] >= 1.0:
		var want := _home(i)
		if want.distance_to(_ball[i]) > 0.13 or absf(wrapf(_foot_yaw[i] - global_rotation.y, -PI, PI)) > 0.6:
			_step[i] = 0.0
			_lift[i] = _ball[i]
			_step_to[i] = want


func _build(delta: float) -> void:
	var t := _time
	var to_model := skeleton.global_transform.affine_inverse()
	var ground_state := (1.0 - _air) * (1.0 - _swim) * (1.0 - _slide)
	var gait := clampf(_speed / 1.6, 0.0, 1.0) * ground_state
	var run := clampf((_speed - 2.2) / 2.6, 0.0, 1.0) * gait
	var sprint := clampf((_speed - 4.4) / 2.2, 0.0, 1.0) * gait
	var d := duty(_speed)
	var beat := TAU * 2.0 * (phase - d * 0.5) # 0 at each mid-stance
	var side := sin(TAU * (phase - d * 0.5) + PI * 0.5) # +1 while the left boot carries
	var breath := sin(t * 1.7)
	# Walking vaults over the straight leg; running sinks into it.
	var bob := cos(beat) * lerpf(0.020, -0.042, run) * gait
	var hips_at: Vector3 = _rest.hips.origin
	hips_at += Vector3(side * 0.022 * gait * (1.0 - run * 0.5), bob - 0.022 - 0.035 * run - _crouch * 0.33 - _land * 0.24 + breath * 0.003 * (1.0 - gait), 0.0)
	var swing := sin(TAU * (phase + 0.25 - d * 0.5) + PI * 0.5) # +1: left leg behind
	var hips := Basis.from_euler(Vector3(0.05 * gait + 0.10 * run + 0.08 * sprint + 0.30 * _crouch + _lean.y, swing * lerpf(0.07, 0.15, run) * gait, side * 0.040 * gait - _lean.x))
	var roll := 0.0
	var state_t := player.state_time() if player else 0.0
	var tuck := 0.0
	var vault := 0.0
	if player and player.state == Player.State.DODGE:
		var r := clampf(state_t / Player.DODGE_TIME, 0.0, 1.0)
		roll = TAU * smoothstep(0.02, 0.95, r)
		tuck = sin(r * PI)
		hips_at.y = lerpf(hips_at.y, 0.46, tuck)
	elif player and player.state == Player.State.VAULT:
		vault = sin(clampf(state_t / 0.5, 0.0, 1.0) * PI)
	var drop := _dead * _dead # topples slowly, then all at once
	var topple := 0.0
	if drop > 0.0:
		var axis := global_basis.z * -_fall
		_slope = atan2(_ground(global_position + axis * 0.8).y - _ground(global_position - axis * 0.4).y, 1.2)
		topple = (1.50 - _slope) * drop * _fall
		hips_at.y = lerpf(hips_at.y, 0.15, drop)
		hips_at.z += 0.35 * _fall * drop
	var tilt := -0.85 * _slide + 0.72 * _glide * (1.0 - 0.75 * _aim) + 0.30 * _plunge - 1.05 * _knock
	hips_at.y = lerpf(hips_at.y, 0.40, _slide)
	hips = Basis(Vector3.BACK, player.bank * _glide if player else 0.0) * Basis(Vector3.RIGHT, roll + topple + tilt + 1.05 * _swim + 0.35 * vault) * hips
	hips_at.y += _swim * 0.10

	# Never stretch a planted leg: the pelvis gives way instead.
	var ankles := []
	var pitches := []
	for i in 2:
		var pose := _foot_pose(i, d, gait, run, sprint)
		pitches.append(pose[1])
		ankles.append(to_model * (pose[0] as Vector3) + _yawed(i, pose[1]) * (_rest["foot." + SIDES[i]].origin - _rest["toe." + SIDES[i]].origin))
	if ground_state > 0.5 and tuck == 0.0 and vault == 0.0 and drop == 0.0 and _slide < 0.1:
		for i in 2:
			var socket: Vector3 = hips * (_rest["thigh." + SIDES[i]].origin - _rest.hips.origin)
			var flat := Vector2(ankles[i].x - hips_at.x - socket.x, ankles[i].z - hips_at.z - socket.z).length()
			var limit := _leg * 0.992
			if flat < limit and stance[i]:
				hips_at.y = minf(hips_at.y, ankles[i].y + sqrt(limit * limit - flat * flat) - socket.y)
	_place("hips", hips, hips_at)

	var pitch := 0.0
	var look := 0.0
	if player:
		pitch = InputHub.pitch if player.controlled else player.command.pitch
		look = clampf(wrapf(player.command.yaw - player.facing, -PI, PI), -1.0, 1.0)
	var upright := Basis.from_euler(Vector3(0.03 * gait + 0.10 * run + 0.10 * sprint + 0.22 * _crouch + _land * 0.25 + _lean.y * 0.7, -swing * 0.05 * gait, -side * 0.015 * gait))
	var spine := Basis(Vector3.BACK, player.bank * 0.8 * _glide if player else 0.0) * Basis(Vector3.RIGHT, roll + topple - 0.38 * _slide * (1.0 - _aim) + 0.50 * _glide * (1.0 - 0.8 * _aim) + 0.45 * _plunge - 0.80 * _knock - 0.16 * _flinch * (1.0 - drop) + 0.75 * _swim + 0.5 * tuck + 0.4 * vault) * upright
	_follow("spine", "hips", spine)
	var chest := spine * Basis.from_euler(Vector3(0.03 + 0.05 * run + breath * 0.012 + 0.45 * tuck - clampf(pitch, -0.7, 0.7) * 0.6 * _aim, -swing * lerpf(0.08, 0.22, run) * gait - 0.95 * _aim + _swing_turn(), 0))
	_follow("chest", "spine", chest)
	# The head holds its gaze and arrives a moment after the chest.
	var gaze := Basis.from_euler(Vector3(0.05 * run - clampf(pitch, -0.7, 0.7) * 0.65 + 0.35 * tuck + 0.15 * _swim, look * 0.75 * (1.0 - _aim) + _twist() * _aim, 0))
	var goal := (Basis(Vector3.RIGHT, roll + topple) * gaze).get_rotation_quaternion()
	_head_turn = _head_turn.slerp(goal, 1.0 - exp(-(11.0 if tuck == 0.0 else 60.0) * delta)).normalized()
	_head_bob = lerpf(_head_bob, bob, 1.0 - exp(-13.0 * delta))
	var head := Basis(_head_turn) * Basis(Vector3.RIGHT, (bob - _head_bob) * 1.6)
	_follow("neck", "chest", Basis(chest.get_rotation_quaternion().slerp(head.get_rotation_quaternion(), 0.5)))
	_follow("head", "neck", head)

	if gear:
		gear.pose(self, chest, pitch, run, drop)
	for i in 2:
		_pose_leg(i, ankles[i], pitches[i], hips, tuck, vault)
		_pose_arm(i, chest, swing * (1.0 if i == 0 else -1.0), gait, run, sprint, breath, tuck, vault, pitch)
	_pose_coat(delta, hips)
	for bone in _now:
		skeleton.set_bone_global_pose(_id[bone], _now[bone])


## World position of the ball of the foot, and the foot's pitch (heel up +).
func _foot_pose(i: int, d: float, gait: float, run: float, sprint: float) -> Array:
	var rest_y: float = _rest["toe." + SIDES[i]].origin.y
	var at: Vector3 = _ball[i] + Vector3.UP * rest_y
	var strike := lerpf(0.26, 0.06, run)
	var push := lerpf(0.62, 0.85, run)
	if gait < 0.05 or _speed <= 0.35:
		return [at + Vector3.UP * sin(_step[i] * PI) * 0.07 * float(_step[i] < 1.0), sin(_step[i] * PI) * 0.3 * float(_step[i] < 1.0)]
	var p := fposmod(phase + 0.5 * i, 1.0)
	if p < d:
		var u := p / d
		var toes_up := strike * (1.0 - smoothstep(0.0, 0.22, u))
		return [at + Vector3.UP * sin(toes_up) * 0.17, -toes_up + push * smoothstep(0.50, 1.0, u)]
	var u := (p - d) / (1.0 - d)
	var height := lerpf(lerpf(0.06, 0.20, run), 0.36, sprint) * sin(PI * pow(u, 0.75))
	var toe_down := lerpf(push, lerpf(0.75, 1.25, run), smoothstep(0.0, 0.3, u))
	var angle := lerpf(toe_down, -strike, smoothstep(0.25, 0.92, u))
	return [at + Vector3.UP * (height + sin(strike) * 0.17 * smoothstep(0.7, 1.0, u)), angle]


func _yawed(i: int, pitch: float) -> Basis:
	return Basis(Vector3.UP, _foot_yaw[i] - global_rotation.y + (0.12 if i == 0 else -0.12)) * Basis(Vector3.RIGHT, pitch)


func _pose_leg(i: int, ankle: Vector3, pitch: float, hips: Basis, tuck: float, vault: float) -> void:
	var s: String = SIDES[i]
	var hip: Vector3 = _now.hips.origin + hips * (_rest["thigh." + s].origin - _rest.hips.origin)
	var foot := _yawed(i, pitch)
	var down: float = -_leg
	var free := maxf(maxf(maxf(_air, _swim), _slide), smoothstep(0.0, 0.7, _dead))
	if free > 0.01:
		var kick := sin(_time * 7.0 + i * PI)
		var loose: Vector3 = Vector3(0, -0.70, 0.22 if i == 0 else -0.16).lerp(Vector3(0, down * 0.94 + absf(kick) * 0.03, kick * 0.16), _swim)
		# Slide: lead leg out, the other folded under. Glide: legs trail together.
		loose = loose.lerp(Vector3(0.0, -0.56, 0.62) if i == 0 else Vector3(-0.10, -0.52, -0.10), _slide)
		loose = loose.lerp(Vector3(0.05 if i == 0 else -0.05, down * (0.97 if i == 0 else 0.90), -0.12 - 0.16 * i + 0.04 * sin(_time * 2.2 + i)), _glide)
		loose = loose.lerp(Vector3(0.06 if i == 0 else -0.06, -0.48, 0.10 - 0.55 * i), _plunge)
		loose = loose.lerp(Vector3(0.16 if i == 0 else -0.16, -0.66, 0.34 - 0.2 * i), _knock)
		loose = loose.lerp(Vector3(0.10 if i == 0 else -0.16, down * (0.96 if i == 0 else 0.88), 0.03 + 0.10 * i), _dead)
		ankle = ankle.lerp(hip + hips * loose, free)
		foot = Basis(foot.get_rotation_quaternion().slerp((hips * Basis(Vector3.RIGHT, 0.45 + 0.6 * _swim + 0.6 * _glide - 0.5 * _slide)).get_rotation_quaternion(), free))
	if tuck > 0.0 or vault > 0.0:
		var k := maxf(tuck, vault)
		var curled := Vector3(0, -0.36, 0.20) if tuck > 0.0 else Vector3(0, -0.42 - 0.2 * i, 0.30 - 0.45 * i)
		ankle = ankle.lerp(hip + hips * curled, smoothstep(0.0, 0.35, k))
		foot = Basis(foot.get_rotation_quaternion().slerp((hips * Basis(Vector3.RIGHT, 0.5)).get_rotation_quaternion(), k))
	var out := 0.14 if i == 0 else -0.14
	var toes := foot * Vector3.BACK
	var pole := (hips * Vector3(out, 0.0, 1.0) + Vector3(toes.x, 0, maxf(toes.z, 0.0)) * 0.5).normalized()
	_solve("thigh." + s, "shin." + s, "foot." + s, hip, ankle, pole)
	_place("foot." + s, foot, _now["foot." + s].origin)
	# Toes stay flat while the heel peels off.
	var bend := clampf(pitch, 0.0, 0.75) * float(stance[i]) * (1.0 - free)
	_follow("toe." + s, "foot." + s, foot * Basis(Vector3.RIGHT, -bend))


func _pose_arm(i: int, chest: Basis, swing: float, gait: float, run: float, sprint: float, breath: float, tuck: float, vault: float, pitch: float) -> void:
	var s: String = SIDES[i]
	var out := 1.0 if i == 0 else -1.0
	_follow("clavicle." + s, "chest", chest * Basis.from_euler(Vector3(0, swing * 0.10 * gait, out * (0.02 + breath * 0.008))))
	var shoulder: Vector3 = _now["clavicle." + s].origin + _now["clavicle." + s].basis * (_rest["clavicle." + s].basis.inverse() * (_rest["upperarm." + s].origin - _rest["clavicle." + s].origin))
	# Arms oppose the legs; the elbow closes as the pace rises.
	var angle := swing * lerpf(0.36, 0.72, run) * gait + swing * 0.15 * sprint - 0.02 - 0.12 * run
	var flex := lerpf(0.28, 1.45, run) + 0.10 * swing * gait + 0.35 * _crouch
	var upper := chest * Basis(Vector3.BACK, out * lerpf(0.20, 0.26, run)) * (Basis(Vector3.RIGHT, -angle) * Vector3.DOWN)
	var lower := chest * Basis(Vector3.BACK, out * 0.10) * Basis(Vector3.UP, -out * lerpf(0.15, 0.42, run)) * (Basis(Vector3.RIGHT, -angle - flex) * Vector3.DOWN)
	var a := _bone_length("upperarm." + s, "forearm." + s)
	var b := _bone_length("forearm." + s, "hand." + s)
	var hand := shoulder + upper * a + lower * b
	var pole := -(chest * Vector3(-out * 0.35, 0.25, 1.0))
	var hold := Vector3.INF
	var weight := 0.0
	if gear:
		var grip := gear.hand(self, i, chest, shoulder)
		if grip.w > 0.0:
			hold = Vector3(grip.x, grip.y, grip.z)
			weight = grip.w
			pole = pole.lerp(gear.elbow(i, out, _aim, chest), weight)
	if _slide > 0.01 and weight < 0.5 and i == 1: # a hand down for balance
		hold = shoulder + Vector3(-0.30, -0.42, -0.22)
		weight = _slide
	if _glide > 0.01 and _aim < 0.5: # hanging from the wing
		hold = shoulder + chest * Vector3(-out * 0.06, 0.50, 0.12)
		weight = maxf(weight * (1.0 - _glide), _glide)
	if _knock > 0.01:
		hold = shoulder + chest * Vector3(out * 0.34, 0.16, 0.30)
		weight = _knock
	if _dead > 0.0:
		hold = shoulder + chest * Vector3(out * 0.40, -0.30 + 0.25 * i, 0.04 * _fall)
		weight = _dead
	if _swim > 0.01:
		var c := _time * 3.4
		hold = shoulder + chest * Vector3(out * (0.22 + 0.24 * sin(c)), 0.22 + 0.1 * cos(c), 0.10 + 0.0 * c)
		weight = _swim
	if tuck > 0.0 or vault > 0.0:
		hold = shoulder + chest * (Vector3(-out * 0.10, -0.30, 0.25) if tuck > 0.0 else Vector3(0.0, -0.28, 0.32))
		weight = smoothstep(0.0, 0.4, maxf(tuck, vault))
	if weight > 0.0:
		hand = hand.lerp(hold, weight)
	_solve("upperarm." + s, "forearm." + s, "hand." + s, shoulder, hand, pole.normalized())
	var wrist: Basis = _turn["forearm." + s]
	_follow("hand." + s, "forearm." + s, wrist)
	# Relaxed fingers curl towards the palm.
	var across: Vector3 = (_rest["fingers." + s].origin - _rest["hand." + s].origin).normalized().cross(Vector3.DOWN).normalized()
	var curl := Basis(wrist * across, lerpf(0.75, 1.25, run))
	_follow("fingers." + s, "hand." + s, curl * wrist)
	_follow("thumb." + s, "hand." + s, wrist)


func _on_hurt(_amount: float, _part: String, from: Vector3, _by: Player) -> void:
	_flinch = 1.0
	if not player.vitals.alive and from != Vector3.INF:
		_fall = 1.0 if (from - player.global_position).dot(Basis(Vector3.UP, player.facing) * Vector3.FORWARD) < 0.0 else -1.0


## How far the aim is turned from the body.
func _twist() -> float:
	return clampf(wrapf(player.command.yaw - player.facing, -PI, PI), -1.2, 1.2) if player else 0.0


## Shoulders wind up and follow through with the spear.
func _swing_turn() -> float:
	if player == null or player.arms.action != "swing":
		return 0.0
	var t := player.arms.progress()
	var sweep := smoothstep(0.18, 0.62, t)
	match player.arms.step:
		0:
			return lerpf(-0.85, 0.75, sweep) * _melee
		1:
			return lerpf(0.75, -0.75, sweep) * _melee
	return lerpf(-0.55, 0.45, sweep) * _melee


## Coat tails: three hanging chains with their own momentum.
func _pose_coat(delta: float, hips: Basis) -> void:
	var to_world := skeleton.global_transform
	var fresh := _cloth.is_empty()
	var h := minf(delta, 0.05)
	for c in 3:
		var top: Vector3 = _now.hips.origin + hips * (_rest[COAT[c] + "1"].origin - _rest.hips.origin)
		var from := top
		for link in 2:
			var bone: String = COAT[c] + str(link + 1)
			var next: Vector3 = _rest[COAT[c] + "2"].origin if link == 0 else _rest[COAT[c] + "2"].origin * 2.0 - _rest[COAT[c] + "1"].origin
			var along: Vector3 = next - _rest[bone].origin
			var still := from + Basis(hips.get_rotation_quaternion().slerp(Quaternion.IDENTITY, 0.55)) * along
			var k := c * 2 + link
			if fresh:
				_cloth.append([to_world * still, Vector3.ZERO])
			var p: Vector3 = _cloth[k][0]
			var v: Vector3 = _cloth[k][1]
			v += ((to_world * still) - p) * (70.0 if link == 0 else 42.0) * h
			v += Vector3(sin(_time * 2.1 + c), 0, cos(_time * 1.6 + c * 2.0)) * 0.5 * h
			v = v.lerp(_carry, 1.0 - exp(-6.5 * h)) # mostly swept along with the body
			p += v * h
			var local := to_world.affine_inverse() * p
			for i in 2: # thighs and knees push the cloth out of their way
				var a: Vector3 = _now["thigh." + SIDES[i]].origin
				var b: Vector3 = _now["shin." + SIDES[i]].origin
				var near := Geometry3D.get_closest_point_to_segment(local, a, b)
				var gap := local - near
				if gap.length() < 0.155:
					local = near + gap.normalized() * 0.155
			if _dead > 0.2:
				local.y = maxf(local.y, 0.04 + 0.0 * _slope)
			local = from + (local - from).normalized() * along.length()
			var pushed := to_world * local
			_cloth[k][1] = v + (pushed - p) / h * 0.35
			_cloth[k][0] = pushed
			_place(bone, Basis(Quaternion(along.normalized(), (local - from).normalized())), from)
			from = local


## Two-bone solve. The joint always bends towards `pole`.
func _solve(upper: String, lower: String, end: String, root: Vector3, target: Vector3, pole: Vector3) -> void:
	var a := _bone_length(upper, lower)
	var b := _bone_length(lower, end)
	var to := target - root
	var dist := clampf(to.length(), absf(a - b) + 0.02, (a + b) * 0.9995)
	var dir := to.normalized()
	var bend := (pole - dir * pole.dot(dir)).normalized()
	var along := (a * a - b * b + dist * dist) / (2.0 * dist)
	var joint := root + dir * along + bend * sqrt(maxf(a * a - along * along, 0.0))
	var tip := root + dir * dist
	var hinge := dir.cross(bend).normalized()
	_place(upper, _align(upper, lower, joint - root, hinge, upper, lower, end), root)
	_place(lower, _align(lower, end, tip - joint, hinge, upper, lower, end), joint)
	_now[end] = Transform3D(Basis.IDENTITY, tip)


## Rotation taking a bone from its bind direction to `to`, keeping the hinge.
func _align(bone: String, child: String, to: Vector3, hinge: Vector3, upper: String, lower: String, end: String) -> Basis:
	var rest_dir: Vector3 = (_rest[child].origin - _rest[bone].origin).normalized()
	var span: Vector3 = (_rest[end].origin - _rest[upper].origin).normalized()
	# In the bind pose legs hinge about X; arms about the axis square to the limb.
	var rest_hinge := Vector3.RIGHT * -1.0 if upper.begins_with("thigh") else -span.cross(Vector3.FORWARD).normalized()
	var x0 := (rest_hinge - rest_dir * rest_hinge.dot(rest_dir)).normalized()
	var d := to.normalized()
	var x1 := (hinge - d * hinge.dot(d)).normalized()
	return Basis(x1, d, x1.cross(d)) * Basis(x0, rest_dir, x0.cross(rest_dir)).inverse()


func _place(bone: String, turn: Basis, at: Vector3) -> void:
	_turn[bone] = turn
	_now[bone] = Transform3D(turn * _rest[bone].basis, at)


func _follow(bone: String, parent: String, turn: Basis) -> void:
	_place(bone, turn, _now[parent].origin + _turn[parent] * (_rest[bone].origin - _rest[parent].origin))
