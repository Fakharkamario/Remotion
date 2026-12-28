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
var _loading: Loading
var _trip := 0 # a newer journey, or going back to the menu, ends an older one
var _kept: Array[Resource] = [] # files loaded early stay loaded
var _ahead: Array = [] # files still to fetch while the menu is up
var _spare: World # the other map, built or being built, not shown
var _plan: Array[Callable] = [] # building steps it still needs
var _samples: Array[RID] = []
var _sampled := false
var first_map := ""
## Builds maps a little at a time behind a progress bar. Off for tests.
@export var paced := false
var _beds := {} # looping ambience
var _fallen := 0.0
var _table: Array = [] # last co-op standings

const SLOW := 0.32 # time while focused
const RESPAWN := 4.5
const ROOMY := 3500000000 # bytes of memory


func _ready() -> void:
	get_tree().auto_accept_quit = true
	get_tree().quit_on_go_back = false
	Sounds.attach(self)
	for bed in ["wind", "leaves", "birds", "glide", "music_calm", "music_fight"]:
		_beds[bed] = Sounds.loop(self, bed)
	Settings.changed.connect(_on_setting)
	_on_setting("volume")
	_on_setting("difficulty")
	add_child(hunts)
	session.main = self
	hunts.arena = session.arena
	session.arena.adopt(Settings.get_value("arena"))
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
	_lamp.omni_range = 9.0
	_lamp.light_energy = 2.4
	_lamp.light_color = Color(1.0, 0.93, 0.84)
	_lamp.position = Vector3(1.6, 0.8, -0.5)
	_lamp.visible = false
	_menu_camera.add_child(_lamp)

	_build_lens()
	var layer := CanvasLayer.new()
	layer.layer = 2
	add_child(layer)
	_ui.set_anchors_preset(Control.PRESET_FULL_RECT)
	_ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_ui.theme = UiTheme.make()
	layer.add_child(_ui)
	hud.name = "Hud"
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
	_loading = Loading.new()
	_ui.add_child(_loading)
	if not paced:
		open_world(first_map if first_map != "" else "valley")
		show_menu()
		return
	for control in [_menu, _pause, _results, _hunt_list, lobby, hud, touch]:
		control.visible = false
	var map: String = Settings.get_value("last_map")
	if not TerrainField.MAPS.has(map):
		map = "summit"
	await travel(map, "")
	show_menu()
	for other: String in TerrainField.MAPS:
		_ahead.append_array(_files(other).filter(func(f: String) -> bool: return not ResourceLoader.has_cached(f)))


func _files(map: String) -> Array:
	return JSON.parse_string(FileAccess.get_file_as_string(TerrainField.MAPS[map].dir + "files.json"))


## Opens a map without freezing: files come in on other threads, the world goes
## up step by step while the old one waits, and the graphics driver does its
## one-off work in the background. False if something else was asked for meanwhile.
func travel(map: String, caption: String) -> bool:
	_trip += 1
	var trip := _trip
	if world and world.map == map:
		return true
	_fade.color.a = 1.0
	if caption == "" and Settings.get_value("prepared") != _build_id():
		caption = "Preparing graphics. Only the first start takes this long."
	_loading.begin(caption)
	if world:
		world.process_mode = Node.PROCESS_MODE_DISABLED
	await get_tree().process_frame
	await get_tree().process_frame
	var files := _files(map)
	for f: String in files:
		ResourceLoader.load_threaded_request(f)
	for i in files.size():
		while ResourceLoader.load_threaded_get_status(files[i]) == ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			_loading.share = 0.3 * i / files.size()
			await get_tree().process_frame
		_kept.append(ResourceLoader.load_threaded_get(files[i]))
	if trip != _trip:
		return false
	if _spare == null or _spare.map != map:
		_forget_spare()
		_spare = World.new(map)
		_plan = _spare.steps()
	var since := Time.get_ticks_msec()
	var done := 0
	while _plan:
		_step()
		done += 1
		if Time.get_ticks_msec() - since > 30:
			_loading.share = maxf(_loading.share, 0.3 + 0.2 * done / (done + _plan.size() + 1.0))
			await get_tree().process_frame
			since = Time.get_ticks_msec()
			if trip != _trip: # what is built so far stays, for next time
				return false
	var next := _spare
	_spare = null
	open_world(map, next)
	# Drawing the map now would freeze until the driver is ready. Looking at empty
	# sky from far above lets it get ready for everything while nothing is needed.
	var aside := Camera3D.new()
	aside.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	aside.position = Vector3(0, 9000, 0)
	aside.rotation.x = PI / 2
	aside.far = 10.0
	world.add_child(aside)
	aside.make_current()
	await _settled()
	(_menu_camera if mode == Mode.MENU else camera.camera).make_current()
	aside.queue_free()
	if trip != _trip:
		return false
	_loading.share = 1.0
	for i in 3:
		await get_tree().process_frame
	_release_samples()
	Settings.set_value("last_map", map)
	Settings.set_value("prepared", _build_id())
	Settings.save()
	if trip != _trip:
		return false
	_loading.end()
	return true


func _build_id() -> String:
	return ProjectSettings.get_setting("application/config/version") + " " + RenderingServer.get_video_adapter_name()


func _step() -> void:
	(_plan.pop_front() as Callable).call()
	_plan.append_array(_spare._later)
	_spare._later.clear()


func _forget_spare() -> void:
	_release_samples()
	_plan = []
	if _spare:
		_spare.free()
		_spare = null


## Waits until the driver has built what the new map needs to be drawn.
func _settled() -> void:
	if DisplayServer.get_name() == "headless":
		return
	var count := func() -> int: return int(Performance.get_monitor(Performance.PIPELINE_COMPILATIONS_MESH) + Performance.get_monitor(Performance.PIPELINE_COMPILATIONS_SURFACE))
	var began := Time.get_ticks_msec()
	var first: int = count.call()
	var last := first
	var quiet := Time.get_ticks_msec()
	while Time.get_ticks_msec() - quiet < 600 and Time.get_ticks_msec() - began < 45000:
		await get_tree().process_frame
		var now: int = count.call()
		if now != last:
			last = now
			quiet = Time.get_ticks_msec()
		_loading.share = 0.5 + 0.47 * (1.0 - exp(-(last - first) / 28.0))


## While the menu is up: first the other map's files, then the map itself, then
## the driver's work for it, a little per frame. Travelling is short after that.
func _prepare_ahead() -> void:
	if not paced or mode != Mode.MENU or _loading.visible or DisplayServer.get_name() == "headless":
		return
	if _ahead:
		match ResourceLoader.load_threaded_get_status(_ahead[0]):
			ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
				ResourceLoader.load_threaded_request(_ahead[0])
			ResourceLoader.THREAD_LOAD_LOADED:
				_kept.append(ResourceLoader.load_threaded_get(_ahead.pop_front()))
			ResourceLoader.THREAD_LOAD_FAILED:
				_ahead.pop_front()
	elif _spare == null:
		if OS.get_memory_info().get("physical", 0) > ROOMY: # both maps are kept on phones with room for them
			for map: String in TerrainField.MAPS:
				if map != world.map:
					_spare = World.new(map)
					_plan = _spare.steps()
	elif _plan:
		_step()
	elif not _sampled:
		_sampled = true
		for s: Array in _spare.samples():
			var id := RenderingServer.instance_create2(s[0].get_rid(), world.get_world_3d().scenario)
			if s[1]:
				RenderingServer.instance_geometry_set_material_override(id, s[1].get_rid())
			RenderingServer.instance_set_transform(id, Transform3D(Basis.IDENTITY, Vector3(0, -9000, 0))) # never in sight
			_samples.append(id)


func _release_samples() -> void:
	for id in _samples:
		RenderingServer.free_rid(id)
	_samples.clear()
	_sampled = false


func _exit_tree() -> void:
	_forget_spare()


## Builds a map with the hunter in it, replacing the current one.
func open_world(map: String, ready_made: World = null) -> void:
	if world and world.map == map:
		return
	hunts.stop()
	if world:
		world.remove_child(_menu_camera)
		remove_child(world)
		if paced and _spare == null and OS.get_memory_info().get("physical", 0) > ROOMY:
			world.strip()
			_spare = world
		else:
			world.free()
	world = ready_made if ready_made else World.new(map)
	add_child(world)
	move_child(world, 0)
	combat = Combat.new()
	world.add_child(combat)
	player = Player.new()
	player.water_level = TerrainField.WATER if not world.field.snowy else -INF
	player.position = world.spawn_point()
	combat.enlist(player)
	player.pads = world.build_pads()
	player.scanned.connect(func() -> void:
		if not session.on():
			hud.scan = 8.0
			combat.effects.ring(player.global_position, Color(0.55, 0.40, 1.0), 14.0, 0.7)
			Sounds.ui("focus", -6.0))
	world.add_child(player)
	touch.player = player
	player.launched.connect(func() -> void:
		combat.cast("ring", [player.global_position, Color(0.35, 0.8, 1.0), 5.0], player)
		Sounds.play("wing", player.global_position, 4.0))
	player.mounted.connect(func(on: bool) -> void: Sounds.ui("focus" if on else "unfocus", -10.0))
	rig = SurvivorRig.new()
	rig.player = player
	rig.style = Session.outfit(Session.my_look())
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
	_trip += 1
	_loading.end()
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
		if paced:
			if not await travel(to, "Travelling to %s" % TerrainField.MAPS[to].title):
				return
		else:
			_fade.color.a = 1.0
			await get_tree().process_frame
			await get_tree().process_frame
			open_world(to)
	player.arms.reset()
	combat.clear()
	if not session.on():
		session._forget_world()
		session._lay_caches()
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
		return session.arena.spot(seat)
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
		column.add_child(UiTheme.label(("Your side wins!" if session.arena.mode() == "teams" else "You win!") if won else "%s wins" % (("Team " + Arena.TEAM_NAMES[_table[0][5]] if _table[0][5] else _table[0][0]) if _table.size() else "Nobody"), 60, UiTheme.ACCENT if won else UiTheme.TEXT))
		column.add_child(UiTheme.label("%s   ·   %s" % [Arena.MODES[session.arena.mode()].title, TerrainField.MAPS[world.map].title], 24, UiTheme.MUTED))
	else:
		column.add_child(UiTheme.label("Hunt complete" if won else "The hunt is over", 60))
		column.add_child(UiTheme.label(hunts.info.title, 26, UiTheme.ACCENT))
	column.add_child(_gap(14))
	if duel:
		for i in _table.size():
			var row: Array = _table[i]
			column.add_child(UiTheme.label("%d     %s     %s%d felled   ·   fell %d×   ·   %d damage" % [i + 1, row[0], "" if session.arena.mode() in ["free", "teams"] else "%d %s   ·   " % [row[6], Arena.MODES[session.arena.mode()].unit], row[2], row[3], row[1]], 24, Session.bright(row[4])))
		column.add_child(_gap(8))
	else:
		column.add_child(UiTheme.label("Time   %d:%02d" % [int(reward.time) / 60, int(reward.time) % 60] + ("     new best" if reward.record else ""), 24))
		column.add_child(UiTheme.label("Machines felled   %d" % reward.kills, 24))
	column.add_child(UiTheme.label("Experience   +%d" % reward.xp, 24))
	column.add_child(UiTheme.label(("Level up!   " if reward.rose else "") + "Hunter level %d" % reward.level, 24, UiTheme.ACCENT if reward.rose else UiTheme.TEXT))
	for t in reward.get("trophies", []):
		column.add_child(UiTheme.label("Trophy:  " + t, 24, UiTheme.ACCENT))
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
	var kind := "step_snow" if world.field.snowy else ("step_mud" if world.field.cover_at(Vector2(at.x, at.z)).g > 0.7 else "step_grass")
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


func _music(bed: String, to: float, real: float) -> void:
	var p: AudioStreamPlayer = _beds[bed]
	to *= 0.42 * float(Settings.get_value("music"))
	if to > 0.001 and not p.playing:
		p.play()
	var now := move_toward(db_to_linear(p.volume_db), to, real * 0.22)
	p.volume_db = linear_to_db(maxf(now, 0.0001))
	if now <= 0.001 and to <= 0.001 and p.playing: # silence costs nothing
		p.stop()


## Touch and gamepad: the view slows over a target and leans towards it while
## the bow is drawn. Never towards anyone hidden.
func _assist(real: float) -> void:
	InputHub.ease = 1.0
	if not Settings.get_value("aim_assist") or not (uses_touch() or Input.get_connected_joypads().size()) or not (player.aiming or player.arms.drawing):
		return
	var eye := camera.camera.global_position
	var ahead := -camera.camera.global_basis.z
	var best := Vector3.INF
	var near := 0.13
	for m in combat.machines:
		if m.vitals.alive and m.centre().distance_to(eye) < 70.0:
			var a := ahead.angle_to(m.centre() - eye)
			if a < near:
				near = a
				best = m.centre()
	if session.dueling():
		for id in session.bodies:
			var p: Player = session.bodies[id]
			var chest := p.global_position + Vector3.UP * p.height() * 0.7
			if p.vitals.alive and p.cloak <= 0.0 and not (p.team and p.team == player.team) and chest.distance_to(eye) < 60.0:
				var a := ahead.angle_to(chest - eye)
				if a < near and combat.world_ray(eye, chest).is_empty():
					near = a
					best = chest
	if best == Vector3.INF:
		return
	InputHub.ease = lerpf(0.45, 1.0, near / 0.13)
	if player.arms.drawing:
		var to := best - eye
		var k := (1.0 - exp(-2.4 * real)) * (1.0 - near / 0.13)
		InputHub.yaw = lerp_angle(InputHub.yaw, atan2(-to.x, -to.z), k)
		InputHub.pitch = lerpf(InputHub.pitch, atan2(to.y, Vector2(to.x, to.z).length()), k)


func _tick_hunt(delta: float, real: float) -> void:
	hud.wheel = InputHub.wheel
	hud.wheel_at = InputHub.wheel_at
	_assist(real)
	var watch := player
	if not player.vitals.alive and session.dueling() and session.arena.mode() == "last" and hud._down > 2.0:
		for id in session.arena.standing(): # the fallen follow whoever still stands
			watch = session.everyone()[id]
			break
	camera.target = watch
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
	level.call("leaves", 0.0 if world.field.snowy else 0.13)
	level.call("birds", 0.0 if world.field.snowy else 0.10)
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
	if _page:
		_close_page()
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
	hud.big_map = false
	Engine.time_scale = 1.0
	touch.duel = session.dueling()
	touch.visible = mode == Mode.PLAYING and uses_touch()
	(_menu_camera if mode == Mode.MENU else camera.camera).make_current()
	if DisplayServer.get_name() != "headless":
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if mode == Mode.PLAYING and not uses_touch() else Input.MOUSE_MODE_VISIBLE


func _process(delta: float) -> void:
	_time += delta
	if world == null: # still opening the first map
		return
	_prepare_ahead()
	var real := delta / maxf(Engine.time_scale, 0.01)
	_tick_focus(real)
	if mode == Mode.PLAYING:
		_tick_hunt(delta, real)
	var fierce := mode == Mode.PLAYING and player.vitals.alive and (rig._alert_left > 0.0 or camera.fighting)
	_music("music_calm", 0.0 if fierce else (0.55 if mode == Mode.PLAYING else 1.0), real)
	_music("music_fight", 0.85 if fierce else 0.0, real)
	_grade.visible = world.stage >= World.Stage.FILM
	_blur.visible = mode == Mode.PLAYING and Graphics.active >= 2 and camera.swing.length() > 0.004
	if _blur.visible: # copying the screen costs time, so only while it shows
		_blur.material.set_shader_parameter("swing", camera.swing)
	if get_viewport().get_camera_3d().position.y > 5000.0:
		return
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
	elif world == null:
		pass
	elif what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		if _pause != null:
			pause()


func _unhandled_key_input(event: InputEvent) -> void:
	if event.is_pressed() and not event.is_echo():
		if event.physical_keycode == KEY_ESCAPE:
			_back()
		elif event.physical_keycode == KEY_M and mode == Mode.PLAYING:
			hud.big_map = not hud.big_map


func _back() -> void:
	if world == null or _loading.visible:
		return
	if touch.editing:
		_finish_edit()
	elif _settings:
		_settings.closed.emit()
	elif mode == Mode.PLAYING and hud.big_map:
		hud.big_map = false
	elif mode == Mode.PLAYING:
		pause()
	elif mode == Mode.PAUSED:
		resume()
	elif lobby.visible:
		lobby.back()
	elif _page and _page.visible:
		_close_page()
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
	column.add_child(_gap(12))
	column.add_child(UiTheme.button("Hunt", open_hunts))
	column.add_child(UiTheme.button("Fight friends: host", func() -> void: lobby.open_host()))
	column.add_child(UiTheme.button("Fight friends: join", func() -> void: lobby.open_join()))
	column.add_child(UiTheme.button("Fight the computer", func() -> void: lobby.practise()))
	var pair := HBoxContainer.new()
	pair.add_theme_constant_override("separation", 9)
	for b: Button in [UiTheme.button("Hunter", open_hunter), UiTheme.button("Trophies", open_trophies)]:
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pair.add_child(b)
	column.add_child(pair)
	column.add_child(UiTheme.button("Settings", open_settings))
	column.add_child(UiTheme.button("Exit", func() -> void:
		Settings.save()
		get_tree().quit()))
	return root


var _page: Control
var _lamp := OmniLight3D.new() # lights the figure's front while choosing clothes


func _open_page(title: String) -> VBoxContainer:
	if _page:
		_page.queue_free()
	_page = _screen(620)
	_ui.move_child(_page, _menu.get_index() + 1)
	_menu.visible = false
	var column: VBoxContainer = _page.get_meta("column")
	column.add_child(UiTheme.label(title, 44))
	return column


func _close_page() -> void:
	_page.queue_free()
	_page = null
	player.facing = spawn_yaw()
	_lamp.visible = false
	_menu.visible = true


## Colours for the hunter, shown on the live figure beside the list. Friends see them too.
func open_hunter() -> void:
	var column := _open_page("Your hunter")
	player.facing = spawn_yaw() + PI + 0.55 # turned to the camera
	_lamp.visible = true
	var level: int = Hunts.level_of(hunts.record.xp)[0]
	column.add_child(UiTheme.label("Level %d. New colours open as you rise." % level, 20, UiTheme.MUTED))
	var parts := ["Scarf", "Jacket", "Coat"]
	for part in 3:
		column.add_child(UiTheme.label(parts[part], 20, UiTheme.ACCENT))
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		var group := ButtonGroup.new()
		for i in range(-1, Session.COLORS.size()):
			var b := Button.new()
			b.custom_minimum_size = Vector2(60, 58)
			b.toggle_mode = true
			b.button_group = group
			var needs := maxi(i - 2, 1)
			b.disabled = level < needs
			b.text = "–" if i < 0 else (str(needs) if b.disabled else "")
			if i >= 0:
				var c: Color = Color(Session.COLORS[i] * 1.7, 0.25 if b.disabled else 1.0)
				for state in ["normal", "hover", "disabled"]:
					b.add_theme_stylebox_override(state, UiTheme._box(c, Color(c, 0.0), 4))
				b.add_theme_stylebox_override("pressed", UiTheme._box(c, UiTheme.TEXT, 4))
			b.button_pressed = Session.my_look()[part] == i
			b.pressed.connect(func() -> void:
				var look := Session.my_look()
				look[part] = i
				Settings.set_value("look", look)
				Settings.save()
				rig.restyle(Session.outfit(look)))
			row.add_child(b)
		column.add_child(row)
	column.add_child(_gap(16))
	column.add_child(UiTheme.button("Done", _close_page))


func open_trophies() -> void:
	var column := _open_page("Trophies")
	var won := hunts.trophies()
	column.add_child(UiTheme.label("%d of %d     hunter level %d     %d fights won" % [won.count(true), won.size(), Hunts.level_of(hunts.record.xp)[0], hunts.record.won], 20, UiTheme.MUTED))
	for i in won.size():
		column.add_child(UiTheme.label("%s   %s     %s" % ["●" if won[i] else "○", Hunts.TROPHIES[i][0], Hunts.TROPHIES[i][1]], 20, UiTheme.ACCENT if won[i] else UiTheme.MUTED))
	column.add_child(_gap(8))
	column.add_child(UiTheme.button("Done", _close_page))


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
