class_name CameraRig
extends Node3D
## Third-person follow camera: 4.7 m behind and about 2.4 m high, trailing the
## player slightly, with collision, aim zoom, faint hand shake and swing blur.

const DISTANCE := 4.7
const FOV := 64.0

var target: Player
var camera := Camera3D.new()
var fighting := false # a big machine is near: stand back a little
var swing := Vector2.ZERO # screen-space camera motion this frame, for the blur

var _arm := SpringArm3D.new()
var _eye := 1.85
var _kick := 0.0
var _follow := Vector3.INF
var _time := 0.0
var shake := 0.0
var _roll := 0.0
var _last_look := Vector2.ZERO


func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	top_level = true
	var probe := SphereShape3D.new()
	probe.radius = 0.28
	_arm.shape = probe
	_arm.collision_mask = 1
	_arm.margin = 0.05
	_arm.spring_length = DISTANCE
	add_child(_arm)
	_arm.add_child(camera)
	camera.near = 0.08
	camera.far = 1400.0
	camera.fov = FOV
	camera.current = true


## Jump straight to the target instead of gliding there.
func snap() -> void:
	_follow = Vector3.INF
	_last_look = Vector2(InputHub.yaw, InputHub.pitch)


## A jolt felt from somewhere in the world.
func jolt(at: Vector3, force: float) -> void:
	shake = minf(shake + force * clampf(1.0 - at.distance_to(global_position) / 38.0, 0.0, 1.0), 1.0)


func _process(delta: float) -> void:
	if target == null:
		return
	_time += delta
	var aim := target.aiming
	var low := target.crouching or target.state in [Player.State.DODGE, Player.State.SLIDE, Player.State.KNOCK]
	var eye := 1.12 if low else (1.45 if aim else (1.85 if target.state != Player.State.SWIM else 1.65))
	_eye = lerpf(_eye, eye, 1.0 - exp(-9.0 * delta))
	_kick = lerpf(_kick - minf(target.landing_speed * 0.012, 0.18), 0.0, 1.0 - exp(-8.0 * delta))
	target.landing_speed = 0.0
	var body := target.get_global_transform_interpolated().origin
	if _follow == Vector3.INF or _follow.distance_to(body) > 6.0:
		_follow = body
	# The lag also keeps steps in the ground from shaking the view.
	var lag := 1.0 - exp(-(24.0 if aim else 9.0) * delta)
	_follow = Vector3(lerpf(_follow.x, body.x, lag), lerpf(_follow.y, body.y, lag * 0.8), lerpf(_follow.z, body.z, lag))
	global_position = _follow + Vector3.UP * (_eye + _kick)
	var hand := Vector2(sin(_time * 1.3) + 0.6 * sin(_time * 2.9 + 1.0), sin(_time * 1.7 + 2.0) + 0.5 * sin(_time * 3.7)) * (0.0008 if aim else 0.0020)
	shake = maxf(shake - delta * 1.7, 0.0)
	var s := shake * shake * 0.075
	hand += Vector2(sin(_time * 47.0) + sin(_time * 31.0 + 2.0), sin(_time * 41.0 + 1.0) + sin(_time * 59.0)) * s * 0.5
	_roll = lerpf(_roll, target.bank * 0.30 if target.state == Player.State.GLIDE else 0.0, 1.0 - exp(-4.0 * delta))
	global_basis = Basis.from_euler(Vector3(InputHub.pitch + hand.y, InputHub.yaw + hand.x, _roll + sin(_time * 53.0) * s))
	var blend := 1.0 - exp(-11.0 * delta)
	_arm.spring_length = lerpf(_arm.spring_length, 2.35 if aim else (6.6 if target.state == Player.State.GLIDE else 5.5 if target.state == Player.State.RIDE else (5.6 if fighting else DISTANCE)), blend)
	# The shoulder offset must not poke through walls either.
	var side := 0.78 if aim else 0.35
	var from := global_position
	var query := PhysicsRayQueryParameters3D.create(from, from + global_basis.x * (side + 0.30), 1)
	if not get_world_3d().direct_space_state.intersect_ray(query).is_empty():
		side = 0.0
	_arm.position.x = lerpf(_arm.position.x, side, blend)
	var fov := 48.0 if aim else (80.0 if target.state in [Player.State.GLIDE, Player.State.PLUNGE, Player.State.RIDE] else (74.0 if target.state == Player.State.SLIDE else (69.0 if target.sprinting else FOV)))
	fov -= 7.0 * target.arms.draw
	camera.fov = lerpf(camera.fov, fov, 1.0 - exp(-7.0 * delta))
	var look := Vector2(InputHub.yaw, InputHub.pitch)
	var turn := Vector2(wrapf(look.x - _last_look.x, -PI, PI), look.y - _last_look.y)
	_last_look = look
	# Half a frame of shutter, converted from radians to screen widths.
	swing = (turn / deg_to_rad(camera.fov) * Vector2(0.5, 0.5)).limit_length(0.045)
