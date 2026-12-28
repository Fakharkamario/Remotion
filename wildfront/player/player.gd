class_name Player
extends CharacterBody3D
## Third-person character motor. simulate() advances one tick from a command and
## touches no input devices, cameras or UI.

enum State { GROUND, AIR, DODGE, VAULT, SWIM }

const WALK := 3.6
const SPRINT := 6.8
const CROUCH := 1.9
const AIM := 2.4
const SWIM := 2.6
const JUMP_SPEED := 5.4
const GRAVITY := 15.0
const DODGE_TIME := 0.6
const DODGE_COOLDOWN := 0.35
const VAULT_MIN := 0.45
const VAULT_MAX := 1.9
const COYOTE := 0.12
const STAND_HEIGHT := 1.8
const CROUCH_HEIGHT := 1.2
const SWIM_DEPTH := 1.35 # feet this far below the surface = swimming

var state := State.AIR
var crouching := false
var aiming := false
var sprinting := false
var facing := 0.0
var command := PlayerCommand.new()
var controlled := true
var water_level := -INF
var landing_speed := 0.0

var _shape := CapsuleShape3D.new()
var _collider := CollisionShape3D.new()
var _prev_buttons := 0
var _state_time := 0.0
var _air_time := 0.0
var _dodge_wait := 0.0
var _dodge_dir := Vector3.FORWARD
var _vault_from := Vector3.ZERO
var _vault_to := Vector3.ZERO
var _vault_time := 0.4


func _init() -> void:
	collision_layer = 2
	collision_mask = 1
	floor_max_angle = deg_to_rad(48)
	floor_snap_length = 0.35
	_shape.radius = 0.34
	_collider.shape = _shape
	add_child(_collider)
	_set_height(STAND_HEIGHT)


func _physics_process(delta: float) -> void:
	if controlled:
		simulate(InputHub.sample(delta), delta)


func state_time() -> float:
	return _state_time


func simulate(cmd: PlayerCommand, delta: float) -> void:
	command = cmd
	var pressed := cmd.buttons & ~_prev_buttons
	_prev_buttons = cmd.buttons
	_state_time += delta
	_dodge_wait = maxf(_dodge_wait - delta, 0.0)
	var wish := Basis(Vector3.UP, cmd.yaw) * Vector3(cmd.move.x, 0, -cmd.move.y)

	if state != State.VAULT and position.y < water_level - SWIM_DEPTH:
		_enter(State.SWIM)
	match state:
		State.VAULT:
			_tick_vault()
		State.DODGE:
			_tick_dodge(delta)
		State.SWIM:
			_tick_swim(cmd, wish, pressed, delta)
		_:
			_tick_locomotion(cmd, wish, pressed, delta)


func _tick_locomotion(cmd: PlayerCommand, wish: Vector3, pressed: int, delta: float) -> void:
	var grounded := is_on_floor()
	_air_time = 0.0 if grounded else _air_time + delta
	aiming = cmd.has(PlayerCommand.AIM)
	_update_crouch(cmd.has(PlayerCommand.CROUCH))
	sprinting = cmd.has(PlayerCommand.SPRINT) and cmd.move.y > 0.35 and not aiming and not crouching

	if pressed & PlayerCommand.JUMP:
		if _try_vault(wish, cmd.yaw):
			return
		if _air_time < COYOTE and not crouching:
			velocity.y = JUMP_SPEED
			_air_time = COYOTE
			grounded = false
	if pressed & PlayerCommand.DODGE and grounded and _dodge_wait <= 0.0:
		_dodge_dir = wish.normalized() if wish.length() > 0.2 else Basis(Vector3.UP, facing) * Vector3.FORWARD
		facing = _yaw_of(_dodge_dir)
		_set_height(CROUCH_HEIGHT)
		_enter(State.DODGE)
		return

	var speed := WALK
	if crouching:
		speed = CROUCH
	elif aiming:
		speed = AIM
	elif sprinting:
		speed = SPRINT
	var target := wish * speed
	var flat := Vector3(velocity.x, 0, velocity.z)
	var rate := 6.0 if not grounded else (26.0 if wish.length() > 0.05 else 34.0)
	flat = flat.move_toward(target, rate * delta)
	velocity.x = flat.x
	velocity.z = flat.z
	if not grounded:
		velocity.y -= GRAVITY * delta
	_turn(cmd, flat, delta)

	var fall := -velocity.y
	var was_air := state == State.AIR
	move_and_slide()
	if is_on_floor():
		if was_air:
			landing_speed = fall
		_enter(State.GROUND)
	elif _air_time > COYOTE or velocity.y > 1.0:
		_enter(State.AIR)


func _tick_dodge(delta: float) -> void:
	var t := _state_time / DODGE_TIME
	var speed := lerpf(8.5, 3.5, t * t)
	velocity.x = _dodge_dir.x * speed
	velocity.z = _dodge_dir.z * speed
	velocity.y -= GRAVITY * delta
	move_and_slide()
	if t >= 1.0:
		_dodge_wait = DODGE_COOLDOWN
		crouching = true # stay low if something is overhead
		_update_crouch(false)
		_enter(State.GROUND if is_on_floor() else State.AIR)


func _tick_swim(cmd: PlayerCommand, wish: Vector3, pressed: int, delta: float) -> void:
	aiming = false
	sprinting = cmd.has(PlayerCommand.SPRINT) and cmd.move.y > 0.35
	crouching = false
	_set_height(STAND_HEIGHT)
	if pressed & PlayerCommand.JUMP and _try_vault(wish, cmd.yaw):
		return
	velocity = velocity.move_toward(wish * SWIM * (1.5 if sprinting else 1.0), 7.0 * delta)
	var surface := water_level - SWIM_DEPTH - 0.08
	velocity.y = clampf((surface - position.y) * 3.0, -2.0, 2.0)
	_turn(cmd, velocity, delta)
	move_and_slide()
	if is_on_floor() or position.y > water_level - SWIM_DEPTH + 0.1:
		_enter(State.GROUND if is_on_floor() else State.AIR)


func _try_vault(wish: Vector3, yaw: float) -> bool:
	var dir := wish.normalized() if wish.length() > 0.2 else Basis(Vector3.UP, yaw) * Vector3.FORWARD
	var space := get_world_3d().direct_space_state
	var wall := {}
	for h in [0.4, 0.9, 1.4]:
		var from: Vector3 = global_position + Vector3.UP * h
		wall = space.intersect_ray(PhysicsRayQueryParameters3D.create(from, from + dir * 1.05, 1))
		if not wall.is_empty():
			break
	if wall.is_empty() or absf(wall.normal.y) > 0.5:
		return false
	var over: Vector3 = wall.position + dir * 0.15 # just inside, so thin walls count
	over.y = global_position.y + VAULT_MAX + 0.1
	var top := space.intersect_ray(PhysicsRayQueryParameters3D.create(over, over + Vector3.DOWN * (VAULT_MAX + 0.1), 1))
	if top.is_empty() or top.normal.y < 0.7:
		return false
	var rise: float = top.position.y - global_position.y
	if rise < VAULT_MIN or rise > VAULT_MAX:
		return false
	# The destination must fit a crouched body.
	var probe := PhysicsShapeQueryParameters3D.new()
	var body := CapsuleShape3D.new()
	body.radius = _shape.radius * 0.9
	body.height = CROUCH_HEIGHT
	probe.shape = body
	probe.collision_mask = 1
	probe.transform.origin = top.position + Vector3.UP * (CROUCH_HEIGHT / 2 + 0.08)
	if not space.intersect_shape(probe, 1).is_empty():
		return false
	_vault_from = global_position
	_vault_to = top.position + Vector3.UP * 0.03
	_vault_time = remap(rise, VAULT_MIN, VAULT_MAX, 0.32, 0.75)
	facing = _yaw_of(dir)
	velocity = Vector3.ZERO
	_enter(State.VAULT)
	return true


func _tick_vault() -> void:
	var t := minf(_state_time / _vault_time, 1.0)
	var up := smoothstep(0.0, 0.7, t)
	var forward := smoothstep(0.35, 1.0, t)
	var p := _vault_from.lerp(_vault_to, forward)
	p.y = lerpf(_vault_from.y, _vault_to.y, up)
	global_position = p
	if t >= 1.0:
		velocity = Basis(Vector3.UP, facing) * Vector3.FORWARD * 2.0
		crouching = true
		_update_crouch(false)
		_enter(State.GROUND)


func _update_crouch(want: bool) -> void:
	if not want and crouching:
		# Stay down while the ceiling is too low to stand.
		if test_move(global_transform, Vector3.UP * (STAND_HEIGHT - CROUCH_HEIGHT)):
			want = true
	crouching = want
	_set_height(CROUCH_HEIGHT if crouching else STAND_HEIGHT)


func _set_height(h: float) -> void:
	if not is_equal_approx(_shape.height, h) or _collider.position.y == 0.0:
		_shape.height = h
		_collider.position.y = h / 2


func _turn(cmd: PlayerCommand, flat: Vector3, delta: float) -> void:
	var target := facing
	if aiming:
		target = cmd.yaw
	elif Vector2(flat.x, flat.z).length() > 0.4:
		target = _yaw_of(flat)
	facing = lerp_angle(facing, target, 1.0 - exp(-12.0 * delta))


func _yaw_of(dir: Vector3) -> float:
	return atan2(-dir.x, -dir.z)


func _enter(next: State) -> void:
	if next != state:
		state = next
		_state_time = 0.0
