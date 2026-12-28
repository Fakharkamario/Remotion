class_name UiTheme
extends RefCounted
## Shared look: warm signal amber on deep green-black, thin type, no chrome.

const INK := Color(0.025, 0.04, 0.04)
const TEXT := Color(0.93, 0.92, 0.87)
const MUTED := Color(0.93, 0.92, 0.87, 0.55)
const ACCENT := Color(1.0, 0.69, 0.33)


static func make() -> Theme:
	var t := Theme.new()
	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Roboto", "Inter", "Noto Sans", "sans-serif"])
	t.default_font = font
	t.default_font_size = 24
	t.set_color("font_color", "Label", TEXT)
	for kind in ["Button", "CheckButton", "OptionButton"]:
		t.set_color("font_color", kind, TEXT)
		t.set_color("font_hover_color", kind, ACCENT)
		t.set_color("font_pressed_color", kind, ACCENT)
		t.set_color("font_hover_pressed_color", kind, ACCENT)
		t.set_color("font_focus_color", kind, ACCENT)
		t.set_color("font_disabled_color", kind, Color(TEXT, 0.28))
		if kind == "CheckButton":
			continue # keep the engine's switch, which shows its state clearly
		t.set_stylebox("normal", kind, _box(Color(TEXT, 0.05), Color(TEXT, 0.0)))
		t.set_stylebox("hover", kind, _box(Color(ACCENT, 0.10), ACCENT))
		t.set_stylebox("pressed", kind, _box(Color(ACCENT, 0.20), ACCENT))
		t.set_stylebox("disabled", kind, _box(Color(TEXT, 0.02), Color(TEXT, 0.0)))
		t.set_stylebox("focus", kind, _box(Color(ACCENT, 0.0), ACCENT))
	t.set_stylebox("panel", "PanelContainer", _box(Color(INK, 0.88), Color(TEXT, 0.0), 28))
	var track := StyleBoxFlat.new()
	track.bg_color = Color(TEXT, 0.18)
	track.content_margin_top = 3
	track.content_margin_bottom = 3
	var fill := track.duplicate()
	fill.bg_color = ACCENT
	t.set_stylebox("slider", "HSlider", track)
	t.set_stylebox("grabber_area", "HSlider", fill)
	t.set_stylebox("grabber_area_highlight", "HSlider", fill)
	return t


static func _box(bg: Color, edge: Color, margin := 14) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = edge
	s.border_width_left = 3
	s.set_content_margin_all(margin)
	s.content_margin_left = margin + 8
	return s


static func label(text: String, size := 24, color := TEXT) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	return l


static func button(text: String, action: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.custom_minimum_size = Vector2(0, 62)
	b.pressed.connect(action)
	return b
