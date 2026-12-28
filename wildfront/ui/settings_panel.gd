class_name SettingsPanel
extends PanelContainer

signal closed
signal edit_controls


func _ready() -> void:
	anchor_left = 0.5
	anchor_right = 0.5
	anchor_top = 0.05
	anchor_bottom = 0.95
	offset_left = -520
	offset_right = 520
	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 14)
	scroll.add_child(list)
	list.add_child(UiTheme.label("Settings", 40))

	list.add_child(UiTheme.label("GAME", 18, UiTheme.ACCENT))
	_choice(list, "Difficulty", "difficulty", ["Easy", "Normal", "Hard"], [0, 1, 2])
	_slider(list, "Volume", "volume", 0.0, 1.0)
	_slider(list, "Music", "music", 0.0, 1.0)
	_slider(list, "Screen shake", "screen_shake", 0.0, 1.0)
	list.add_child(UiTheme.label("GRAPHICS", 18, UiTheme.ACCENT))
	var names: Array[String] = ["Auto (%s)" % Graphics.NAMES[maxi(Graphics.recommended() - Graphics.drop, 0)]]
	names.append_array(Graphics.NAMES)
	_choice(list, "Quality", "graphics_preset", names, [-1, 0, 1, 2, 3])
	_choice(list, "Frame-rate limit", "fps_limit", ["30", "45", "60", "90", "120"], [30, 45, 60, 90, 120])
	_toggle(list, "Dynamic resolution", "dynamic_resolution")
	_toggle(list, "Battery saver (Low, 30 FPS)", "battery_saver")

	list.add_child(UiTheme.label("CONTROLS", 18, UiTheme.ACCENT))
	_slider(list, "Camera sensitivity", "camera_sensitivity", 0.2, 3.0)
	_slider(list, "Aim sensitivity", "aim_sensitivity", 0.1, 2.0)
	_toggle(list, "Invert vertical look", "invert_y")
	_toggle(list, "Aim assist (touch and gamepad)", "aim_assist")
	_toggle(list, "Tilt the phone to aim", "gyro")
	_toggle(list, "Run by pushing the stick further", "auto_sprint")
	_slider(list, "Button size", "controls_scale", 0.7, 1.5)
	_slider(list, "Button opacity", "controls_opacity", 0.2, 1.0)
	list.add_child(UiTheme.button("Move buttons…", func() -> void: edit_controls.emit()))
	list.add_child(UiTheme.button("Done", _close))


func _close() -> void:
	Settings.save()
	closed.emit()


func _row(list: Control, text: String, control: Control) -> void:
	var row := HBoxContainer.new()
	row.custom_minimum_size.y = 56
	var l := UiTheme.label(text)
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	l.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	control.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	row.add_child(l)
	row.add_child(control)
	list.add_child(row)


func _choice(list: Control, text: String, key: String, names: Array[String], values: Array) -> void:
	var box := OptionButton.new()
	box.custom_minimum_size = Vector2(300, 54)
	for n in names:
		box.add_item(n)
	box.selected = values.find(Settings.get_value(key))
	box.item_selected.connect(func(i: int) -> void: Settings.set_value(key, values[i]))
	_row(list, text, box)


func _toggle(list: Control, text: String, key: String) -> void:
	var box := CheckButton.new()
	box.button_pressed = Settings.get_value(key)
	box.toggled.connect(func(on: bool) -> void: Settings.set_value(key, on))
	_row(list, text, box)


func _slider(list: Control, text: String, key: String, low: float, high: float) -> void:
	var box := HSlider.new()
	box.custom_minimum_size = Vector2(380, 44)
	box.min_value = low
	box.max_value = high
	box.step = 0.05
	box.value = Settings.get_value(key)
	box.value_changed.connect(func(v: float) -> void: Settings.set_value(key, v))
	_row(list, text, box)
