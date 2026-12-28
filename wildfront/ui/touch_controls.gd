class_name TouchControls
extends Control
## Multi-touch controls: floating stick on the left, look area on the right,
## movable buttons on top. In edit mode the same buttons are dragged instead.

signal pause_pressed

const STICK_RADIUS := 95.0
const LOOK_SPEED := 0.0042 # radians per canvas unit
# id: [default position (normalized), radius, label]
const BUTTONS := {
	"jump": [Vector2(0.925, 0.80), 58.0, "JUMP"],
	"dodge": [Vector2(0.835, 0.88), 48.0, "DODGE"],
	"crouch": [Vector2(0.755, 0.90), 44.0, "CROUCH"],
	"aim": [Vector2(0.935, 0.54), 52.0, "AIM"],
	"sprint": [Vector2(0.055, 0.42), 46.0, "SPRINT"],
	"pause": [Vector2(0.965, 0.08), 32.0, "II"],
}

var editing := false:
	set(value):
		editing = value
		_release_all()
		queue_redraw()

var _touches := {} # finger -> "stick", "look" or a button id
var _stick_origin := Vector2.ZERO
var _stick_at := Vector2.ZERO
var _sprint := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	Settings.changed.connect(func(_key: String) -> void: queue_redraw())
	visibility_changed.connect(_release_all)


func button_position(id: String) -> Vector2:
	var saved = Settings.get_value("controls_layout").get(id)
	var at: Vector2 = BUTTONS[id][0]
	if saved is Array and saved.size() == 2:
		at = Vector2(float(saved[0]), float(saved[1])).clamp(Vector2.ZERO, Vector2.ONE)
	return at * size


func button_radius(id: String) -> float:
	return BUTTONS[id][1] * Settings.get_value("controls_scale")


func reset_layout() -> void:
	Settings.set_value("controls_layout", {})


func _input(event: InputEvent) -> void:
	if not is_visible_in_tree() or not (editing or InputHub.enabled):
		return
	if event is InputEventScreenTouch:
		if event.pressed:
			_begin(event.index, event.position)
		else:
			_end(event.index)
	elif event is InputEventScreenDrag:
		_drag(event.index, event.position, event.relative)


func _begin(finger: int, at: Vector2) -> void:
	var hit := _button_at(at)
	if hit != "":
		_touches[finger] = hit
		if not editing:
			_press(hit)
	elif not editing:
		if at.x < size.x * 0.42 and not _touches.values().has("stick"):
			_touches[finger] = "stick"
			_stick_origin = at
			_stick_at = at
		elif at.x >= size.x * 0.42:
			_touches[finger] = "look"
	queue_redraw()


func _drag(finger: int, at: Vector2, relative: Vector2) -> void:
	var role: String = _touches.get(finger, "")
	if role == "":
		return
	if editing:
		var layout: Dictionary = Settings.get_value("controls_layout").duplicate()
		var p := (at / size).clamp(Vector2(0.03, 0.05), Vector2(0.97, 0.95))
		layout[role] = [p.x, p.y]
		Settings.set_value("controls_layout", layout)
	elif role == "stick":
		_stick_at = _stick_origin + (at - _stick_origin).limit_length(STICK_RADIUS)
		var v := (_stick_at - _stick_origin) / STICK_RADIUS
		InputHub.touch_move = Vector2(v.x, -v.y) if v.length() > 0.12 else Vector2.ZERO
		queue_redraw()
	elif role != "pause":
		# Dragging off any action button still turns the camera.
		InputHub.look(relative * LOOK_SPEED)


func _end(finger: int) -> void:
	var role: String = _touches.get(finger, "")
	_touches.erase(finger)
	if editing:
		return
	match role:
		"stick":
			InputHub.touch_move = Vector2.ZERO
			_sprint = false
			_sync_sprint()
		"jump":
			InputHub.touch_buttons &= ~PlayerCommand.JUMP
		"dodge":
			InputHub.touch_buttons &= ~PlayerCommand.DODGE
	queue_redraw()


func _press(id: String) -> void:
	match id:
		"jump":
			InputHub.press(PlayerCommand.JUMP)
			InputHub.touch_buttons |= PlayerCommand.JUMP
		"dodge":
			InputHub.press(PlayerCommand.DODGE)
			InputHub.touch_buttons |= PlayerCommand.DODGE
		"crouch":
			InputHub.crouch = not InputHub.crouch
		"aim":
			InputHub.aim = not InputHub.aim
		"sprint":
			_sprint = not _sprint
			_sync_sprint()
		"pause":
			pause_pressed.emit()


func _sync_sprint() -> void:
	if _sprint:
		InputHub.touch_buttons |= PlayerCommand.SPRINT
	else:
		InputHub.touch_buttons &= ~PlayerCommand.SPRINT


func _release_all() -> void:
	_touches.clear()
	_sprint = false
	InputHub.touch_move = Vector2.ZERO
	InputHub.touch_buttons = 0


func _button_at(at: Vector2) -> String:
	var best := ""
	var nearest := INF
	for id in BUTTONS:
		var d := button_position(id).distance_to(at)
		if d < button_radius(id) * 1.2 and d < nearest:
			best = id
			nearest = d
	return best


func _active(id: String) -> bool:
	return (id == "crouch" and InputHub.crouch) or (id == "aim" and InputHub.aim) \
			or (id == "sprint" and _sprint) or _touches.values().has(id)


func _draw() -> void:
	var alpha: float = 1.0 if editing else Settings.get_value("controls_opacity")
	var font := get_theme_default_font()
	for id in BUTTONS:
		var at := button_position(id)
		var r := button_radius(id)
		var on := _active(id)
		var line := Color(UiTheme.ACCENT if on or editing else UiTheme.TEXT, alpha)
		draw_circle(at, r, Color(UiTheme.INK, 0.42 * alpha))
		draw_arc(at, r, 0, TAU, 48, line, 2.0, true)
		var fs := int(clampf(r * 0.34, 12, 26))
		var text: String = BUTTONS[id][2]
		var w := font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		draw_string(font, at + Vector2(-w / 2, fs * 0.36), text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, line)
	if editing:
		return
	var held := _touches.values().has("stick")
	var origin := _stick_origin if held else size * Vector2(0.135, 0.74)
	draw_arc(origin, STICK_RADIUS, 0, TAU, 64, Color(UiTheme.TEXT, 0.35 * alpha), 2.0, true)
	draw_circle(_stick_at if held else origin, 38.0, Color(UiTheme.TEXT, (0.55 if held else 0.25) * alpha))
