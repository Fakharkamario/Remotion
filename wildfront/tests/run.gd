extends Node
## Headless Phase 1 checks:  godot --headless --fixed-fps 60 res://tests/run.tscn
## Exits non-zero if anything fails.

var main: Main
var p: Player
var failures := 0
var checks := 0


func _ready() -> void:
	Settings.path = "user://test_settings_%d.json" % OS.get_process_id()
	_clean()
	Settings.reload()
	main = Main.new()
	add_child(main)
	p = main.player
	await _frames(5)
	# Parts can run side by side:  ... run.tscn -- basics | movement | camera | touch
	var part: String = OS.get_cmdline_user_args()[0] if OS.get_cmdline_user_args() else ""
	if part in ["", "basics"]:
		await _storage()
		_protocol()
		_presets()
		_placement()
		_weather()
	if part in ["", "movement"]:
		await _movement()
	if part in ["", "camera"]:
		await _camera()
	if part in ["", "touch"]:
		await _touch()
	_clean()
	print("%d checks, %d failed" % [checks, failures])
	get_tree().quit(1 if failures else 0)


func check(ok: bool, what: String) -> void:
	checks += 1
	if not ok:
		failures += 1
	print(("  ok   " if ok else "  FAIL ") + what)


func _clean() -> void:
	for suffix in ["", ".bak", ".tmp", ".corrupt"]:
		DirAccess.remove_absolute(Settings.path + suffix)


func _frames(n: int) -> void:
	for i in n:
		await get_tree().physics_frame


func _drive(n: int, move: Vector2, buttons := 0, yaw := 0.0) -> void:
	p.controlled = false
	for i in n:
		await get_tree().physics_frame
		var c := PlayerCommand.new()
		c.move = move
		c.yaw = yaw
		c.buttons = buttons
		p.simulate(c, 1.0 / 60.0)


func _place(at: Vector3) -> void:
	p.position = at
	p.velocity = Vector3.ZERO
	await _drive(30, Vector2.ZERO)


func _speed() -> float:
	return Vector2(p.velocity.x, p.velocity.z).length()


func _storage() -> void:
	print("Local saves")
	Settings.set_value("camera_sensitivity", 1.7)
	Settings.set_value("fps_limit", 45)
	Settings.save()
	Settings.reload()
	check(Settings.get_value("camera_sensitivity") == 1.7 and Settings.get_value("fps_limit") == 45, "settings survive a restart")
	Settings.set_value("fps_limit", 90)
	Settings.save()
	var f := FileAccess.open(Settings.path, FileAccess.WRITE)
	f.store_string('{"sha256": "0", "data": "{trunc')
	f.close()
	Settings.reload()
	check(Settings.get_value("fps_limit") == 45, "a corrupted save falls back to the backup")
	check(FileAccess.file_exists(Settings.path + ".corrupt"), "the damaged file is quarantined")
	_clean()
	Settings.reload()
	check(Settings.get_value("fps_limit") == 60, "missing saves give defaults")


func _protocol() -> void:
	print("Commands")
	var c := PlayerCommand.new()
	c.tick = 70000
	c.move = Vector2(-0.5, 0.8)
	c.yaw = 4.2
	c.pitch = -0.7
	c.buttons = 21 | PlayerCommand.BOMB
	c.slot = 3
	var d := PlayerCommand.decode(c.encode())
	check(d.tick == c.tick and d.buttons == c.buttons and d.slot == 3 and d.move.distance_to(c.move) < 0.01 and absf(d.yaw - 4.2) < 0.001 and absf(d.pitch + 0.7) < 0.001, "round trip through %d bytes" % PlayerCommand.SIZE + "")
	check(PlayerCommand.decode(PackedByteArray([1, 2])) == null, "malformed packets are rejected")


func _presets() -> void:
	print("Graphics")
	var grass: Array[int] = []
	var scales: Array[float] = []
	for i in 4:
		Settings.set_value("graphics_preset", i)
		grass.append(main.world.vegetation.visible_undergrowth())
		scales.append(get_viewport().scaling_3d_scale)
		check(main.world.sun.shadow_enabled, "%s: shadows on" % Graphics.NAMES[i])
	check(grass[0] < grass[1] and grass[1] < grass[2] and grass[2] < grass[3], "grass density rises: %s" % [grass])
	check(scales[0] < scales[1] and scales[1] < scales[2] and scales[2] < scales[3], "render scale rises: %s" % [scales])
	Settings.set_value("battery_saver", true)
	check(Graphics.active == 0 and Engine.max_fps == 30, "battery saver forces Low at 30 FPS")
	Settings.set_value("battery_saver", false)
	Settings.set_value("graphics_preset", -1)
	var gb := 1073741824
	check(Graphics.recommend(true, 3 * gb, 8, "Mali-G52") == 0, "3 GB phone -> Low")
	check(Graphics.recommend(true, 6 * gb, 8, "Adreno (TM) 619") == 1, "6 GB mid-range -> Medium")
	check(Graphics.recommend(true, 12 * gb, 8, "Adreno (TM) 750") == 2, "12 GB flagship -> High")
	var h := Hud.new()
	var spots: Array[Vector2] = []
	for i in 9: # friends bunched up behind us: their marks spread out along the edge
		spots.append(h._free_spot(Vector2(60, 420), Vector2(800, 360)))
		h._taken.append(spots[-1])
	check(spots.all(func(a: Vector2) -> bool: return spots.count(a) == 1), "nine marks on one edge all find a place")
	h.free()
	var was_active := Graphics.active
	Settings.set_value("graphics_preset", -1)
	Graphics.drop = 0
	Graphics.apply()
	var first := Graphics.active
	for i in 60 * 20: # as if every frame took 90 ms
		Graphics._smoothed_ms = 90.0
		Graphics._process(1.0 / 60.0)
		Graphics._smoothed_ms = 90.0
	check(Graphics.active < first and Settings.get_value("auto_drop") > 0, "a device that stays too slow is given a lighter level (%d to %d)" % [first, Graphics.active])
	Settings.set_value("auto_drop", 0)
	Graphics.drop = 0
	Graphics._smoothed_ms = 16.0
	Settings.set_value("graphics_preset", was_active)
	Graphics.apply()
	Engine.max_fps = 0


func _movement() -> void:
	print("Movement")
	main.play()
	await _place(main.world.spawn_point())
	check(p.is_on_floor(), "stands on the terrain")
	check(absf(p.position.y - main.world.field.height(p.position.x, p.position.z)) < 0.15, "feet match the analytic height")
	var start := p.position
	await _drive(45, Vector2(0, 1))
	check(absf(_speed() - Player.WALK) < 0.6, "walk speed %.2f" % _speed())
	check(p.position.z < start.z - 1.5, "forward at yaw 0 is -Z")
	await _drive(40, Vector2(0, 1), PlayerCommand.SPRINT)
	check(absf(_speed() - Player.SPRINT) < 0.9, "sprint speed %.2f" % _speed())
	await _drive(25, Vector2.ZERO)
	check(_speed() < 0.05, "stops without sliding")
	var y := p.position.y
	await _drive(1, Vector2.ZERO, PlayerCommand.JUMP)
	var peak := y
	for i in 50:
		await _drive(1, Vector2.ZERO)
		peak = maxf(peak, p.position.y)
	check(peak - y > 1.05 and peak - y < 1.40, "jump apex %.2f m" % (peak - y))
	check(p.state == Player.State.GROUND, "lands again")
	start = p.position
	await _drive(1, Vector2(0, 1), PlayerCommand.DODGE)
	check(p.state == Player.State.DODGE, "dodge starts")
	await _drive(38, Vector2.ZERO)
	check(p.state == Player.State.GROUND and p.position.distance_to(start) > 2.5, "dodge covers %.1f m" % p.position.distance_to(start))

	var ruins := _obstacle_course()
	await _place(ruins + Vector3(-5.6, 0.3, 6.6)) # inside, facing the low south wall
	await _drive(20, Vector2(0, 1), 0, PI)
	check(p.position.z < ruins.z + 8.0, "a low wall blocks walking")
	await _drive(1, Vector2(0, 1), PlayerCommand.JUMP, PI)
	check(p.state == Player.State.VAULT, "jumping at it vaults")
	await _drive(75, Vector2(0, 1), 0, PI)
	check(p.position.z > ruins.z + 8.2, "and ends on the far side")

	await _place(ruins + Vector3(-3.0, 0.3, 2.6)) # facing the low gap
	await _drive(90, Vector2(0, 1))
	check(p.position.z > ruins.z + 0.9, "standing does not fit the low gap")
	await _drive(110, Vector2(0, 1), PlayerCommand.CROUCH)
	await _place_check_gap(ruins)

	await _place(Vector3(main.world.field.lake.x, 0.5, main.world.field.lake.y))
	await _drive(90, Vector2.ZERO)
	check(p.state == Player.State.SWIM, "swims in the lake")
	check(absf(p.position.y + Player.SWIM_DEPTH) < 0.3, "floats with the head above water (feet %.2f)" % p.position.y)
	var worst := 0.0
	var rng := RandomNumberGenerator.new()
	rng.seed = 1
	await _place(main.world.spawn_point())
	for i in 40: # wander; must never fall through the world
		await _drive(30, Vector2(0, 1), PlayerCommand.SPRINT | (PlayerCommand.JUMP if i % 3 == 0 else 0), rng.randf() * TAU)
		worst = minf(worst, p.position.y - main.world.field.height(p.position.x, p.position.z))
	check(worst > -0.3, "20 s of random running stays above ground (worst %.2f)" % worst)


func _place_check_gap(ruins: Vector3) -> void:
	check(p.position.z < ruins.z - 0.6, "crouching passes under it")
	p.position = ruins + Vector3(-3.0, 0.2, 0.2)
	await _drive(20, Vector2.ZERO, PlayerCommand.CROUCH)
	await _drive(20, Vector2.ZERO)
	check(p.crouching, "cannot stand up into the slab")


func _finger(index: int, at: Vector2, pressed: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = index
	e.position = at
	e.pressed = pressed
	main.touch._input(e)


func _slide(index: int, at: Vector2, relative: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = index
	e.position = at
	e.relative = relative
	main.touch._input(e)


func _touch() -> void:
	print("Touch")
	main.play()
	main.touch.visible = true
	await _place(main.world.spawn_point())
	p.controlled = true
	var t := main.touch
	var s := t.size
	check(s.x > 1000.0 and s.y > 500.0, "overlay fills the screen %s" % s)
	var start := p.position
	var stick := s * Vector2(0.15, 0.7)
	_finger(0, stick, true)
	_slide(0, stick + Vector2(0, -90), Vector2(0, -90))
	var yaw := InputHub.yaw
	_finger(1, s * Vector2(0.6, 0.4), true)
	_slide(1, s * Vector2(0.7, 0.4), Vector2(120, 0))
	check(InputHub.yaw < yaw - 0.3, "second finger turns the camera right while moving")
	await _frames(30)
	check(p.position.distance_to(start) > 1.0, "stick walks the character %.1f m" % p.position.distance_to(start))
	_finger(2, t.button_position("jump"), true)
	_finger(2, t.button_position("jump"), false)
	await _frames(4)
	check(p.state == Player.State.AIR or p.state == Player.State.VAULT, "a tap shorter than one tick still jumps")
	_finger(0, stick, false)
	check(InputHub.touch_move == Vector2.ZERO, "releasing the stick stops")
	_finger(3, t.button_position("pause"), true)
	check(main.mode == Main.Mode.PAUSED, "pause button pauses")
	var frozen := p.position
	await _frames(10)
	check(p.position == frozen, "the world is frozen while paused")
	main.resume()
	t.visible = true
	t.editing = true
	_finger(0, t.button_position("jump"), true)
	_slide(0, s * Vector2(0.5, 0.5), Vector2.ZERO)
	_finger(0, s * Vector2(0.5, 0.5), false)
	t.editing = false
	check(t.button_position("jump").distance_to(s * 0.5) < 2.0, "buttons can be moved")
	t.reset_layout()
	check(t.button_position("jump").distance_to(s * TouchControls.BUTTONS.jump[0]) < 1.0, "and reset")


## Fixed geometry high above the map, so movement rules are tested apart from
## level design.
func _obstacle_course() -> Vector3:
	var at := Vector3(0, 150, 0)
	var kit := Kit.new(1)
	var skin := StandardMaterial3D.new()
	kit.block("skin", Vector3(0, -0.5, 0), Vector3(40, 1, 40))
	kit.block("skin", Vector3(-5.6, 0.5, 8.2), Vector3(6, 1.0, 0.35)) # vaultable wall
	kit.block("skin", Vector3(-3.0, 2.0, 0.2), Vector3(4, 1.3, 1.5)) # crouch gap below 1.35 m
	var node := Kit.raise(kit.finish(Vector3.ZERO), {"skin": skin})
	node.position = at
	main.world.add_child(node)
	return at


func _placement() -> void:
	print("Planting")
	var f := main.world.field
	var data := FileAccess.get_file_as_bytes(TerrainField.MAPS.valley.dir + "instances.bin").to_float32_array()
	var trees := PackedVector2Array()
	var grid := {}
	var models := 0
	var offset := 0
	for kind in f.info.counts:
		var n := int(f.info.counts[kind])
		if Vegetation.TREES.has(kind):
			models += 1
			for i in n:
				trees.append(Vector2(data[(offset + i) * 7], data[(offset + i) * 7 + 2]))
		offset += n
	check(offset * 7 == data.size(), "placement file matches its index")
	check(models == 6 and trees.size() > 5000, "%d trees from %d models" % [trees.size(), models])
	# The planting list says where trees go; the models must stand there too.
	for kind in Vegetation.TREES:
		var wood: PackedVector3Array = Scans.mesh("trees/" + kind).surface_get_arrays(0)[Mesh.ARRAY_VERTEX]
		var foot := AABB()
		for v in wood:
			if v.y < 0.8:
				foot = AABB(v, Vector3.ZERO) if foot.size == Vector3.ZERO and foot.position == Vector3.ZERO else foot.expand(v)
		var off := Vector2(foot.get_center().x, foot.get_center().z).length()
		check(off < 0.35, "%s trunk stands on its spot (%.2f m off)" % [kind, off])
	var closest := INF
	for t in trees:
		var c := Vector2i(floori(t.x / 5), floori(t.y / 5))
		for x in range(-1, 2):
			for y in range(-1, 2):
				for o: Vector2 in grid.get(c + Vector2i(x, y), []):
					closest = minf(closest, t.distance_to(o))
		grid.get_or_add(c, []).append(t)
	check(closest > 4.4, "no two trees closer than %.2f m" % closest)
	var clear := INF
	for line in f.info.trails:
		for p2 in line:
			var c := Vector2i(floori(p2[0] / 5), floori(p2[1] / 5))
			for x in range(-1, 2):
				for y in range(-1, 2):
					for o: Vector2 in grid.get(c + Vector2i(x, y), []):
						clear = minf(clear, o.distance_to(Vector2(p2[0], p2[1])))
	check(clear > 2.5, "trails stay clear of trunks (%.1f m)" % clear)


func _weather() -> void:
	print("Weather and stages")
	var w := main.world
	w.weather_runs = false
	check(World.Weather.keys() == ["CLEAR", "CLOUDY"], "it never rains")
	for stage in [World.Stage.PLAIN, World.Stage.TEXTURES, World.Stage.SKY]:
		w.set_stage(stage)
		check(not w._env.glow_enabled and w.vegetation.visible == (stage >= World.Stage.FOREST), "stage %d shows nothing from later stages" % stage)
	w.set_stage(World.Stage.FILM)
	w.set_weather(World.Weather.CLEAR, true)


## Backs the camera into trunks and slopes, and counts frames where it ends up
## inside one, with its near plane's reach as the margin.
func _camera() -> void:
	print("Camera")
	main.play()
	var f := main.world.field
	var trail: Array = f.info.trails[1]
	var trees := PackedVector2Array()
	var data := FileAccess.get_file_as_bytes(TerrainField.MAPS.valley.dir + "instances.bin").to_float32_array()
	var offset := 0
	for kind in f.info.counts:
		if Vegetation.TREES.has(kind):
			for i in int(f.info.counts[kind]):
				trees.append(Vector2(data[(offset + i) * 7], data[(offset + i) * 7 + 2]))
		offset += int(f.info.counts[kind])
	var ball := SphereShape3D.new()
	ball.radius = 0.12
	var query := PhysicsShapeQueryParameters3D.new()
	query.shape = ball
	query.collision_mask = 1
	var frames := 0
	var inside := 0
	var under := 0
	var pulled := 0
	for spot in 24:
		var near := Vector2(trail[(spot * 5 + 3) % trail.size()][0], trail[(spot * 5 + 3) % trail.size()][1])
		var tree := trees[0]
		for t in trees:
			if t.distance_squared_to(near) < tree.distance_squared_to(near):
				tree = t
		# Stand 2.2 m from the trunk, looking away from it, then swing past it.
		var away := (near - tree).normalized()
		var at := tree + away * 2.2
		p.position = Vector3(at.x, f.height(at.x, at.y) + 0.1, at.y)
		p.velocity = Vector3.ZERO
		InputHub.yaw = atan2(-away.x, -away.y) - 0.5
		InputHub.pitch = -0.35 + 0.05 * (spot % 14)
		main.camera.snap()
		await _drive(12, Vector2.ZERO, 0, InputHub.yaw)
		for i in 30:
			InputHub.yaw += 1.0 / 30.0
			await _drive(1, Vector2(0, 1), 0, InputHub.yaw)
			var eye := main.camera.camera.global_position
			query.transform = Transform3D(Basis(), eye)
			frames += 1
			if not p.get_world_3d().direct_space_state.intersect_shape(query, 1).is_empty():
				inside += 1
			if eye.y < f.height(eye.x, eye.z) + 0.10:
				under += 1
			if main.camera._arm.get_hit_length() < CameraRig.DISTANCE - 0.3:
				pulled += 1
	check(pulled > frames / 10, "obstacles really were in the way (%d of %d frames)" % [pulled, frames])
	check(inside == 0, "camera never inside a trunk or rock (%d frames)" % inside)
	check(under == 0, "camera never under the ground (%d frames)" % under)
