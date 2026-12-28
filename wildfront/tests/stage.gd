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
	Settings.set_value("graphics_preset", 2)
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
	InputHub.press(PlayerCommand.JUMP)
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


func roar() -> void:
	await _begin(_arena(), 2.2, 0.02)
	beast = _spawn("ravager", 13.0, 0.5)
	beast.target = main.player
	beast._enter(Machine.State.WINDUP)
	beast.move = "slam"
	await _ticks(44)
