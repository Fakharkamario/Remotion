extends Node
## Merges touch, keyboard/mouse and gamepad into one PlayerCommand per tick.

const PITCH_LIMIT := 1.35
const KEYS := {
	KEY_SPACE: PlayerCommand.JUMP, KEY_SHIFT: PlayerCommand.SPRINT, KEY_ALT: PlayerCommand.DODGE,
}
const PAD := {
	JOY_BUTTON_A: PlayerCommand.JUMP, JOY_BUTTON_B: PlayerCommand.DODGE,
	JOY_BUTTON_LEFT_STICK: PlayerCommand.SPRINT,
}

var enabled := false:
	set(value):
		enabled = value
		reset()
var yaw := 0.0
var pitch := -0.12

# Written by the touch overlay.
var touch_move := Vector2.ZERO
var touch_buttons := 0

var crouch := false
var aim := false
var _pulses := 0 # presses shorter than a physics tick still count once
var _tick := 0


func reset() -> void:
	touch_move = Vector2.ZERO
	touch_buttons = 0
	_pulses = 0
	crouch = false
	aim = false


func press(button: int) -> void:
	_pulses |= button


func look(radians: Vector2) -> void:
	var s: float = Settings.get_value("aim_sensitivity" if aim else "camera_sensitivity")
	yaw = wrapf(yaw - radians.x * s, -PI, PI)
	var dy := radians.y * s * (-1.0 if Settings.get_value("invert_y") else 1.0)
	pitch = clampf(pitch - dy, -PITCH_LIMIT, PITCH_LIMIT)


func _unhandled_input(event: InputEvent) -> void:
	if not enabled:
		return
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		look(event.relative * 0.0025)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_RIGHT \
			and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		aim = event.pressed
	elif event is InputEventKey and event.pressed and not event.echo:
		if event.physical_keycode == KEY_C:
			crouch = not crouch
		elif KEYS.has(event.physical_keycode):
			press(KEYS[event.physical_keycode])
	elif event is InputEventJoypadButton and event.pressed:
		if event.button_index == JOY_BUTTON_RIGHT_STICK:
			crouch = not crouch
		elif PAD.has(event.button_index):
			press(PAD[event.button_index])


func sample(delta: float) -> PlayerCommand:
	var c := PlayerCommand.new()
	_tick += 1
	c.tick = _tick
	if enabled:
		var move := touch_move
		move.x += float(Input.is_physical_key_pressed(KEY_D)) - float(Input.is_physical_key_pressed(KEY_A))
		move.y += float(Input.is_physical_key_pressed(KEY_W)) - float(Input.is_physical_key_pressed(KEY_S))
		c.buttons = touch_buttons | _pulses
		for key in KEYS:
			if Input.is_physical_key_pressed(key):
				c.buttons |= KEYS[key]
		var pads := Input.get_connected_joypads()
		if not pads.is_empty():
			var id := pads[0]
			var stick := _stick(id, JOY_AXIS_LEFT_X, JOY_AXIS_LEFT_Y)
			move += Vector2(stick.x, -stick.y)
			look(_stick(id, JOY_AXIS_RIGHT_X, JOY_AXIS_RIGHT_Y) * 3.2 * delta)
			for button in PAD:
				if Input.is_joy_button_pressed(id, button):
					c.buttons |= PAD[button]
			if Input.get_joy_axis(id, JOY_AXIS_TRIGGER_LEFT) > 0.4:
				c.buttons |= PlayerCommand.AIM
		if aim:
			c.buttons |= PlayerCommand.AIM
		if crouch:
			c.buttons |= PlayerCommand.CROUCH
		c.move = move.limit_length(1.0)
	_pulses = 0
	c.yaw = yaw
	c.pitch = pitch
	return c


func _stick(id: int, x: JoyAxis, y: JoyAxis) -> Vector2:
	var v := Vector2(Input.get_joy_axis(id, x), Input.get_joy_axis(id, y))
	var length := v.length()
	return Vector2.ZERO if length < 0.15 else v / length * minf((length - 0.15) / 0.8, 1.0)
