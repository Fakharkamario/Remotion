class_name TouchControls
extends Control
## Multi-touch controls: floating stick on the left, look area on the right,
## movable buttons on top. In edit mode the same buttons are dragged instead.

signal pause_pressed

const STICK_RADIUS := 95.0
const LOOK_SPEED := 0.0042 # radians per canvas unit
# id: [default position (normalized), radius, label]
const BUTTONS := {
	"draw": [Vector2(0.865, 0.62), 66.0, "BOW"],
	"melee": [Vector2(0.945, 0.475), 50.0, "SPEAR"],
	"jump": [Vector2(0.940, 0.84), 56.0, "JUMP"],
	"fly": [Vector2(0.952, 0.655), 46.0, "FLY"],
	"dodge": [Vector2(0.858, 0.885), 46.0, "ROLL"],
	"crouch": [Vector2(0.788, 0.90), 40.0, "SLIDE"],
	"ride": [Vector2(0.722, 0.88), 40.0, "BOARD"],
	"aim": [Vector2(0.785, 0.70), 42.0, "AIM"],
	"wheel": [Vector2(0.872, 0.40), 42.0, "ARROWS"],
	"bomb": [Vector2(0.955, 0.31), 40.0, "BOMB"],
	"focus": [Vector2(0.795, 0.50), 42.0, "FOCUS"],
	"scan": [Vector2(0.722, 0.60), 40.0, "SCAN"],
	"heal": [Vector2(0.150, 0.42), 42.0, "HEAL"],
	"sprint": [Vector2(0.055, 0.42), 46.0, "SPRINT"],
	"emote": [Vector2(0.232, 0.42), 32.0, ""],
	"pause": [Vector2(0.965, 0.08), 32.0, "II"],
}

var editing := false:
	set(value):
		editing = value
		_release_all()
		queue_redraw()

## Against friends FOCUS becomes CLOAK, and SCAN appears.
var duel := false:
	set(value):
		duel = value
		queue_redraw()
var _touches := {} # finger -> "stick", "look" or a button id
var _stick_origin := Vector2.ZERO
var _stick_at := Vector2.ZERO
var _sprint := false
var player: Player
var _emoting := 0.0 # seconds the four gestures stay open
var _run := false # stick pushed right through its rim
const GESTURES := ["wave", "dance", "bow", "cheer"]
const HELD := {"fly": PlayerCommand.FLY, "ride": PlayerCommand.RIDE, "jump": PlayerCommand.JUMP, "dodge": PlayerCommand.DODGE, "melee": PlayerCommand.MELEE, "bomb": PlayerCommand.BOMB,
	"heal": PlayerCommand.HEAL, "focus": PlayerCommand.FOCUS, "scan": PlayerCommand.INTERACT}


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	Settings.changed.connect(func(_key: String) -> void: queue_redraw())
	visibility_changed.connect(_release_all)


func _process(delta: float) -> void:
	if is_visible_in_tree():
		_emoting = maxf(_emoting - delta, 0.0)
		queue_redraw() # charge rings move


func _gesture_at(i: int) -> Vector2:
	return button_position("emote") + Vector2(84.0 * (i + 1), -8.0)


func map_centre() -> Vector2: # where the round map is drawn
	return Vector2(size.x - 202, 116)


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
	if not editing:
		if (get_parent().get_node_or_null("Hud") as Hud) != null:
			var hud: Hud = get_parent().get_node("Hud")
			if hud.big_map or at.distance_to(map_centre()) < 90.0:
				hud.big_map = not hud.big_map
				_touches[finger] = "map"
				return
		if _emoting > 0.0:
			for i in 4:
				if at.distance_to(_gesture_at(i)) < 42.0:
					InputHub.slot = PlayerCommand.EMOTES + i
					_emoting = 0.0
					_touches[finger] = "map"
					return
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
		var pushed := at.distance_to(_stick_origin) > STICK_RADIUS * (1.15 if _run else 1.4) # further out than the rim: run
		if Settings.get_value("auto_sprint") and pushed != _run:
			_run = pushed
			_sync_sprint()
		queue_redraw()
	elif role != "pause" and role != "map":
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
			_run = false
			_sync_sprint()
		"draw": # letting go looses the arrow
			InputHub.touch_buttons &= ~(PlayerCommand.FIRE | PlayerCommand.AIM)
		"wheel":
			InputHub.open_wheel(false)
		_:
			InputHub.touch_buttons &= ~int(HELD.get(role, 0))
	queue_redraw()


func _press(id: String) -> void:
	if HELD.has(id):
		InputHub.press(HELD[id])
		InputHub.touch_buttons |= HELD[id]
	match id:
		"draw":
			InputHub.touch_buttons |= PlayerCommand.FIRE | PlayerCommand.AIM
		"wheel":
			InputHub.open_wheel(true)
		"crouch":
			InputHub.crouch = not InputHub.crouch
		"aim":
			InputHub.aim = not InputHub.aim
		"sprint":
			_sprint = not _sprint
			_sync_sprint()
		"emote":
			_emoting = 0.0 if _emoting > 0.0 else 4.0
		"pause":
			pause_pressed.emit()


func _sync_sprint() -> void:
	if _sprint or _run:
		InputHub.touch_buttons |= PlayerCommand.SPRINT
	else:
		InputHub.touch_buttons &= ~PlayerCommand.SPRINT


func _release_all() -> void:
	_touches.clear()
	_sprint = false
	_run = false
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
			or (id == "sprint" and (_sprint or _run)) or _touches.values().has(id)


func _draw() -> void:
	var alpha: float = 1.0 if editing else Settings.get_value("controls_opacity")
	var font := get_theme_default_font()
	for id in BUTTONS:
		var at := button_position(id)
		var r := button_radius(id)
		var on := _active(id)
		var line := Color(UiTheme.ACCENT if on or editing else UiTheme.TEXT, alpha)
		draw_circle(at, r, Color(UiTheme.INK, (0.62 if on else 0.44) * alpha))
		draw_arc(at, r, 0, TAU, 48, Color(line, line.a * 0.55), 2.0, true)
		var charge := _charge(id)
		if charge >= 0.0:
			draw_arc(at, r, -PI / 2, -PI / 2 + TAU * charge, 48, Color(0.40, 0.78, 1.0, alpha) if id == "fly" else Color(0.70, 0.48, 1.0, alpha), 4.0, true)
		var text: String = "CLOAK" if id == "focus" and duel else BUTTONS[id][2]
		var lift := r * 0.16 if text != "" else 0.0
		_glyph("cloak" if id == "focus" and duel else id, at + Vector2(0, -lift), r * 0.46, line)
		if text != "":
			var fs := int(clampf(r * 0.27, 12, 18))
			var w := font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
			draw_string_outline(font, at + Vector2(-w / 2, r * 0.70), text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, 4, Color(0, 0, 0, 0.5 * alpha))
			draw_string(font, at + Vector2(-w / 2, r * 0.70), text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, line)
	if _emoting > 0.0 and not editing:
		for i in 4:
			var at := _gesture_at(i)
			draw_circle(at, 38.0, Color(UiTheme.INK, 0.62))
			var w := font.get_string_size(GESTURES[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 18).x
			draw_string(font, at + Vector2(-w / 2, 6), GESTURES[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 18, UiTheme.TEXT)
	if editing:
		return
	var held := _touches.values().has("stick")
	var origin := _stick_origin if held else size * Vector2(0.135, 0.74)
	draw_arc(origin, STICK_RADIUS, 0, TAU, 64, Color(UiTheme.TEXT, 0.35 * alpha), 2.0, true)
	draw_circle(_stick_at if held else origin, 38.0, Color(UiTheme.TEXT, (0.55 if held else 0.25) * alpha))


func _charge(id: String) -> float:
	if player == null or not is_instance_valid(player):
		return -1.0
	match id:
		"fly":
			return player.wing
		"focus", "scan":
			return player.power if duel or id == "scan" else -1.0
	return -1.0


## Drawn, not typed, so each button is known at a glance.
func _glyph(id: String, at: Vector2, r: float, c: Color) -> void:
	var w := maxf(r * 0.13, 2.0)
	var path := func(points: Array) -> void:
		var p := PackedVector2Array()
		for i in range(0, points.size(), 2):
			p.append(at + Vector2(points[i], points[i + 1]) * r)
		draw_polyline(p, c, w, true)
	match id:
		"draw":
			draw_arc(at + Vector2(-0.55, 0) * r, r * 1.05, -1.05, 1.05, 24, c, w, true)
			path.call([-0.03, -0.9, -0.55, 0.0, -0.03, 0.9])
			path.call([-0.95, 0.0, 0.95, 0.0])
			path.call([0.62, -0.26, 0.95, 0.0, 0.62, 0.26])
		"melee":
			path.call([-0.85, 0.85, 0.40, -0.40])
			path.call([0.30, -0.62, 0.95, -0.95, 0.62, -0.30, 0.30, -0.62])
		"jump":
			path.call([-0.62, 0.05, 0.0, -0.62, 0.62, 0.05])
			path.call([-0.62, 0.68, 0.0, 0.02, 0.62, 0.68])
		"fly":
			draw_arc(at + Vector2(0, 0.15) * r, r * 0.98, PI + 0.12, TAU - 0.12, 28, c, w, true)
			path.call([-0.97, 0.03, 0.97, 0.03])
			path.call([-0.55, 0.05, 0.0, 0.92, 0.55, 0.05])
		"ride":
			path.call([-0.95, 0.12, -0.70, 0.34, 0.62, 0.02, 0.92, -0.30])
			path.call([-0.55, 0.72, 0.45, 0.48])
			path.call([-0.15, 0.05, 0.05, -0.45, 0.35, -0.12])
			draw_circle(at + Vector2(0.10, -0.78) * r, r * 0.16, c)
		"dodge":
			draw_arc(at, r * 0.72, -2.5, 2.2, 28, c, w, true)
			path.call([-0.95, -0.55, -0.57, -0.43, -0.50, -0.82])
		"crouch":
			path.call([-0.62, -0.55, 0.0, 0.05, 0.62, -0.55])
			path.call([-0.80, 0.55, 0.80, 0.55])
		"aim":
			draw_arc(at, r * 0.60, 0, TAU, 32, c, w, true)
			for d: Vector2 in [Vector2.UP, Vector2.DOWN, Vector2.LEFT, Vector2.RIGHT]:
				draw_line(at + d * r * 0.36, at + d * r * 0.95, c, w, true)
		"wheel":
			for d: Vector2 in [Vector2(0, -0.62), Vector2(0.62, 0), Vector2(0, 0.62), Vector2(-0.62, 0)]:
				var q := Hud.diamond(at + d * r, r * 0.28)
				draw_polyline(q + PackedVector2Array([q[0]]), c, w * 0.8, true)
		"bomb":
			draw_arc(at + Vector2(-0.1, 0.2) * r, r * 0.58, 0, TAU, 28, c, w, true)
			path.call([0.32, -0.22, 0.60, -0.55, 0.90, -0.50])
		"focus", "cloak":
			path.call([-0.95, 0.0, -0.50, -0.42, 0.0, -0.56, 0.50, -0.42, 0.95, 0.0, 0.50, 0.42, 0.0, 0.56, -0.50, 0.42, -0.95, 0.0])
			draw_circle(at, r * 0.22, c)
			if id == "cloak":
				path.call([-0.72, 0.78, 0.72, -0.78])
		"scan":
			draw_circle(at, r * 0.16, c)
			for k: float in [0.50, 0.92]:
				draw_arc(at, r * k, -0.75, 0.75, 16, c, w, true)
				draw_arc(at, r * k, PI - 0.75, PI + 0.75, 16, c, w, true)
		"heal":
			path.call([0.0, -0.75, 0.0, 0.75])
			path.call([-0.75, 0.0, 0.75, 0.0])
		"sprint":
			path.call([-0.60, -0.60, 0.0, 0.0, -0.60, 0.60])
			path.call([0.05, -0.60, 0.65, 0.0, 0.05, 0.60])
		"emote":
			draw_arc(at, r * 1.05, 0, TAU, 28, c, w, true)
			draw_arc(at, r * 0.58, 0.4, PI - 0.4, 14, c, w, true)
			for x: float in [-0.36, 0.36]:
				draw_circle(at + Vector2(x, -0.26) * r, r * 0.12, c)
		"pause":
			path.call([-0.35, -0.65, -0.35, 0.65])
			path.call([0.35, -0.65, 0.35, 0.65])
