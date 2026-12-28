extends Node
## What each quality level asks of the graphics chip: draw calls, triangles and
## objects at fixed spots. Counts, not speed: software drawing says nothing
## about phones.   xvfb-run godot res://tests/cost.tscn -- MAP [preset,...]

func _ready() -> void:
	Settings.path = "user://cost_%d.json" % OS.get_process_id()
	Settings.reload()
	Settings.set_value("dynamic_resolution", false)
	var args := OS.get_cmdline_user_args()
	var main := Main.new()
	main.first_map = args[0]
	add_child(main)
	main.play()
	main._fade.visible = false
	main.world.clock_running = false
	main.world.weather_runs = false
	main.world.time_of_day = 10.0
	main.world.set_weather(World.Weather.CLEAR, true)
	main.player.set_physics_process(false)
	var f := main.world.field
	var spots := {"start": [f.spawn, main.spawn_yaw()]}
	for id: String in f.places:
		var at := Vector2(f.places[id].at.x, f.places[id].at.z)
		spots[id] = [at + Vector2(0, 30), at.angle_to_point(Vector2.ZERO)]
	for preset in (args[1].split(",") if args.size() > 1 else ["0", "1", "2"]):
		Settings.set_value("graphics_preset", int(preset))
		var total := Vector3.ZERO
		for id: String in spots:
			main.player.position = f.ground(spots[id][0])
			main.player.reset_physics_interpolation()
			InputHub.yaw = spots[id][1]
			InputHub.pitch = -0.05
			main.camera.snap()
			for i in 4:
				await RenderingServer.frame_post_draw
			var c := Vector3(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME), Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
			total += c
			print("%s %-8s %-10s draws %5d  triangles %8d  objects %5d" % [args[0], Graphics.NAMES[int(preset)], id, c.x, c.y, c.z])
		total /= spots.size()
		print("%s %-8s AVERAGE    draws %5d  triangles %8d  objects %5d" % [args[0], Graphics.NAMES[int(preset)], total.x, total.y, total.z])
	print("video memory %d MB, textures %d MB, nodes %d" % [Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED) / 1048576, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576, Performance.get_monitor(Performance.OBJECT_NODE_COUNT)])
	DirAccess.remove_absolute(Settings.path)
	OS.kill(OS.get_process_id())
