class_name Player
extends CharacterBody3D
## Third-person character motor. simulate() advances one tick from a command and
## touches no input devices, cameras or UI.

enum State { GROUND, AIR, DODGE, VAULT, SWIM, SLIDE, GLIDE, PLUNGE, KNOCK, FLIP, RIDE, EMOTE }

signal acted(cmd: PlayerCommand) # after each simulated tick
signal burst # the wing fires
signal landed_hard(at: Vector3)
signal slid_out
signal cloaked(on: bool)
signal scanned
signal launched # thrown up by a pad
signal mounted(on: bool)

const WALK := 3.6
const SPRINT := 7.0
const CROUCH := 1.9
const AIM := 2.4
const SWIM := 2.6
const JUMP_SPEED := 6.2
const GRAVITY := 15.0
const DODGE_TIME := 0.6
const DODGE_COOLDOWN := 0.35
const VAULT_MIN := 0.45
const VAULT_MAX := 1.9
const COYOTE := 0.12
const STAND_HEIGHT := 1.8
const CROUCH_HEIGHT := 1.2
const SLIDE_SPEED := 10.5
const SLIDE_TIME := 0.95
const BURST_SPEED := 9.6 # lifts about 3 m from the ground, more on top of a jump
const BURST_COST := 0.45
const CLIMB_SPEED := 5.6 # while the button is held and the wing has charge
const CLIMB_COST := 0.30 # a second
const FLIP_SPEED := 6.8
const FLIP_TIME := 0.52
const PAD_SPEED := 17.5
const PAD_REACH := 1.5
const RIDE_SPEED := 13.5
const RIDE_HEIGHT := 0.32
const RIDE_WAIT := 4.0 # after being hit
const LUNGE := [3.6, 3.4, 5.4] # metres a second into each spear blow
const GLIDE_SPEED := 11.5
const GLIDE_FALL := 1.9
const WING_REFILL := 2.4 # seconds on the ground
const PLUNGE_SPEED := 24.0
const KNOCK_TIME := 1.05
const CLOAK_COST := 0.5
const CLOAK_TIME := 8.0
const SCAN_COST := 0.35
const POWER_REFILL := 24.0 # seconds from empty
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
var vitals := Vitals.new()
var arms := Arms.new()
var team := 0
var wing := 1.0 # charge: a burst takes some, climbing drains it
var bank := 0.0 # glide roll, for the animation
var slide_dir := Vector3.FORWARD
var pads: Array[Vector3] = [] # launch pads, the same on every device
# Against friends.
var dueling := false
var power := 1.0
var haste := 0.0 # seconds left of each find
var might := 0.0
var soar := 0.0
var cloak := 0.0 # seconds left unseen
var ward := 0.0 # safe just after arriving
var chill := 0.0
var burning := 0.0
var _leapt := 0.0
var _flips := 1
var ride_wait := 0.0
var _knock := Vector3.ZERO
var _drop_from := 0.0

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
	arms.owner = self


func _physics_process(delta: float) -> void:
	if controlled:
		# What a host would receive, so both sides move by exactly the same numbers.
		simulate(PlayerCommand.decode(InputHub.sample(delta).encode()), delta)


func state_time() -> float:
	return _state_time


func simulate(cmd: PlayerCommand, delta: float) -> void:
	command = cmd
	var pressed := cmd.buttons & ~_prev_buttons
	_prev_buttons = cmd.buttons
	_state_time += delta
	_dodge_wait = maxf(_dodge_wait - delta, 0.0)
	_tick_powers(pressed, delta)
	haste = maxf(haste - delta, 0.0)
	might = maxf(might - delta, 0.0)
	soar = maxf(soar - delta, 0.0)
	if soar > 0.0:
		wing = 1.0
	var wish := Basis(Vector3.UP, cmd.yaw) * Vector3(cmd.move.x, 0, -cmd.move.y)
	if not vitals.alive:
		aiming = false
		sprinting = false
		velocity = velocity.move_toward(Vector3(0, velocity.y, 0), 12.0 * delta)
		velocity.y -= GRAVITY * delta
		move_and_slide()
		acted.emit(cmd)
		return
	ride_wait = maxf(ride_wait - delta, 0.0)
	if state != State.AIR and state != State.GLIDE and state != State.PLUNGE and state != State.FLIP:
		_flips = 1
		wing = minf(wing + delta / WING_REFILL, 1.0)
	if state != State.VAULT and position.y < water_level - SWIM_DEPTH:
		_enter(State.SWIM)
	match state:
		State.VAULT:
			_tick_vault()
		State.DODGE:
			_tick_dodge(delta)
		State.SLIDE:
			_tick_slide(cmd, pressed, delta)
		State.GLIDE:
			_tick_glide(cmd, wish, pressed, delta)
		State.PLUNGE:
			_tick_plunge(delta)
		State.KNOCK:
			_tick_knock(delta)
		State.RIDE:
			_tick_ride(cmd, wish, pressed, delta)
		State.EMOTE:
			_tick_emote(cmd, delta)
		State.SWIM:
			_tick_swim(cmd, wish, pressed, delta)
		_:
			_tick_locomotion(cmd, wish, pressed, delta)
	arms.tick(cmd, pressed, delta)
	vitals.tick(delta)
	acted.emit(cmd)


func _tick_powers(pressed: int, delta: float) -> void:
	ward = maxf(ward - delta, 0.0)
	chill = maxf(chill - delta, 0.0)
	burning = maxf(burning - delta, 0.0)
	if cloak > 0.0:
		cloak -= delta
		if cloak <= 0.0 or not vitals.alive:
			unveil()
	if not dueling or not vitals.alive:
		return
	power = minf(power + delta / POWER_REFILL, 1.0)
	if pressed & PlayerCommand.FOCUS:
		if cloak > 0.0:
			unveil()
		elif power >= CLOAK_COST:
			power -= CLOAK_COST
			cloak = CLOAK_TIME
			cloaked.emit(true)
	if pressed & PlayerCommand.INTERACT and power >= SCAN_COST:
		power -= SCAN_COST
		scanned.emit()


## Any blow given or taken ends a cloak; giving one also ends the arrival ward.
func unveil(attacking := false) -> void:
	if attacking:
		ward = 0.0
	if cloak != 0.0:
		cloak = 0.0
		cloaked.emit(false)


## Where a line first touches this hunter: {at, distance, head}, or {}.
## `shift` moves the body to where the shooter saw it.
func trace(from: Vector3, to: Vector3, shift := Vector3.ZERO) -> Dictionary:
	var base := global_position + shift
	var h := height()
	var best := {}
	for x: Array in [[base + Vector3.UP * 0.30, base + Vector3.UP * (h - 0.52), 0.36, false], [base + Vector3.UP * (h - 0.17), base + Vector3.UP * (h - 0.16), 0.21, true]]:
		var pair := Geometry3D.get_closest_points_between_segments(from, to, x[0], x[1])
		var gap := pair[0].distance_to(pair[1])
		if gap < x[2]:
			var d := maxf(from.distance_to(pair[0]) - sqrt(x[2] * x[2] - gap * gap), 0.0)
			if best.is_empty() or d < best.distance:
				best = {"at": from + (to - from).normalized() * d, "distance": d, "head": x[3]}
	return best


func _tick_locomotion(cmd: PlayerCommand, wish: Vector3, pressed: int, delta: float) -> void:
	_leapt = maxf(_leapt - delta, 0.0)
	var grounded := is_on_floor() and _leapt <= 0.0 # rising ground must not swallow a jump
	_air_time = 0.0 if grounded else _air_time + delta
	aiming = cmd.has(PlayerCommand.AIM)
	if sprinting and grounded and pressed & PlayerCommand.CROUCH:
		_start_slide()
		return
	_update_crouch(cmd.has(PlayerCommand.CROUCH))
	sprinting = cmd.has(PlayerCommand.SPRINT) and cmd.move.length() > 0.55 and not aiming and not crouching and not arms.busy()

	if pressed & PlayerCommand.JUMP:
		if _try_vault(wish, cmd.yaw):
			return
		if _air_time < COYOTE and not crouching:
			velocity.y = JUMP_SPEED
			_air_time = COYOTE
			_leapt = 0.25
			grounded = false
		elif not grounded and _flips > 0: # a second press leaps again
			_flips -= 1
			velocity.y = FLIP_SPEED
			if wish.length() > 0.2:
				var pace := maxf(Vector2(velocity.x, velocity.z).length(), WALK)
				velocity.x = wish.x * pace
				velocity.z = wish.z * pace
			_enter(State.FLIP)
		elif not grounded: # and a third opens the wing
			_open_wing(wish, cmd.yaw)
			return
	if pressed & PlayerCommand.FLY:
		_open_wing(wish, cmd.yaw, true)
		return
	if pressed & PlayerCommand.RIDE and ride_wait <= 0.0:
		_mount()
		return
	if grounded:
		if cmd.slot >= PlayerCommand.EMOTES and wish.length() < 0.1 and not crouching:
			arms.step = clampi(cmd.slot - PlayerCommand.EMOTES, 0, 3)
			_enter(State.EMOTE)
			return
		if _on_pad():
			return
	if not grounded and pressed & PlayerCommand.MELEE and position.y - _floor_below() > 2.2:
		_drop_from = position.y
		velocity = Vector3(velocity.x * 0.35, 2.5, velocity.z * 0.35)
		_enter(State.PLUNGE)
		return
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
	if chill > 0.0:
		speed *= 0.6
	if haste > 0.0:
		speed *= 1.35
	var target := wish * speed
	var flat := Vector3(velocity.x, 0, velocity.z)
	if not grounded and flat.length() > speed: # leaps keep the speed they started with
		target = wish * flat.length()
	var rate := 9.0 if not grounded else (22.0 if wish.length() > 0.05 else 26.0) # a little weight in starts and stops
	if grounded and arms.action == "swing": # step into the blow, up to whoever is in the way
		var t := arms.progress()
		var drive: float = LUNGE[arms.step] * smoothstep(0.08, 0.22, t) * (1.0 - smoothstep(0.46, 0.60, t))
		var ahead := Basis(Vector3.UP, cmd.yaw) * Vector3.FORWARD
		target = wish * 1.4 + (ahead * drive if arms.combat == null or not arms.combat.close_ahead(self, ahead) else Vector3.ZERO)
		rate = 48.0
	flat = flat.move_toward(target, rate * delta)
	velocity.x = flat.x
	velocity.z = flat.z
	if not grounded:
		velocity.y -= GRAVITY * delta
	_turn(cmd, flat, delta)

	var fall := -velocity.y
	var was_air := state == State.AIR or state == State.FLIP
	move_and_slide()
	if is_on_floor():
		if was_air:
			landing_speed = fall
		_enter(State.GROUND)
	elif (_air_time > COYOTE or velocity.y > 1.0) and (state != State.FLIP or _state_time > FLIP_TIME):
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
	sprinting = cmd.has(PlayerCommand.SPRINT) and cmd.move.length() > 0.55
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
	if aiming or arms.raised > 0.0:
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


## Where shots start: the shoulder pivot the camera also turns about, so the
## crosshair and the bullet agree without the motor knowing about a camera.
func eye() -> Vector3:
	var h := 1.12 if crouching or state == State.DODGE or state == State.SLIDE else (1.45 if aiming else 1.85)
	return global_position + Vector3.UP * h + Basis(Vector3.UP, command.yaw).x * (0.48 if aiming else 0.35)


func height() -> float:
	return _shape.height


## Rolling through a blow is safe for most of the roll.
func untouchable() -> bool:
	return (state == State.DODGE and _state_time > 0.04 and _state_time < 0.46) or state == State.KNOCK or state == State.VAULT or ward > 0.0


func airborne() -> bool:
	return state in [State.AIR, State.GLIDE, State.FLIP]


func _floor_below(from := 0.2) -> float:
	var hit := get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(global_position + Vector3.UP * from, global_position + Vector3.DOWN * 60.0, 1))
	return hit.position.y if not hit.is_empty() else -1000.0


func _start_slide() -> void:
	slide_dir = Vector3(velocity.x, 0, velocity.z).normalized()
	facing = _yaw_of(slide_dir)
	_set_height(CROUCH_HEIGHT)
	velocity = slide_dir * SLIDE_SPEED
	_enter(State.SLIDE)


func _tick_slide(cmd: PlayerCommand, pressed: int, delta: float) -> void:
	aiming = cmd.has(PlayerCommand.AIM)
	var t := _state_time / SLIDE_TIME
	# Downhill feeds a slide, uphill eats it.
	var fall := get_floor_normal().dot(slide_dir) if is_on_floor() else 0.0
	var speed := Vector2(velocity.x, velocity.z).length()
	speed += (fall * 16.0 - lerpf(3.0, 11.0, t)) * delta
	velocity.x = slide_dir.x * speed
	velocity.z = slide_dir.z * speed
	velocity.y -= GRAVITY * delta
	move_and_slide()
	if pressed & PlayerCommand.JUMP:
		_update_crouch(false)
		if not crouching:
			velocity.y = JUMP_SPEED
			_air_time = COYOTE
			slid_out.emit()
			_enter(State.AIR)
	elif speed < 3.2 or (t >= 1.0 and fall < 0.12) or (_state_time > 0.15 and not is_on_floor() and _state_time > 0.5) or is_on_wall():
		crouching = true
		_update_crouch(false)
		slid_out.emit()
		_enter(State.GROUND if is_on_floor() else State.AIR)


func _open_wing(wish: Vector3, yaw: float, off_ground := false) -> void:
	var dir := wish.normalized() if wish.length() > 0.2 else Basis(Vector3.UP, yaw) * Vector3.FORWARD
	if wing < BURST_COST and off_ground and is_on_floor():
		return # nothing left to lift off with yet
	if wing >= BURST_COST:
		wing -= BURST_COST
		_leapt = 0.25
		velocity = dir * maxf(Vector2(velocity.x, velocity.z).length(), 6.5) + Vector3.UP * BURST_SPEED
		burst.emit()
	facing = _yaw_of(dir)
	_set_height(STAND_HEIGHT)
	_enter(State.GLIDE)


func _tick_glide(cmd: PlayerCommand, wish: Vector3, pressed: int, delta: float) -> void:
	aiming = cmd.has(PlayerCommand.AIM)
	sprinting = false
	crouching = false
	var ahead := Basis(Vector3.UP, facing) * Vector3.FORWARD
	if wish.length() > 0.1 and not aiming:
		var turn := wrapf(_yaw_of(wish) - facing, -PI, PI)
		facing += clampf(turn, -1.0, 1.0) * 2.3 * delta
		bank = lerpf(bank, clampf(turn, -1.0, 1.0) * 0.55, 1.0 - exp(-4.0 * delta))
	else:
		bank = lerpf(bank, 0.0, 1.0 - exp(-4.0 * delta))
		if aiming:
			facing = lerp_angle(facing, cmd.yaw, 1.0 - exp(-10.0 * delta))
	var rising := velocity.y > 0.0
	var speed := GLIDE_SPEED * (0.42 if aiming else (0.55 + 0.45 * clampf(wish.length(), 0.0, 1.0)))
	var flat := Vector3(velocity.x, 0, velocity.z).lerp(ahead * speed, 1.0 - exp(-2.4 * delta))
	var fall := velocity.y - GRAVITY * delta
	if cmd.buttons & (PlayerCommand.FLY | PlayerCommand.JUMP) and _state_time > 0.35 and wing > 0.0 and not aiming:
		wing = maxf(wing - CLIMB_COST * delta, 0.0)
		fall = lerpf(velocity.y, CLIMB_SPEED, 1.0 - exp(-4.0 * delta))
	elif not rising: # the wing bites
		fall = lerpf(velocity.y, -GLIDE_FALL * (0.55 if aiming else 1.0), 1.0 - exp(-5.0 * delta))
	velocity = Vector3(flat.x, fall, flat.z)
	move_and_slide()
	if is_on_floor() and _state_time > 0.2:
		landing_speed = 2.5
		bank = 0.0
		_enter(State.GROUND)
	elif pressed & PlayerCommand.MELEE:
		_drop_from = position.y
		_enter(State.PLUNGE)
	elif pressed & PlayerCommand.RIDE and ride_wait <= 0.0:
		bank = 0.0
		_mount()
	elif pressed & PlayerCommand.CROUCH and _state_time > 0.25:
		_air_time = COYOTE
		_enter(State.AIR)


func _tick_plunge(delta: float) -> void:
	velocity = velocity.lerp(Vector3(velocity.x * 0.6, -PLUNGE_SPEED, velocity.z * 0.6), 1.0 - exp(-7.0 * delta))
	move_and_slide()
	if is_on_floor():
		landing_speed = 9.0
		arms.slam(clampf((_drop_from - position.y) / 9.0, 0.35, 1.6))
		landed_hard.emit(position)
		_enter(State.GROUND)


## Thrown off the feet by something heavy.
func knock(push: Vector3) -> void:
	if not vitals.alive or untouchable():
		return
	_knock = push
	if state == State.RIDE:
		mounted.emit(false)
		ride_wait = RIDE_WAIT
	velocity = push
	facing = _yaw_of(-push * Vector3(1, 0, 1)) if Vector2(push.x, push.z).length() > 0.1 else facing
	_set_height(CROUCH_HEIGHT)
	_enter(State.KNOCK)
	_state_time = 0.0


func _tick_knock(delta: float) -> void:
	aiming = false
	sprinting = false
	velocity.y -= GRAVITY * delta
	var flat := Vector3(velocity.x, 0, velocity.z).move_toward(Vector3.ZERO, (4.0 if not is_on_floor() else 13.0) * delta)
	velocity = Vector3(flat.x, velocity.y, flat.z)
	move_and_slide()
	if _state_time > KNOCK_TIME and is_on_floor():
		crouching = true
		_update_crouch(false)
		_enter(State.GROUND)


# ---- the hover board -----------------------------------------------------------------

func _mount() -> void:
	crouching = true
	_update_crouch(false)
	if crouching: # no room to stand on it
		return
	velocity.y = maxf(velocity.y, 3.0)
	_leapt = 0.15
	mounted.emit(true)
	_enter(State.RIDE)


## Skims land and water alike, drifts in turns, and can be shot from.
func _tick_ride(cmd: PlayerCommand, wish: Vector3, pressed: int, delta: float) -> void:
	_leapt = maxf(_leapt - delta, 0.0)
	aiming = cmd.has(PlayerCommand.AIM)
	sprinting = false
	if pressed & (PlayerCommand.RIDE | PlayerCommand.CROUCH) or pressed & PlayerCommand.FLY:
		mounted.emit(false)
		if pressed & PlayerCommand.FLY:
			_open_wing(wish, cmd.yaw)
		else:
			_air_time = COYOTE
			_enter(State.AIR)
		return
	var speed := RIDE_SPEED * (1.25 if haste > 0.0 else 1.0) * (0.55 if aiming or arms.busy() else 1.0) * (0.6 if chill > 0.0 else 1.0)
	var flat := Vector3(velocity.x, 0, velocity.z).move_toward(wish * speed, (15.0 if wish.length() > 0.05 else 9.0) * delta)
	var gap := position.y - maxf(_floor_below(1.5), water_level) - RIDE_HEIGHT
	velocity = Vector3(flat.x, velocity.y - GRAVITY * delta, flat.z)
	if gap < 0.35 and _leapt <= 0.0:
		velocity.y = clampf(-gap * 14.0, -6.0, 10.0)
		if pressed & PlayerCommand.JUMP:
			velocity.y = 8.6
			_leapt = 0.3
		elif _on_pad():
			mounted.emit(false)
			return
	_turn(cmd, flat, delta)
	move_and_slide()


func _on_pad() -> bool:
	for at in pads:
		if absf(global_position.y - at.y) < 1.2 and Vector2(global_position.x - at.x, global_position.z - at.z).length() < PAD_REACH:
			velocity.y = PAD_SPEED
			wing = 1.0
			_leapt = 0.3
			_air_time = COYOTE
			launched.emit()
			_enter(State.AIR)
			return true
	return false


func _tick_emote(cmd: PlayerCommand, delta: float) -> void:
	aiming = false
	sprinting = false
	velocity = Vector3(0, velocity.y - GRAVITY * delta, 0)
	move_and_slide()
	if cmd.buttons or cmd.move.length() > 0.1 or vitals.last_hurt < 0.1 or not is_on_floor():
		_enter(State.GROUND if is_on_floor() else State.AIR)
	elif arms.step in [0, 2] and _state_time > 1.7:
		_enter(State.GROUND)
