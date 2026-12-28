class_name CameraRig
extends Node3D
## Over-the-shoulder camera with collision, aim zoom and speed-based feedback.

var target: Player
var camera := Camera3D.new()

var _arm := SpringArm3D.new()
var _eye := 1.55
var _kick := 0.0


func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	top_level = true
	var probe := SphereShape3D.new()
	probe.radius = 0.2
	_arm.shape = probe
	_arm.collision_mask = 1
	_arm.margin = 0.05
	add_child(_arm)
	_arm.add_child(camera)
	camera.near = 0.08
	camera.far = 1400.0
	camera.current = true


func _process(delta: float) -> void:
	if target == null:
		return
	var aim := target.aiming
	var low := target.crouching or target.state == Player.State.DODGE
	var eye := 1.12 if low else (1.45 if target.state != Player.State.SWIM else 1.65)
	_eye = lerpf(_eye, eye, 1.0 - exp(-9.0 * delta))
	_kick = lerpf(_kick - minf(target.landing_speed * 0.012, 0.18), 0.0, 1.0 - exp(-8.0 * delta))
	target.landing_speed = 0.0
	global_position = target.get_global_transform_interpolated().origin + Vector3.UP * (_eye + _kick)
	global_basis = Basis.from_euler(Vector3(InputHub.pitch, InputHub.yaw, 0))
	var blend := 1.0 - exp(-11.0 * delta)
	_arm.spring_length = lerpf(_arm.spring_length, 1.35 if aim else 3.1, blend)
	# The shoulder offset must not poke through walls either.
	var side := 0.48 if aim else 0.42
	var from := global_position
	var query := PhysicsRayQueryParameters3D.create(from, from + global_basis.x * (side + 0.22), 1)
	if not get_world_3d().direct_space_state.intersect_ray(query).is_empty():
		side = 0.0
	_arm.position.x = lerpf(_arm.position.x, side, blend)
	var fov := 48.0 if aim else (74.0 if target.sprinting else 66.0)
	camera.fov = lerpf(camera.fov, fov, 1.0 - exp(-7.0 * delta))
