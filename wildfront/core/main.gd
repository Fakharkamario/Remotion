class_name Main
extends Node
## Owns the flow between menu, play and pause. All share one live world.

enum Mode { MENU, PLAYING, PAUSED }

var mode := Mode.MENU
var world := World.new()
var player := Player.new()
var rig := SurvivorRig.new()
var camera := CameraRig.new()
var touch := TouchControls.new()

var _menu_camera := Camera3D.new()
var _ui := Control.new()
var _menu: Control
var _pause: Control
var _settings: SettingsPanel
var _edit_bar: Control
var _fade := ColorRect.new()
var _time := 0.0
var _blur := ColorRect.new()
var _grade := ColorRect.new()


func _ready() -> void:
	get_tree().auto_accept_quit = true
	get_tree().quit_on_go_back = false
	add_child(world)
	player.water_level = TerrainField.WATER
	player.position = world.spawn_point()
	world.add_child(player)
	rig.player = player
	world.add_child(rig)
	rig.stepped.connect(world.footfall)
	camera.target = player
	world.add_child(camera)
	world.add_child(_menu_camera)
	_menu_camera.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	_menu_camera.far = 1400.0
	_menu_camera.fov = 42.0

	_build_lens()
	var layer := CanvasLayer.new()
	layer.layer = 2
	add_child(layer)
	_ui.set_anchors_preset(Control.PRESET_FULL_RECT)
	_ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_ui.theme = UiTheme.make()
	layer.add_child(_ui)
	_ui.add_child(touch)
	touch.pause_pressed.connect(pause)
	_menu = _build_menu()
	_pause = _build_pause()
	_edit_bar = _build_edit_bar()
	_fade.color = UiTheme.INK
	_fade.set_anchors_preset(Control.PRESET_FULL_RECT)
	_fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_ui.add_child(_fade)
	show_menu()


func _build_lens() -> void:
	var lens := CanvasLayer.new()
	add_child(lens)
	for pair in [[_blur, "blur"], [_grade, "grade"]]:
		var m := ShaderMaterial.new()
		m.shader = load("res://world/shaders/%s.gdshader" % pair[1])
		pair[0].material = m
		pair[0].set_anchors_preset(Control.PRESET_FULL_RECT)
		pair[0].mouse_filter = Control.MOUSE_FILTER_IGNORE
		lens.add_child(pair[0])


func show_menu() -> void:
	_set_mode(Mode.MENU)
	player.position = world.spawn_point()
	player.velocity = Vector3.ZERO
	player.facing = -0.33
	player.reset_physics_interpolation()
	_fade_in()


func play() -> void:
	_set_mode(Mode.PLAYING)
	InputHub.yaw = player.facing
	InputHub.pitch = -0.12
	camera.snap()
	_fade_in()


func pause() -> void:
	if mode == Mode.PLAYING:
		_set_mode(Mode.PAUSED)


func resume() -> void:
	_set_mode(Mode.PLAYING)


func uses_touch() -> bool:
	return DisplayServer.is_touchscreen_available() or "--touch" in OS.get_cmdline_user_args()


func _set_mode(next: Mode) -> void:
	mode = next
	InputHub.enabled = mode == Mode.PLAYING
	get_tree().paused = false
	world.process_mode = Node.PROCESS_MODE_DISABLED if mode == Mode.PAUSED else Node.PROCESS_MODE_INHERIT
	_menu.visible = mode == Mode.MENU
	_pause.visible = mode == Mode.PAUSED
	touch.visible = mode == Mode.PLAYING and uses_touch()
	(_menu_camera if mode == Mode.MENU else camera.camera).make_current()
	if DisplayServer.get_name() != "headless":
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if mode == Mode.PLAYING and not uses_touch() else Input.MOUSE_MODE_VISIBLE


func _process(delta: float) -> void:
	_time += delta
	_grade.visible = world.stage >= World.Stage.FILM
	_blur.visible = mode == Mode.PLAYING and Graphics.active >= 2 and camera.swing.length() > 0.004
	if _blur.visible: # copying the screen costs time, so only while it shows
		_blur.material.set_shader_parameter("swing", camera.swing)
	world.track(get_viewport().get_camera_3d().global_position, rig.global_position)
	if mode == Mode.MENU:
		# Slow drift that keeps the survivor on the right and the lake behind.
		var focus := world.spawn_point() + Vector3(0, 1.25, 0)
		var a := 0.12 + sin(_time * 0.11) * 0.05
		_menu_camera.position = focus + Vector3(sin(a) * 5.2, 0.15 + sin(_time * 0.17) * 0.05, cos(a) * 5.2)
		var floor_y := world.field.height(_menu_camera.position.x, _menu_camera.position.z) + 0.5
		_menu_camera.position.y = maxf(_menu_camera.position.y, floor_y)
		_menu_camera.look_at(focus)
		_menu_camera.rotate_object_local(Vector3.UP, 0.24)
		_menu_camera.rotate_object_local(Vector3.RIGHT, 0.07)


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST:
		_back()
	elif what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		if _pause != null:
			pause()


func _unhandled_key_input(event: InputEvent) -> void:
	if event.is_pressed() and not event.is_echo() and event.physical_keycode == KEY_ESCAPE:
		_back()


func _back() -> void:
	if touch.editing:
		_finish_edit()
	elif _settings:
		_settings.closed.emit()
	elif mode == Mode.PLAYING:
		pause()
	elif mode == Mode.PAUSED:
		resume()


func _fade_in() -> void:
	_fade.color.a = 1.0
	create_tween().tween_property(_fade, "color:a", 0.0, 0.9).set_ease(Tween.EASE_OUT)


func _build_menu() -> Control:
	var root := _screen(560)
	var column: VBoxContainer = root.get_meta("column")
	column.add_child(UiTheme.label("WILDFRONT", 84))
	column.add_child(UiTheme.label("The world grew back. Hold your ground.", 22, UiTheme.MUTED))
	column.add_child(_gap(26))
	column.add_child(UiTheme.button("Play Solo", play))
	for pending in ["Host Local Game", "Join Local Game", "Character"]:
		var b := UiTheme.button(pending + "   ·   in development", Callable(self, "show_menu"))
		b.disabled = true
		column.add_child(b)
	column.add_child(UiTheme.button("Settings", open_settings))
	column.add_child(UiTheme.button("Exit", func() -> void:
		Settings.save()
		get_tree().quit()))
	return root


func _build_pause() -> Control:
	var root := _screen(560)
	var column: VBoxContainer = root.get_meta("column")
	column.add_child(UiTheme.label("Paused", 56))
	column.add_child(_gap(20))
	column.add_child(UiTheme.button("Resume", resume))
	column.add_child(UiTheme.button("Settings", open_settings))
	column.add_child(UiTheme.button("Leave to menu", show_menu))
	return root


func _screen(width: float) -> Control:
	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var shade := TextureRect.new()
	var gradient := Gradient.new()
	gradient.colors = PackedColorArray([Color(UiTheme.INK, 0.95), Color(UiTheme.INK, 0.0)])
	var texture := GradientTexture2D.new()
	texture.gradient = gradient
	shade.texture = texture
	shade.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	shade.anchor_bottom = 1.0
	shade.anchor_right = 0.62
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(shade)
	var column := VBoxContainer.new()
	column.anchor_bottom = 1.0
	column.offset_left = 90
	column.offset_right = 90 + width
	column.alignment = BoxContainer.ALIGNMENT_CENTER
	column.add_theme_constant_override("separation", 9)
	root.add_child(column)
	root.set_meta("column", column)
	_ui.add_child(root)
	return root


func _gap(h: float) -> Control:
	var c := Control.new()
	c.custom_minimum_size.y = h
	return c


func open_settings() -> void:
	_settings = SettingsPanel.new()
	_settings.closed.connect(close_settings)
	_settings.edit_controls.connect(_begin_edit)
	_ui.add_child(_settings)
	_menu.visible = false
	_pause.visible = false


func close_settings() -> void:
	Settings.save()
	_settings.queue_free()
	_settings = null
	_menu.visible = mode == Mode.MENU
	_pause.visible = mode == Mode.PAUSED


func _build_edit_bar() -> Control:
	var bar := HBoxContainer.new()
	bar.anchor_left = 0.5
	bar.anchor_right = 0.5
	bar.offset_left = -330
	bar.offset_right = 330
	bar.offset_top = 30
	bar.add_theme_constant_override("separation", 16)
	bar.add_child(UiTheme.label("Drag a button to move it"))
	bar.add_child(UiTheme.button("Reset", touch.reset_layout))
	bar.add_child(UiTheme.button("Done", _finish_edit))
	bar.visible = false
	_ui.add_child(bar)
	return bar


func _begin_edit() -> void:
	_settings.visible = false
	_edit_bar.visible = true
	touch.visible = true
	touch.editing = true


func _finish_edit() -> void:
	touch.editing = false
	touch.visible = false
	_edit_bar.visible = false
	_settings.visible = true
	Settings.save()
