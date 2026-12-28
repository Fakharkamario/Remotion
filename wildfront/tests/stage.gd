extends Node
## Plays short scripted moments of a hunt and saves stills of them:
##   godot res://tests/stage.tscn -- OUT_DIR MAP moment[,moment...]
## Frames in between are simulated but not drawn (needs --fixed-fps 60).

var main: Main
var beast: Machine


func _ready() -> void:
	Settings.path = "user://stage_%d.json" % OS.get_process_id()
	Settings.reload()
	Settings.set_value("dynamic_resolution", false)
	Settings.set_value("graphics_preset", int(OS.get_environment("PRESET")) if OS.has_environment("PRESET") else 2)
	var args := OS.get_cmdline_user_args()
	get_viewport().disable_3d = true # stage without drawing the world
	main = Main.new()
	main.hunts = Hunts.new("user://stage_record_%d.json" % OS.get_process_id())
	add_child(main)
	print("valley built ", Time.get_ticks_msec())
	main.open_world(args[1])
	print("map built ", Time.get_ticks_msec())
	main._fade.visible = false
	main.world.clock_running = false
	main.world.weather_runs = false
	if args[1] == "valley":
		main.world.time_of_day = 9.5
		main.world.set_weather(World.Weather.CLEAR, true)
		main.world.refresh_sky()
	for id in args[2].split(","):
		seed(7)
		get_viewport().disable_3d = true # stage without drawing the world
		await call(id)
		print("staged ", Time.get_ticks_msec())
		get_viewport().disable_3d = false
		for i in 5:
			await RenderingServer.frame_post_draw
			print("drawn ", Time.get_ticks_msec())
		get_viewport().get_texture().get_image().save_png(args[0].path_join("%s_%s.png" % [args[1], id]))
		print("saved ", id)
	DirAccess.remove_absolute(Settings.path)
	OS.kill(OS.get_process_id())


func _ticks(n: int) -> void:
	for i in n:
		await get_tree().physics_frame
		if "--trace" in OS.get_cmdline_user_args() and i % 6 == 0:
			var p := main.player
			print(Player.State.keys()[p.state], " y %.1f floor %.1f v %s wing %.2f btn %d" % [p.position.y, main.world.field.height(p.position.x, p.position.z), p.velocity.snappedf(0.1), p.wing, p.command.buttons])


func _begin(at: Vector2, yaw: float, pitch := -0.1) -> void:
	main.combat.clear()
	main.play()
	main._fade.visible = false
	main.player.arms.reset()
	main._place([at, yaw], true)
	InputHub.pitch = pitch
	await _ticks(20)


func _spawn(kind: String, ahead: float, side := 0.0) -> Machine:
	main.hunts.field = main.world.field
	main.hunts.combat = main.combat
	main.hunts.id = "whitefall"
	main.hunts.info = Hunts.LIST.whitefall
	main.hunts.running = true
	main.combat.machines.map(func(x: Machine) -> void: x.queue_free())
	var d := Basis(Vector3.UP, InputHub.yaw) * Vector3(side, 0, -ahead)
	var m := Machine.new()
	main.combat.add_child(m)
	m.setup(kind, main.combat, main.world.field, main.player.position + d, 3)
	m.rotation.y = InputHub.yaw + PI
	m.fell.connect(main.hunts._on_fell)
	main.hunts._left = [m] as Array[Machine]
	return m


func _arena() -> Vector2:
	var p: Vector3 = main.world.field.places["clearing" if main.world.field.snowy else "camp"].at
	return Vector2(p.x, p.z)


func summit() -> void:
	await _begin(main.world.field.spawn, main.spawn_yaw(), -0.12)
	InputHub.touch_move = Vector2(0, 1)
	InputHub.touch_buttons = PlayerCommand.SPRINT
	await _ticks(70)


func glide() -> void:
	await _begin(main.world.field.spawn, main.spawn_yaw(), -0.16)
	InputHub.touch_move = Vector2(0, 1)
	InputHub.touch_buttons = PlayerCommand.SPRINT
	await _ticks(172)
	InputHub.press(PlayerCommand.JUMP)
	await _ticks(16)
	InputHub.press(PlayerCommand.FLY)
	await _ticks(60)


func slide() -> void:
	await _begin(_arena(), 2.2, -0.08)
	InputHub.touch_move = Vector2(0, 1)
	InputHub.touch_buttons = PlayerCommand.SPRINT
	await _ticks(50)
	InputHub.press(PlayerCommand.CROUCH)
	InputHub.touch_buttons = PlayerCommand.AIM | PlayerCommand.FIRE
	await _ticks(26)


func bow() -> void:
	await _begin(_arena(), 2.2, 0.03)
	beast = _spawn("ravager", 15.0, 1.5)
	beast.target = main.player
	beast._enter(Machine.State.HUNT)
	beast._hold = 9.0
	await _ticks(30)
	InputHub.touch_buttons = PlayerCommand.AIM | PlayerCommand.FIRE
	await _ticks(60)


func melee() -> void:
	await _begin(_arena(), 2.2, -0.06)
	beast = _spawn("stalker", 3.6, 0.4)
	beast._afflict("frost")
	InputHub.press(PlayerCommand.MELEE)
	await _ticks(15)


func blast() -> void:
	await bow()
	beast._shed("tank_L", Vector3.UP, main.player)
	beast._shed("shield_R", Vector3.UP, main.player)
	await _ticks(9)


func bulwark() -> void:
	await _begin(_arena(), 2.2, 0.02)
	beast = _spawn("bulwark", 8.0, 0.9)
	beast.position += main.player.global_basis.x * 2.6
	beast.target = main.player
	beast._enter(Machine.State.HUNT)
	beast._hold = 9.0
	await _ticks(30)


func scan() -> void:
	await bulwark()
	_spawn("stalker", 17.0, 0.4)
	InputHub.press(PlayerCommand.INTERACT)
	await _ticks(25)


func roar() -> void:
	await _begin(_arena(), 2.2, 0.02)
	beast = _spawn("ravager", 13.0, 0.5)
	beast.target = main.player
	beast._enter(Machine.State.WINDUP)
	beast.move = "slam"
	await _ticks(44)


## Three hunters and a ravager, posed as a guest would see them.
func friends() -> void:
	await _begin(_arena(), 2.2, 0.0)
	beast = _spawn("ravager", 15.0, 0.5)
	beast.target = main.player
	beast._enter(Machine.State.WINDUP)
	beast.move = "slam"
	var s := main.session
	s.roster = {1: {"name": "You"}, 2: {"name": "Ada"}, 3: {"name": "Bo"}}
	var b := Basis(Vector3.UP, InputHub.yaw)
	for id in [2, 3]:
		var p := Player.new()
		p.position = main.world.field.ground(_arena() + Vector2((b * Vector3(-3.4 if id == 2 else 3.6, 0, -4.5 if id == 2 else -7.0)).x, (b * Vector3(-3.4 if id == 2 else 3.6, 0, -4.5 if id == 2 else -7.0)).z))
		p.facing = InputHub.yaw
		s._dress(id, p)
		p.command.yaw = InputHub.yaw
	for i in 44:
		await _ticks(1)
		for id in [2, 3]:
			var c := PlayerCommand.new()
			c.tick = i
			c.yaw = InputHub.yaw + (0.25 if id == 3 else -0.15)
			c.buttons = (PlayerCommand.AIM | PlayerCommand.FIRE) if id == 2 else (PlayerCommand.MELEE if i > 34 and i < 38 else 0)
			c.move = Vector2(0, 1) if id == 3 else Vector2.ZERO
			s.bodies[id].simulate(c, 1.0 / 60.0)


func quake() -> void:
	await roar()
	beast._enter(Machine.State.ATTACK)
	await _ticks(38)


func room() -> void:
	main.show_menu()
	main.session.host("Snow night", 4)
	main.session.roster[2] = {"name": "Ada", "ping": 12, "here": true}
	main.session.roster[3] = {"name": "Bo", "ping": 31, "here": true}
	main.lobby.open_room()
	main._fade.visible = false
	await _ticks(3)


## Friends against friends: one rival drawing a bow, one cloaked and caught by a scan.
func duel() -> void:
	var s := main.session
	s.host("Snow night", 4)
	s.roster = {1: {"name": "You", "ping": 0, "here": true}, 2: {"name": "Ada", "ping": 12, "here": true}, 3: {"name": "Bo", "ping": 31, "here": true}}
	await main.hunt("duel", main.world.map)
	main._fade.visible = false
	for i in 3:
		s.score[i + 1] = {"damage": 0.0, "felled": [4, 6, 3][i], "falls": 2}
	main._place([_arena(), 2.2], true)
	main.player.ward = 0.0
	InputHub.pitch = 0.0
	var b := Basis(Vector3.UP, 2.2)
	for id in [2, 3]:
		var off := b * (Vector3(1.0, 0, -11.0) if id == 2 else Vector3(-3.2, 0, -8.0))
		var p := Player.new()
		p.position = main.world.field.ground(_arena() + Vector2(off.x, off.z))
		p.facing = 2.2 + PI
		s._dress(id, p)
		if id == 3:
			p.cloak = 8.0
	s.caches[0].node.global_position = main.world.field.ground(_arena() + Vector2((b * Vector3(4.5, 0, -7.0)).x, (b * Vector3(4.5, 0, -7.0)).z))
	s.caches[0].at = s.caches[0].node.global_position
	for i in 60:
		await _ticks(1)
		for id in [2, 3]:
			var c := PlayerCommand.new()
			c.tick = i
			c.yaw = 2.2 + PI
			c.buttons = PlayerCommand.AIM | PlayerCommand.FIRE if id == 2 else 0
			s.bodies[id].simulate(c, 1.0 / 60.0)
	main.hud.revealed[3] = main.hud._time + 9.0


func results() -> void:
	await duel()
	for i in 3:
		main.session.score[i + 1] = {"damage": [812.0, 640.0, 415.0][i], "felled": [10, 7, 4][i], "falls": [5, 8, 9][i]}
	main.session._settle()
	main._show_results(true, {"xp": 400, "time": 300.0, "kills": 0, "wave": 0, "record": false, "level": 2, "rose": true})
	await _ticks(2)


func menu() -> void:
	main.show_menu()
	main._fade.visible = false
	await _ticks(10)


func hunts() -> void:
	main.open_hunts()
	await _ticks(3)


func _draw_some(n: int) -> void:
	get_viewport().disable_3d = false
	for i in n:
		await RenderingServer.frame_post_draw


## The hunter's own cloak, and the same hunter once it is off again.
func cloak() -> void:
	await _begin(_arena(), 2.2, 0.0)
	await _draw_some(3)
	main.player.cloak = 30.0
	await _ticks(4)


func uncloak() -> void:
	await cloak()
	await _draw_some(3)
	print("taking it off")
	main.player.unveil()
	await _ticks(4)
	await _draw_some(3)
	print("off")


## The forest trail, without the colour grade and with it.
func ungraded() -> void:
	await graded()
	main.world._env.adjustment_enabled = false
	await _ticks(1)


func graded() -> void:
	var f := main.world.field
	var best: Array = []
	var most := -1
	for trail: Array in f.info.trails: # the stretch with most trees close by
		for i in range(4, trail.size() - 6, 4):
			var at := Vector2(trail[i][0], trail[i][1])
			var to := Vector2(trail[i + 4][0], trail[i + 4][1]) - at
			var n := 0
			for a in 12:
				var q := at + to.normalized() * (12.0 + a * 4.0)
				n += int(f.height(q.x, q.y) > TerrainField.WATER + 1.0)
			for name: String in f.places:
				n -= 6 * int(Vector2(f.places[name].at.x, f.places[name].at.z).distance_to(at) < 110.0)
			if n > most:
				most = n
				best = [at, atan2(-to.x, -to.y)]
	main.world._env.adjustment_enabled = true
	await _begin(best[0], best[1], -0.02)


## A real fight against computer rivals, some seconds in.
func arena() -> void:
	await _fight("free", 26.0)


func bigmap() -> void:
	await _fight("free", 40.0)
	main.hud.big_map = true


func outside() -> void:
	await _fight("last", 8.0)
	var z := main.session.arena.zone()
	var at: Vector2 = z.at + Vector2(0, z.r + 9.0)
	main._place([at, 0.0], false)
	InputHub.yaw = 0.35
	await _ticks(30)


func crown() -> void:
	await _fight("crown", 1.0)
	var c: Vector3 = main.session.arena.crown.at
	main._place([Vector2(c.x, c.z + 9.0), 0.0], false)
	main.player.ward = 9.0
	await _ticks(40)


func pad() -> void:
	await _begin(main.world.field.spawn, 0.0, -0.05)
	var c: Vector3 = main.player.pads[1]
	main._place([Vector2(c.x + 1.0, c.z + 8.0), 0.0], false)
	await _ticks(30)


func board() -> void:
	await _begin(_arena(), 2.2, -0.10)
	InputHub.touch_move = Vector2(0.25, 1)
	InputHub.press(PlayerCommand.RIDE)
	await _ticks(70)


func hunter() -> void:
	main.show_menu()
	main.open_hunter()
	main._fade.visible = false
	await _ticks(20)


func trophies() -> void:
	main.show_menu()
	main.open_trophies()
	main._fade.visible = false
	await _ticks(20)


func practise() -> void:
	main.show_menu()
	main.lobby.practise()
	main._fade.visible = false
	await _ticks(20)


func _fight(mode: String, seconds: float) -> void:
	var s := main.session
	s.host("Test", 5, 20000 + OS.get_process_id() % 20000)
	s.arena.adopt({"mode": mode, "bots": 4, "zone": "fast"})
	s.arena.seat_bots()
	await main.hunt("duel", main.world.map)
	main._fade.visible = false
	main.player.ward = 999.0
	await _ticks(int(seconds * 60))
