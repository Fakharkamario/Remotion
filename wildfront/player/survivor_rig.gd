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
var _lean := Vector2.ZERO # x sideways, y forward: on a spring, so weight carries over
var _lean_push := Vector2.ZERO
var _was := Vector3.ZERO # velocity a frame ago
var _dip := 0.0 # hips sinking after a landing, also on a spring
var _dip_push := 0.0
var _before := Player.State.GROUND
var _rise := 0.0 # +1 leaping up, 0 at the top, -1 coming down
var _weight := 0.0 # standing: which leg carries
var _weight_to := 1.0
var _shift_in := 3.0
var _glance := Vector2.ZERO
var _glance_to := Vector2.ZERO
var _alert := 0.0 # ready stance during and after a fight
var _alert_left := 0.0
var _flip := 0.0
var _ride := 0.0
var _emote := 0.0
var _tilt := [Quaternion.IDENTITY, Quaternion.IDENTITY] # boots lie along the slope
var _normal := [Vector3.UP, Vector3.UP]
var _dice := RandomNumberGenerator.new()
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
		player.arms.swung.connect(_on_swung)
	_dice.seed = get_instance_id()
	_leg = _bone_length("thigh.L", "shin.L") + _bone_length("shin.L", "foot.L")
	_reset()


func restyle(to: Dictionary) -> void:
	style = to
	for mesh: MeshInstance3D in find_children("*", "MeshInstance3D", true, false):
		if mesh.mesh and mesh.skin and mesh.mesh.get_surface_count() == SLOTS.size():
			for i in SLOTS.size():
				mesh.set_surface_override_material(i, _material(SLOTS[i], style))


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
	var ready := maxf(_alert * 0.75, _aim)
	var wide := lerpf(0.90, 1.55, ready)
	return _ground(global_transform * Vector3(-r.x * wide, 0, -r.z - (1.0 if i == 0 else -1.0) * lerpf(0.045, 0.20, ready)))


func _ground(p: Vector3) -> Vector3:
	if player == null or not player.is_inside_tree():
		return Vector3(p.x, global_position.y, p.z)
	var from := Vector3(p.x, global_position.y + 0.7, p.z)
	var hit := player.get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(from, from + Vector3.DOWN * 1.3, 1))
	_hit_normal = hit.normal if not hit.is_empty() else Vector3.UP
	return hit.position if not hit.is_empty() else Vector3(p.x, global_position.y, p.z)


var _hit_normal := Vector3.UP


## Damped spring: returns [value, speed]. `beat` in swings a second.
static func _spring(at: float, speed: float, goal: float, beat: float, damping: float, delta: float) -> Array:
	var w := TAU * beat
	var h := minf(delta, 0.033)
	speed += ((goal - at) * w * w - 2.0 * damping * w * speed) * h
	return [at + speed * h, speed]


func _process(delta: float) -> void:
	if player:
		veil(player.cloak > 0.0)
	if player:
		var k := 1.0 - exp(-10.0 * delta)
		global_transform = Transform3D(Basis(Vector3.UP, player.facing), player.get_global_transform_interpolated().origin)
		_crouch = lerpf(_crouch, float(player.crouching), k)
		_air = lerpf(_air, float(player.state in [Player.State.AIR, Player.State.FLIP, Player.State.PLUNGE, Player.State.KNOCK, Player.State.GLIDE]), k)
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
		_flip = float(player.state == S.FLIP)
		_ride = lerpf(_ride, float(player.state == S.RIDE), 1.0 - exp(-10.0 * delta))
		_emote = lerpf(_emote, float(player.state == S.EMOTE), 1.0 - exp(-10.0 * delta))
		_rise = lerpf(_rise, clampf(player.velocity.y / 5.5, -1.0, 1.0), 1.0 - exp(-14.0 * delta))
		var busy := player.aiming or player.arms.drawing or player.arms.action == "swing" or player.vitals.last_hurt < 1.0
		_alert_left = 4.0 if busy else _alert_left - delta
		_alert = lerpf(_alert, float(_alert_left > 0.0 and player.state == S.GROUND), 1.0 - exp(-5.0 * delta))
		var aloft := [S.AIR, S.FLIP, S.GLIDE, S.PLUNGE, S.KNOCK]
		if player.state != _before:
			if _before in aloft and player.state not in aloft:
				_dip_push -= {S.PLUNGE: 4.6, S.GLIDE: 1.5}.get(_before, 2.3) * (1.0 + 0.5 * clampf(-_rise, 0.0, 1.0))
			elif _before == S.DODGE:
				_dip_push -= 1.6
			if player.state in aloft and _before not in aloft:
				_on_leap()
			_before = player.state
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
	_speed = lerpf(_speed, velocity.length(), 1.0 - exp(-14.0 * delta))
	_recoil = lerpf(_recoil, 0.0, 1.0 - exp(-16.0 * delta))
	_flinch = lerpf(_flinch, 0.0, 1.0 - exp(-9.0 * delta))
	var local := global_basis.inverse() * velocity
	# Speeding up tips the body forward, braking back, a turn into the bend.
	var push := global_basis.inverse() * (velocity - _was) / delta
	_was = _was.lerp(velocity, 1.0 - exp(-18.0 * delta))
	var footed := 1.0 - maxf(_air, _swim)
	var x := _spring(_lean.x, _lean_push.x, clampf(push.x * 0.014 + local.x * 0.012, -0.30, 0.30) * footed, 1.9, 0.62, delta)
	var y := _spring(_lean.y, _lean_push.y, clampf(-push.z * 0.012, -0.24, 0.20) * footed, 1.9, 0.60, delta)
	_lean = Vector2(x[0], y[0])
	_lean_push = Vector2(x[1], y[1])
	var d := _spring(_dip, _dip_push, 0.0, 2.3, 0.62, delta)
	_dip = clampf(d[0], -0.36, 0.05)
	_dip_push = d[1]
	_loiter(delta)
	phase = fposmod(phase + travel.length() / stride(_speed), 1.0)
	_feet(delta, travel / delta)
	_carry = _carry.lerp(travel / delta * 0.80, 1.0 - exp(-8.0 * delta))
	_build(delta)


## Nobody stands still: weight moves from leg to leg and the eyes wander.
func _loiter(delta: float) -> void:
	var idle := _speed < 0.35 and _aim < 0.1 and _alert < 0.2
	_shift_in -= delta
	if _shift_in <= 0.0:
		_shift_in = _dice.randf_range(2.6, 6.0)
		if _dice.randf() < 0.6:
			_weight_to = -signf(_weight_to) * _dice.randf_range(0.6, 1.0)
		_glance_to = Vector2(_dice.randf_range(-0.75, 0.75), _dice.randf_range(-0.12, 0.10)) if _dice.randf() < 0.7 else Vector2.ZERO
	_weight = lerpf(_weight, _weight_to if idle else 0.0, 1.0 - exp(-(2.2 if idle else 8.0) * delta))
	_glance = _glance.lerp(_glance_to if idle else Vector2.ZERO, 1.0 - exp(-3.6 * delta))


static func stride(speed: float) -> float:
	return maxf(0.62 + 0.483 * speed, 0.8)


## Share of the cycle each boot spends on the ground.
static func duty(speed: float) -> float:
	return clampf(remap(speed, 1.5, 3.6, 0.62, 0.36), 0.36, 0.66) if speed < 3.6 else maxf(remap(speed, 3.6, 6.8, 0.36, 0.24), 0.22)


var _ease := 0.0
var _strode := false


func _feet(delta: float, velocity: Vector3) -> void:
	_ease = lerpf(_ease, _speed, 1.0 - exp(-5.0 * delta))
	var moving := _speed > 0.35 and not (_speed < 3.4 and _speed < _ease - 0.5) # pulling up: put the feet down
	if not moving and _strode:
		for i in 2:
			if not stance[i]:
				_step[i] = 0.0
				_lift[i] = _ball[i]
				_step_to[i] = _home(i) + velocity * 0.12
	_strode = moving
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
			_normal[i] = _hit_normal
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


func player_drift() -> Vector3:
	return Vector3(_was.x, 0, _was.z)


func _idle_step(i: int, delta: float) -> void:
	stance[i] = _step[i] >= 1.0
	if _step[i] < 1.0:
		_step[i] = minf(_step[i] + delta / 0.26, 1.0)
		_ball[i] = _lift[i].lerp(_step_to[i], smoothstep(0.0, 1.0, _step[i]))
		_foot_yaw[i] = lerp_angle(_foot_yaw[i], global_rotation.y, _step[i])
	elif _step[1 - i] >= 1.0:
		var want := _home(i)
		_normal[i] = _hit_normal
		if want.distance_to(_ball[i]) > 0.13 or absf(wrapf(_foot_yaw[i] - global_rotation.y, -PI, PI)) > 0.6:
			_step[i] = 0.0
			_lift[i] = _ball[i]
			_step_to[i] = _ground(want + player_drift() * 0.12)


func _build(delta: float) -> void:
	var t := _time
	var to_model := skeleton.global_transform.affine_inverse()
	var ground_state := (1.0 - _air) * (1.0 - _swim) * (1.0 - _slide) * (1.0 - _ride)
	var gait := clampf(_speed / 1.6, 0.0, 1.0) * ground_state
	var run := clampf((_speed - 2.2) / 2.6, 0.0, 1.0) * gait
	var sprint := clampf((_speed - 4.4) / 2.2, 0.0, 1.0) * gait
	var d := duty(_speed)
	var beat := TAU * 2.0 * (phase - d * 0.5) # 0 at each mid-stance
	var side := sin(TAU * (phase - d * 0.5) + PI * 0.5) # +1 while the left boot carries
	var breath := sin(t * (1.7 + 1.5 * sprint)) * (1.0 + 0.6 * sprint)
	var still := (1.0 - gait) * ground_state
	var lean_on := _weight * still
	var ready := _alert * ground_state
	var blow := _blow()
	# Walking vaults over the straight leg; running sinks into it.
	var bob := cos(beat) * lerpf(0.020, -0.042, run) * gait
	var hips_at: Vector3 = _rest.hips.origin
	hips_at += Vector3(side * 0.024 * gait * (1.0 - run * 0.5) + lean_on * 0.050, bob - 0.022 - 0.035 * run - 0.030 * sprint - _crouch * 0.33 + _dip * (1.0 - _air) + breath * 0.003 * (1.0 - gait), 0.0)
	hips_at.y -= absf(lean_on) * 0.012 + maxf(ready, _aim * ground_state) * 0.075 * (1.0 - run) + blow.z * 0.20
	hips_at.z += blow.z * 0.10 + _dip * 0.10
	var swing := sin(TAU * (phase + 0.25 - d * 0.5) + PI * 0.5) # +1: left leg behind
	var climb := _hill()
	var hips := Basis.from_euler(Vector3(0.05 * gait + 0.10 * run + 0.14 * sprint + 0.30 * _crouch + _lean.y * 0.8 + climb * 0.5 * gait - _dip * 0.7 + 0.10 * ready + blow.y * 0.35,
			swing * lerpf(0.09, 0.21, run) * gait - 0.42 * _aim * ground_state + blow.x * 0.55 - lean_on * 0.07, side * lerpf(0.055, 0.030, run) * gait - _lean.x + lean_on * 0.055))
	var roll := 0.0
	var state_t := player.state_time() if player else 0.0
	var tuck := 0.0
	var vault := 0.0
	if player and player.state == Player.State.DODGE:
		var r := clampf(state_t / Player.DODGE_TIME, 0.0, 1.0)
		roll = TAU * smoothstep(0.02, 0.95, r)
		tuck = sin(r * PI)
		hips_at.y = lerpf(hips_at.y, 0.44, maxf(tuck, smoothstep(0.5, 0.75, r) * (1.0 - smoothstep(0.86, 1.0, r)) * 0.75))
	elif player and player.state == Player.State.VAULT:
		vault = sin(clampf(state_t / 0.5, 0.0, 1.0) * PI)
	elif _flip > 0.0: # a tight forward somersault
		var r := clampf(state_t / Player.FLIP_TIME, 0.0, 1.0)
		roll = TAU * smoothstep(0.0, 1.0, r)
		tuck = pow(sin(r * PI), 0.7)
	var drop := _dead * _dead # topples slowly, then all at once
	var topple := 0.0
	if drop > 0.0:
		var axis := global_basis.z * -_fall
		_slope = atan2(_ground(global_position + axis * 0.8).y - _ground(global_position - axis * 0.4).y, 1.2)
		topple = (1.50 - _slope) * drop * _fall
		hips_at.y = lerpf(hips_at.y, 0.15, drop)
		hips_at.z += 0.35 * _fall * drop
	var hang := lerpf(0.86, 0.30, clampf(_rise, 0.0, 1.0)) # climbing hangs upright, gliding lies out flat
	var tilt := -0.85 * _slide + hang * _glide * (1.0 - 0.75 * _aim) + _air * (1.0 - _glide) * (1.0 - _plunge) * (1.0 - _knock) * lerpf(0.16, -0.06, _rise * 0.5 + 0.5) + 0.30 * _plunge - 1.05 * _knock
	hips_at.y = lerpf(hips_at.y, 0.40, _slide)
	if _ride > 0.01: # surfing: side on, knees soft, giving with the ground
		hips = Basis(hips.get_rotation_quaternion().slerp((Basis(Vector3.BACK, -_lean.x * 1.7) * Basis(Vector3.UP, -1.05) * Basis(Vector3.RIGHT, 0.10 + _lean.y)).get_rotation_quaternion(), _ride))
		hips_at = hips_at.lerp(Vector3(_lean.x * 0.5, _rest.hips.origin.y - 0.10 + sin(t * 2.3) * 0.018 + _dip, -0.04), _ride)
	if _emote > 0.01:
		hips_at += _dance_hips() * _emote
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
	var look := _glance.x
	if player:
		pitch = InputHub.pitch if player.controlled else player.command.pitch
		look = clampf(wrapf(player.command.yaw - player.facing, -PI, PI) + _glance.x * still, -1.1, 1.1)
	var upright := Basis.from_euler(Vector3(0.03 * gait + 0.13 * run + 0.20 * sprint + 0.22 * _crouch - _dip * 1.5 + _lean.y * 1.1 + climb * 0.35 * gait + 0.16 * ready + blow.y,
			-swing * 0.06 * gait + blow.x * 0.35, -side * 0.020 * gait - _lean.x * 0.55 - lean_on * 0.060))
	var spine := Basis(Vector3.BACK, player.bank * 0.8 * _glide if player else 0.0) * Basis(Vector3.RIGHT, roll + topple - 0.38 * _slide * (1.0 - _aim) + (hang - 0.20) * _glide * (1.0 - 0.8 * _aim) + 0.45 * _plunge - 0.80 * _knock - 0.16 * _flinch * (1.0 - drop) + 0.75 * _swim + 0.5 * tuck + 0.4 * vault) * upright
	if _ride > 0.01:
		spine = Basis(spine.get_rotation_quaternion().slerp((Basis(Vector3.BACK, -_lean.x * 0.9) * Basis(Vector3.UP, -0.55 * (1.0 - _aim)) * Basis(Vector3.RIGHT, 0.24 + _lean.y * 0.6)).get_rotation_quaternion(), _ride))
	if _emote > 0.01:
		spine = spine * Basis.from_euler(_dance_spine() * _emote)
	_follow("spine", "hips", spine)
	var chest := spine * Basis.from_euler(Vector3(0.03 + 0.05 * run + breath * 0.022 + 0.45 * tuck - clampf(pitch, -0.7, 0.7) * 0.6 * _aim, -swing * lerpf(0.10, 0.30, run) * gait - 0.95 * _aim + _swing_turn(), lean_on * 0.035 + side * 0.03 * run))
	_follow("chest", "spine", chest)
	# The head holds its gaze and arrives a moment after the chest.
	var gaze := Basis.from_euler(Vector3(0.05 * run + _glance.y * still - clampf(pitch, -0.7, 0.7) * 0.65 * (1.0 - 0.6 * still * (1.0 - _aim)) + 0.35 * tuck + 0.15 * _swim, look * 0.75 * (1.0 - _aim) + _twist() * _aim, 0))
	var goal := (Basis(Vector3.RIGHT, roll + topple) * gaze).get_rotation_quaternion()
	_head_turn = _head_turn.slerp(goal, 1.0 - exp(-(11.0 if tuck == 0.0 else 60.0) * delta)).normalized()
	_head_bob = lerpf(_head_bob, bob, 1.0 - exp(-13.0 * delta))
	var head := Basis(_head_turn) * Basis(Vector3.RIGHT, (bob - _head_bob) * 1.6)
	_follow("neck", "chest", Basis(chest.get_rotation_quaternion().slerp(head.get_rotation_quaternion(), 0.5)))
	_follow("head", "neck", head)

	if gear:
		gear.pose(self, chest, pitch, run, drop, swing * gait, sprint)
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
	var up: Vector3 = Basis(Vector3.UP, -global_rotation.y - PI) * (_normal[i] as Vector3) if stance[i] else Vector3.UP
	_tilt[i] = (_tilt[i] as Quaternion).slerp(Quaternion(Vector3.UP, up) if up.y > 0.5 else Quaternion.IDENTITY, 0.25)
	var out := lerpf(0.12, 0.26, clampf(1.0 - _speed, 0.0, 1.0)) + 0.35 * _aim * float(i == 1)
	return Basis(_tilt[i]) * Basis(Vector3.UP, _foot_yaw[i] - global_rotation.y + (out if i == 0 else -out)) * Basis(Vector3.RIGHT, pitch)


func _pose_leg(i: int, ankle: Vector3, pitch: float, hips: Basis, tuck: float, vault: float) -> void:
	var s: String = SIDES[i]
	var hip: Vector3 = _now.hips.origin + hips * (_rest["thigh." + s].origin - _rest.hips.origin)
	var foot := _yawed(i, pitch)
	var down: float = -_leg
	var free := maxf(maxf(maxf(_air, _swim), _slide), smoothstep(0.0, 0.7, _dead))
	if free > 0.01:
		var kick := sin(_time * 7.0 + i * PI)
		var lead := i == _lead
		var pace := clampf(_speed / 3.0, 0.0, 1.0)
		# A running leap drives one knee up and trails the other; both reach down to land.
		var up := (Vector3(0, -0.50, 0.36) if lead else Vector3(0, -0.80, -0.40)).lerp(Vector3(0, -0.84, 0.04 if lead else -0.10), 1.0 - pace)
		var top := (Vector3(0, -0.52, 0.30) if lead else Vector3(0, -0.58, -0.30)).lerp(Vector3(0, -0.56, 0.12 if lead else 0.0), 1.0 - pace)
		var fall := Vector3(0.03 if i == 0 else -0.03, -0.80 if lead else -0.74, 0.24 if lead else -0.12)
		var leap := top.lerp(up, clampf(_rise * 1.4, 0.0, 1.0)).lerp(fall, clampf(-_rise * 1.5, 0.0, 1.0))
		var loose: Vector3 = leap.lerp(Vector3(0, down * 0.94 + absf(kick) * 0.03, kick * 0.16), _swim)
		# Slide: lead leg out, the other folded under. Glide: legs trail together.
		loose = loose.lerp(Vector3(0.0, -0.56, 0.62) if i == 0 else Vector3(-0.10, -0.52, -0.10), _slide)
		loose = loose.lerp(Vector3(0.05 if i == 0 else -0.05, down * (0.97 if i == 0 else 0.84), -0.10 - 0.24 * i + 0.05 * sin(_time * 2.6 + i * 1.3) + 0.25 * _lean.y), _glide)
		loose = loose.lerp(Vector3(0.06 if i == 0 else -0.06, -0.48, 0.10 - 0.55 * i), _plunge)
		loose = loose.lerp(Vector3(0.16 if i == 0 else -0.16, -0.66, 0.34 - 0.2 * i), _knock)
		loose = loose.lerp(Vector3(0.10 if i == 0 else -0.16, down * (0.96 if i == 0 else 0.88), 0.03 + 0.10 * i), _dead)
		ankle = ankle.lerp(hip + hips * loose, free)
		foot = Basis(foot.get_rotation_quaternion().slerp((hips * Basis(Vector3.RIGHT, 0.45 + 0.6 * _swim + 0.6 * _glide - 0.5 * _slide)).get_rotation_quaternion(), free))
	if tuck > 0.0 or vault > 0.0:
		var k := maxf(tuck, vault)
		var curled := Vector3(0, -0.36, 0.20) if tuck > 0.0 else Vector3(0, -0.42 - 0.2 * i, 0.30 - 0.45 * i)
		ankle = ankle.lerp(hip + hips * curled, smoothstep(0.0, 0.35, k) if player.state != Player.State.DODGE or player.state_time() < Player.DODGE_TIME * 0.5 else smoothstep(0.30, 0.80, k))
		foot = Basis(foot.get_rotation_quaternion().slerp((hips * Basis(Vector3.RIGHT, 0.5)).get_rotation_quaternion(), k))
	if _ride > 0.01: # both boots on the board, one behind the other
		var deck := Vector3(0.0 + _lean.x * 0.2, _rest["foot." + s].origin.y + 0.02, 0.30 if i == 0 else -0.32)
		ankle = ankle.lerp(deck, _ride)
		foot = Basis(foot.get_rotation_quaternion().slerp((Basis(Vector3.BACK, -_lean.x) * Basis(Vector3.UP, -1.15 if i == 0 else -1.45)).get_rotation_quaternion(), _ride))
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
	var angle := swing * lerpf(0.40, 0.86, run) * gait + swing * 0.34 * sprint - 0.02 - 0.10 * run + _dip * 1.2 + _lean.y * 0.8
	var flex := lerpf(0.30, 1.50, run) - 0.30 * swing * run + 0.10 * swing * gait + 0.35 * _crouch + 0.55 * _alert + 0.10 * absf(_weight) * float(signf(_weight) == out)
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
	var aloft := _air * (1.0 - _glide) * (1.0 - _knock) * (1.0 - _plunge) * (1.0 - _aim) * (1.0 - _melee)
	if aloft > 0.01 and weight < 0.9 or aloft > 0.01 and i == 0: # thrown up with the leap, spread to balance the fall
		var fling := Vector3(out * 0.16, -0.20 if i != _lead else -0.30, 0.30 if i != _lead else -0.30).lerp(Vector3(out * 0.40, -0.20 if i == _lead else -0.06, 0.10 if i != _lead else -0.10), clampf(0.45 - _rise, 0.0, 1.0))
		hold = (shoulder + chest * fling) if weight == 0.0 else hold.lerp(shoulder + chest * fling, aloft * 0.8)
		weight = maxf(weight, aloft)
	if _ride > 0.01 and _aim < 0.5 and _melee < 0.5 and player.arms.action == "":
		var poise := shoulder + chest * Vector3(out * 0.40, -0.24 + 0.10 * sin(_time * 2.1 + i * 2.0) - out * _lean.x * 0.5, 0.10)
		hold = poise if weight == 0.0 else hold.lerp(poise, _ride)
		weight = maxf(weight, _ride)
	if _emote > 0.01:
		var pose := _dance_hand(i, out)
		if pose != Vector3.INF:
			hold = shoulder + chest * pose
			weight = _emote
			pole = (chest * Vector3(out * 0.7, -0.7, -0.3)).normalized()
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
	var curl := Basis(wrist * across, lerpf(lerpf(0.75, 1.25, run), 0.15, maxf(_emote, aloft * 0.7)))
	_follow("fingers." + s, "hand." + s, curl * wrist)
	_follow("thumb." + s, "hand." + s, wrist)


func _on_leap() -> void:
	_lead = 0 if fposmod(phase, 1.0) > 0.5 else 1


func _on_hurt(_amount: float, _part: String, from: Vector3, _by: Player) -> void:
	_flinch = 1.0
	if not player.vitals.alive and from != Vector3.INF:
		_fall = 1.0 if (from - player.global_position).dot(Basis(Vector3.UP, player.facing) * Vector3.FORWARD) < 0.0 else -1.0


## How far the aim is turned from the body.
func _twist() -> float:
	return clampf(wrapf(player.command.yaw - player.facing, -PI, PI), -1.2, 1.2) if player else 0.0


var _lead := 0 # the leg in front during a leap


## Each blow is stepped into: the far foot swings through while the hips turn.
func _on_swung(n: int) -> void:
	phase = fposmod(duty(3.0) - 0.5 * float(n != 1), 1.0)


## The body behind a spear blow: x turn, y bow, z sink. Hips lead, blade follows.
func _blow() -> Vector3:
	if player == null or _melee < 0.02:
		return Vector3.ZERO
	if player.state == Player.State.PLUNGE:
		return Vector3(0, 0.15, 0)
	var t := player.arms.progress()
	var drive := smoothstep(0.06, 0.50, t)
	var settle := 1.0 - 0.45 * smoothstep(0.70, 1.0, t)
	match player.arms.step:
		0:
			return Vector3(lerpf(-0.75, 0.70, drive), lerpf(0.02, 0.24, drive), lerpf(0.25, 0.60, drive)) * _melee * settle
		1:
			return Vector3(lerpf(0.80, -0.75, drive), lerpf(0.06, 0.20, drive), lerpf(0.35, 0.55, drive)) * _melee * settle
	var slam_ := smoothstep(0.24, 0.52, t) # reared back, then everything comes down
	return Vector3(lerpf(-0.35, 0.25, slam_), lerpf(-0.34, 0.62, slam_), lerpf(-0.10, 1.10, slam_)) * _melee * settle


## Shoulders wind up and follow through with the spear.
func _swing_turn() -> float:
	if player == null or player.arms.action != "swing":
		return 0.0
	var sweep := smoothstep(0.18, 0.62, player.arms.progress())
	match player.arms.step:
		0:
			return lerpf(-0.85, 0.75, sweep) * _melee
		1:
			return lerpf(0.75, -0.75, sweep) * _melee
	return lerpf(-0.55, 0.45, sweep) * _melee


## How much the ground climbs ahead, in radians, from the two boots' ground.
func _hill() -> float:
	var n: Vector3 = ((_normal[0] as Vector3) + (_normal[1] as Vector3)) * 0.5
	return clampf(-n.dot(-global_basis.z), -0.5, 0.5)


# ---- emotes: 0 wave, 1 dance, 2 bow, 3 cheer ---------------------------------------

func _dance_hips() -> Vector3:
	var b := _time * 7.4
	match player.arms.step:
		1:
			return Vector3(sin(b * 0.5) * 0.10, -0.06 - absf(sin(b * 0.5)) * 0.07, 0)
		3:
			return Vector3(0, -absf(sin(b * 0.8)) * 0.09, 0)
	return Vector3.ZERO


func _dance_spine() -> Vector3:
	var b := _time * 7.4
	match player.arms.step:
		0:
			return Vector3(0, 0, 0.05)
		1:
			return Vector3(0.08 + 0.10 * sin(b), 0.40 * sin(b * 0.5), 0.16 * sin(b * 0.5))
		2:
			return Vector3(0.85 * sin(clampf(player.state_time() / 1.6, 0.0, 1.0) * PI), 0, 0)
	return Vector3(-0.14, 0, 0)


func _dance_hand(i: int, out: float) -> Vector3:
	var b := _time * 7.4
	match player.arms.step:
		0:
			return Vector3(out * (0.22 + 0.14 * sin(_time * 11.0)), 0.42, 0.10) if i == 1 else Vector3.INF
		1:
			return Vector3(out * 0.30, 0.10 + 0.24 * sin(b * 0.5 + i * PI), 0.28 + 0.10 * sin(b))
		2:
			return Vector3(-out * 0.22, -0.18, 0.26) if i == 1 else Vector3(out * 0.42, -0.10, -0.16)
	return Vector3(out * 0.18, 0.44 + 0.06 * sin(b * 1.6), 0.10)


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
