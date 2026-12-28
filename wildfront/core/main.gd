class_name Main
extends Node
## Owns the flow between menu, play and pause. All share one live world.

enum Mode { MENU, PLAYING, PAUSED, RESULTS }

var mode := Mode.MENU
var world: World
var player: Player
var rig: SurvivorRig
var camera: CameraRig
var combat: Combat
var hunts := Hunts.new()
var session := Session.new()
var lobby: Lobby
var hud := Hud.new()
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
var _hunt_list: Control
var _results: Control
var _loading: Label
var _beds := {} # looping ambience
var _fallen := 0.0
var _table: Array = [] # last co-op standings

const SLOW := 0.32 # time while focused
const RESPAWN := 4.5


func _ready() -> void:
	get_tree().auto_accept_quit = true
	get_tree().quit_on_go_back = false
	Sounds.attach(self)
	for bed in ["wind", "rain", "leaves", "birds", "glide"]:
		_beds[bed] = Sounds.loop(self, bed)
	Settings.changed.connect(_on_setting)
	_on_setting("volume")
	_on_setting("difficulty")
	add_child(hunts)
	session.main = self
	add_child(session)
	session.travel.connect(func(id: String, map: String) -> void: hunt(id, map))
	session.closed.connect(_on_closed)
	session.standings.connect(func(list: Array) -> void: _table = list)
	session.wavering.connect(func(on: bool) -> void: hud.tip("Connection lost. Trying again…" if on else "Connected", 12.0 if on else 1.5))
	hunts.message.connect(hud.note)
	hunts.finished.connect(_on_finished)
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
	_ui.add_child(hud)
	_ui.add_child(touch)
	touch.pause_pressed.connect(pause)
	_menu = _build_menu()
	_hunt_list = _build_hunts()
	lobby = Lobby.new(self)
	_ui.add_child(lobby)
	_results = _screen(620)
	_results.visible = false
	_pause = _build_pause()
	_edit_bar = _build_edit_bar()
	_fade.color = UiTheme.INK
	_fade.set_anchors_preset(Control.PRESET_FULL_RECT)
	_fade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_ui.add_child(_fade)
	_loading = UiTheme.label("", 30, UiTheme.MUTED)
	_loading.set_anchors_preset(Control.PRESET_CENTER)
	_loading.grow_horizontal = Control.GROW_DIRECTION_BOTH
	_ui.add_child(_loading)
	open_world("valley")
	show_menu()


## Builds a map with the hunter in it, replacing the current one.
func open_world(map: String) -> void:
	if world and world.map == map:
		return
	hunts.stop()
	if world:
		world.remove_child(_menu_camera)
		remove_child(world)
		world.free()
	world = World.new(map)
	add_child(world)
	move_child(world, 0)
	combat = Combat.new()
	world.add_child(combat)
	player = Player.new()
	player.water_level = TerrainField.WATER if not world.field.snowy else -INF
	player.position = world.spawn_point()
	combat.enlist(player)
	world.add_child(player)
	rig = SurvivorRig.new()
	rig.player = player
	world.add_child(rig)
	rig.stepped.connect(_on_step)
	camera = CameraRig.new()
	camera.target = player
	world.add_child(camera)
	world.add_child(_menu_camera)
	combat.effects.snow = world.field.snowy
	combat.effects.shook.connect(func(at: Vector3, force: float) -> void:
		camera.jolt(at, force * Settings.get_value("screen_shake")))
	combat.effects.pressed.connect(world.press)
	player.burst.connect(func() -> void:
		combat.effects.wingburst(player.global_position)
		Sounds.play("wing", player.global_position, 2.0))
	player.vitals.died.connect(func(_by: Object, _part: String) -> void: _fallen = 0.0)
	hud.friends = session.bodies
	hud.names = session.names
	hud.session = session
	hud.follow(player, hunts, camera.camera)
	hud.map_texture = load(world.field.dir + "map.png")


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
	session.close()
	_set_mode(Mode.MENU)
	hunts.stop()
	combat.authority = true
	combat.clear()
	player.vitals.revive()
	player.position = world.spawn_point()
	player.velocity = Vector3.ZERO
	player.facing = spawn_yaw()
	player.reset_physics_interpolation()
	_fade_in()


func spawn_yaw() -> float:
	return world.field.info.get("spawn_yaw", -0.33)


## Travels to a hunt's map and starts it.
func hunt(id: String, map := "") -> void:
	var to: String = Hunts.LIST[id].map if Hunts.LIST[id].map != "" else (map if map != "" else world.map)
	_hunt_list.visible = false
	_results.visible = false
	lobby.visible = false
	if session.role == Session.Role.HOST:
		session.begin(id, to)
	if world.map != to:
		_loading.text = "Travelling to %s…" % TerrainField.MAPS[to].title
		_fade.color.a = 1.0
		_fade.visible = true
		await get_tree().process_frame
		await get_tree().process_frame
		open_world(to)
		_loading.text = ""
	player.arms.reset()
	combat.clear()
	_place(_approach(id, false, session.me), true)
	play()
	session.enter()
	if not session.guest(): # a guest hears from the host when the hunt starts
		hunts.party = maxi(session.roster.size(), 1)
		hunts.start(id, combat, world.field)


## Hunts begin a short walk from the quarry; on the summit, at the leap.
## Where a hunter starts. After a fall they come back near the fight, not on the summit.
func _approach(id: String, again := false, seat := 1) -> Array:
	var info: Dictionary = Hunts.LIST[id]
	if info.has("duel"):
		return session.spot(seat)
	if info.place == "" or (world.field.snowy and not again):
		return [world.field.spawn + _seat(seat), spawn_yaw()]
	var goal: Vector3 = world.field.places[info.place].at
	var best := world.field.spawn
	for trail in world.field.info.trails: # the trail point about 55 m short of it
		for p in trail:
			var q := Vector2(p[0], p[1])
			if absf(q.distance_to(Vector2(goal.x, goal.z)) - 55.0) < absf(best.distance_to(Vector2(goal.x, goal.z)) - 55.0):
				best = q
	return [best + _seat(seat), atan2(best.x - goal.x, best.y - goal.z)]


## Friends stand beside each other, not inside each other.
func _seat(n: int) -> Vector2:
	return Vector2.from_angle(n * 2.4) * (1.6 if n > 1 else 0.0)


func _place(where: Array, revive := false) -> void:
	_put(world.field.ground(where[0]) + Vector3.UP * 0.1, where[1], revive)


func _put(at: Vector3, yaw: float, revive: bool) -> void:
	player.position = at
	player.velocity = Vector3.ZERO
	player.facing = yaw
	InputHub.yaw = yaw
	player.state = Player.State.AIR
	if revive:
		player.vitals.revive()
	player.reset_physics_interpolation()
	camera.snap()


func _on_finished(won: bool, reward: Dictionary) -> void:
	if session.role == Session.Role.HOST:
		session.finish(won)
	await get_tree().create_timer(2.5).timeout
	if mode != Mode.PLAYING:
		return
	_show_results(won, reward)


func _show_results(won: bool, reward: Dictionary) -> void:
	_set_mode(Mode.RESULTS)
	var column: VBoxContainer = _results.get_meta("column")
	for c in column.get_children():
		c.queue_free()
	var duel: bool = hunts.info.has("duel")
	if duel:
		column.add_child(UiTheme.label("You win!" if won else "%s wins" % (_table[0][0] if _table.size() else "Nobody"), 60, UiTheme.ACCENT if won else UiTheme.TEXT))
		column.add_child(UiTheme.label("%s   ·   %s" % [hunts.info.title, TerrainField.MAPS[world.map].title], 24, UiTheme.MUTED))
	else:
		column.add_child(UiTheme.label("Hunt complete" if won else "The hunt is over", 60))
		column.add_child(UiTheme.label(hunts.info.title, 26, UiTheme.ACCENT))
	column.add_child(_gap(14))
	if duel:
		for i in _table.size():
			var row: Array = _table[i]
			column.add_child(UiTheme.label("%d     %s     %d felled   ·   fell %d×   ·   %d damage" % [i + 1, row[0], row[2], row[3], row[1]], 26, Session.bright(row[4])))
		column.add_child(_gap(8))
	else:
		column.add_child(UiTheme.label("Time   %d:%02d" % [int(reward.time) / 60, int(reward.time) % 60] + ("     new best" if reward.record else ""), 24))
		column.add_child(UiTheme.label("Machines felled   %d" % reward.kills, 24))
	column.add_child(UiTheme.label("Experience   +%d" % reward.xp, 24))
	column.add_child(UiTheme.label(("Level up!   " if reward.rose else "") + "Hunter level %d" % reward.level, 24, UiTheme.ACCENT if reward.rose else UiTheme.TEXT))
	column.add_child(_gap(20))
	var again := hunts.id
	if session.guest():
		column.add_child(UiTheme.label("Waiting for the host to start again…", 21, UiTheme.ACCENT))
	else:
		column.add_child(UiTheme.button("Play again" if duel else "Hunt again", func() -> void: hunt(again, world.map)))
		column.add_child(UiTheme.button("Back to the room" if session.on() else "Choose another hunt", lobby.open_room if session.on() else open_hunts))
	column.add_child(UiTheme.button("Leave to menu", show_menu))


func _on_closed(reason: String) -> void:
	show_menu()
	_menu.visible = false
	lobby.say(reason)


func _on_step(at: Vector3, speed: float) -> void:
	world.footfall(at, speed)
	var kind := "step_snow" if world.field.snowy else ("step_mud" if world.field.cover_at(Vector2(at.x, at.z)).g > 0.7 or world.rain > 0.5 else "step_grass")
	Sounds.play(kind, at, -14.0 + minf(speed, 7.0) * 1.2)


func _on_setting(key: String) -> void:
	if key == "volume":
		AudioServer.set_bus_volume_db(0, linear_to_db(maxf(Settings.get_value("volume"), 0.0001)))
	elif key == "difficulty":
		hunts.difficulty = ["easy", "normal", "hard"][clampi(Settings.get_value("difficulty"), 0, 2)]


## Focus: holding the button, or drawing the bow in the air, slows the world
## while the energy lasts. Solo only; nobody can slow a shared clock.
func _tick_focus(real: float) -> void:
	var want: bool = mode == Mode.PLAYING and not session.on() and player.vitals.alive and hud.focus > 0.0 \
			and (player.command.has(PlayerCommand.FOCUS) or (player.airborne() and player.arms.drawing))
	if hud.focusing and not want or not hud.focusing and want and hud.focus > 0.15:
		hud.focusing = want
		Sounds.ui("focus" if want else "unfocus", -8.0)
	hud.focus = clampf(hud.focus + real * (-0.22 if hud.focusing else 0.11), 0.0, 1.0)
	var pace := 1.0
	if mode == Mode.PLAYING:
		pace = 1.0 if session.on() else 0.12 if InputHub.wheel else (SLOW if hud.focusing else 1.0)
	Engine.time_scale = lerpf(Engine.time_scale, pace, 1.0 - exp(-14.0 * real)) if absf(Engine.time_scale - pace) > 0.01 else pace


func _tick_hunt(delta: float, real: float) -> void:
	hud.wheel = InputHub.wheel
	hud.wheel_at = InputHub.wheel_at
	var boss := hunts.boss()
	camera.fighting = boss != null and boss.global_position.distance_to(player.global_position) < 40.0
	if not player.vitals.alive and not session.on(): # in company the host brings people back
		_fallen += delta
		if _fallen > RESPAWN:
			_fallen = 0.0
			if hunts.info.get("endless", false):
				hunts.finish(false)
			else:
				_place(_approach(hunts.id, true), true)
				player.arms.refill(0.25)
	var glide := player.state == Player.State.GLIDE
	var level := func(bed: String, to: float) -> void:
		var p: AudioStreamPlayer = _beds[bed]
		if to > 0.001 and not p.playing:
			p.play()
		p.volume_db = linear_to_db(maxf(lerpf(db_to_linear(p.volume_db), to, 1.0 - exp(-3.0 * real)), 0.0001))
	level.call("wind", (0.34 if world.field.snowy else 0.14) + (0.35 if glide else 0.0))
	level.call("rain", 0.0 if world.field.snowy else 0.30 * world.rain)
	level.call("leaves", 0.0 if world.field.snowy else 0.13)
	level.call("birds", 0.0 if world.field.snowy else 0.10 * (1.0 - world.rain))
	level.call("glide", 0.22 if glide else 0.0)


func open_hunts() -> void:
	_results.visible = false
	_menu.visible = false
	if mode != Mode.MENU:
		show_menu()
		_menu.visible = false
	_fill_hunts()
	_hunt_list.visible = true


func _build_hunts() -> Control:
	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	var shade := ColorRect.new()
	shade.color = Color(UiTheme.INK, 0.72)
	shade.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.add_child(shade)
	var row := HBoxContainer.new()
	row.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	row.offset_left = 80
	row.offset_right = -80
	row.offset_top = 150
	row.offset_bottom = -110
	row.add_theme_constant_override("separation", 44)
	root.add_child(row)
	root.set_meta("row", row)
	var head := UiTheme.label("Choose your hunt", 44)
	head.position = Vector2(80, 52)
	root.add_child(head)
	var level := UiTheme.label("", 22, UiTheme.ACCENT)
	level.position = Vector2(82, 112)
	root.add_child(level)
	root.set_meta("level", level)
	var back := UiTheme.button("Back", func() -> void:
		_hunt_list.visible = false
		_menu.visible = true)
	back.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	back.position = Vector2(80, -88)
	back.custom_minimum_size.x = 180
	root.add_child(back)
	root.visible = false
	_ui.add_child(root)
	return root


func _fill_hunts() -> void:
	var row: Control = _hunt_list.get_meta("row")
	for c in row.get_children():
		c.queue_free()
	var level := Hunts.level_of(hunts.record.xp)
	(_hunt_list.get_meta("level") as Label).text = "Hunter level %d     %d / %d to the next" % level
	for map: String in TerrainField.MAPS:
		var scroll := ScrollContainer.new()
		scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
		row.add_child(scroll)
		var list := VBoxContainer.new()
		list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		list.add_theme_constant_override("separation", 6)
		scroll.add_child(list)
		list.add_child(UiTheme.label(String(TerrainField.MAPS[map].title).to_upper(), 20, UiTheme.ACCENT))
		for id: String in Hunts.for_map(map):
			var info: Dictionary = Hunts.LIST[id]
			var best := ""
			if hunts.record.best.has(id):
				var b := int(hunts.record.best[id])
				best = "     best: wave %d" % b if info.get("endless", false) else "     best %d:%02d" % [b / 60, b % 60]
			var b := UiTheme.button(info.title + best, func() -> void: hunt(id, map))
			b.custom_minimum_size.y = 54
			list.add_child(b)
			var brief := UiTheme.label(info.brief, 17, UiTheme.MUTED)
			brief.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			list.add_child(brief)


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
	world.process_mode = Node.PROCESS_MODE_DISABLED if mode == Mode.PAUSED and not session.on() else Node.PROCESS_MODE_INHERIT
	_menu.visible = mode == Mode.MENU
	_pause.visible = mode == Mode.PAUSED
	_results.visible = mode == Mode.RESULTS
	_hunt_list.visible = false
	lobby.visible = false
	hud.visible = mode == Mode.PLAYING
	Engine.time_scale = 1.0
	touch.duel = session.dueling()
	touch.visible = mode == Mode.PLAYING and uses_touch()
	(_menu_camera if mode == Mode.MENU else camera.camera).make_current()
	if DisplayServer.get_name() != "headless":
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if mode == Mode.PLAYING and not uses_touch() else Input.MOUSE_MODE_VISIBLE


func _process(delta: float) -> void:
	_time += delta
	var real := delta / maxf(Engine.time_scale, 0.01)
	_tick_focus(real)
	if mode == Mode.PLAYING:
		_tick_hunt(delta, real)
	_grade.visible = world.stage >= World.Stage.FILM
	_blur.visible = mode == Mode.PLAYING and Graphics.active >= 2 and camera.swing.length() > 0.004
	if _blur.visible: # copying the screen costs time, so only while it shows
		_blur.material.set_shader_parameter("swing", camera.swing)
	world.track(get_viewport().get_camera_3d().global_position, rig.global_position)
	if mode == Mode.MENU:
		# Slow drift that keeps the survivor on the right and the lake behind.
		var focus := world.spawn_point() + Vector3(0, 1.25, 0)
		var a := 0.12 + sin(_time * 0.11) * 0.05
		_menu_camera.position = focus + Basis(Vector3.UP, spawn_yaw() + 0.33) * Vector3(sin(a) * 5.2, 0.15 + sin(_time * 0.17) * 0.05, cos(a) * 5.2)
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
	elif lobby.visible:
		lobby.back()
	elif _hunt_list.visible:
		_hunt_list.visible = false
		_menu.visible = true


func _fade_in() -> void:
	_fade.color.a = 1.0
	create_tween().tween_property(_fade, "color:a", 0.0, 0.9).set_ease(Tween.EASE_OUT)


func _build_menu() -> Control:
	var root := _screen(560)
	var column: VBoxContainer = root.get_meta("column")
	column.add_child(UiTheme.label("WILDFRONT", 84))
	column.add_child(UiTheme.label("The world grew back. So did its hunters.", 22, UiTheme.MUTED))
	column.add_child(_gap(26))
	column.add_child(UiTheme.button("Hunt", open_hunts))
	column.add_child(UiTheme.button("Fight Friends: Host", func() -> void: lobby.open_host()))
	column.add_child(UiTheme.button("Fight Friends: Join", func() -> void: lobby.open_join()))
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
