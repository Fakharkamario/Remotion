class_name Loading
extends Control
## The cover while a map is prepared: the title, where to, and how far along.

const TIPS := [
	"Jump, then jump again in the air to open the wing.",
	"Tear a machine's canisters off with breaker arrows, then set them alight.",
	"Crouch in tall grass and nobody sees your name.",
	"Slide by crouching while you sprint. You can shoot on the way.",
	"Draw the bow in the air and time slows, as long as your focus lasts.",
	"Against friends, a cloak ends the moment you strike.",
]

var share := 0.0
var _shown := 0.0
var _caption := UiTheme.label("", 24, UiTheme.MUTED)
var _tip := UiTheme.label("", 20, UiTheme.MUTED)


func _init() -> void:
	visible = false
	mouse_filter = Control.MOUSE_FILTER_STOP
	set_anchors_preset(Control.PRESET_FULL_RECT)
	var column := VBoxContainer.new()
	column.set_anchors_preset(Control.PRESET_FULL_RECT)
	column.alignment = BoxContainer.ALIGNMENT_CENTER
	column.add_theme_constant_override("separation", 14)
	add_child(column)
	for label: Label in [UiTheme.label("WILDFRONT", 84), _caption, _tip]:
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		column.add_child(label)


func begin(caption: String) -> void:
	_caption.text = caption if caption != "" else "Loading"
	_tip.text = TIPS.pick_random()
	share = 0.0
	_shown = 0.0
	visible = true


func end() -> void:
	visible = false


func _process(delta: float) -> void:
	if visible:
		_shown = move_toward(_shown, share, maxf(share - _shown, 0.05) * delta * 8.0)
		queue_redraw()


func _draw() -> void:
	var wide := minf(size.x * 0.42, 620.0)
	var bar := Rect2((size.x - wide) / 2.0, size.y * 0.74, wide, 5)
	draw_rect(bar, Color(UiTheme.TEXT, 0.14))
	draw_rect(Rect2(bar.position, Vector2(wide * _shown, 5)), UiTheme.ACCENT)
