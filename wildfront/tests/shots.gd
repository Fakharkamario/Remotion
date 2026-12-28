extends Node
## Renders review stills:  godot res://tests/shots.tscn -- --touch <output dir> [names]

var main: Main


func _ready() -> void:
	Settings.path = "user://shots.json"
	Settings.reload()
	Settings.set_value("dynamic_resolution", false)
	var args := OS.get_cmdline_user_args()
	var out := args[1]
	var only := args.slice(2)
	main = Main.new()
	add_child(main)
	Settings.set_value("graphics_preset", 2)
	main._fade.visible = false
	var ruins := Vector3(TerrainField.RUINS.x, 0, TerrainField.RUINS.y)
	# name: [hour, position xz, yaw, pitch, move, buttons, menu]
	var shots := {
		"menu": [8.4],
		"run": [9.0, TerrainField.SPAWN, -2.0, -0.10, Vector2(0, 1), PlayerCommand.SPRINT],
		"ruins": [16.2, Vector2(ruins.x + 24, ruins.z + 17), 0.95, -0.06, Vector2.ZERO, 0],
		"lake": [17.4, Vector2(18, 22), -2.1, -0.10, Vector2.ZERO, PlayerCommand.AIM],
		"forest": [11.0, Vector2(-70, 70), 0.6, -0.05, Vector2(0, 1), 0],
		"settings": [8.4],
	}
	for id in shots:
		if not only.is_empty() and not id in only:
			continue
		var s: Array = shots[id]
		main.world.clock_running = false
		main.world.time_of_day = s[0]
		main.world._update_sun()
		if s.size() > 1:
			main.play()
			main._fade.visible = false
			main.player.position = main.world.field.ground(s[1]) + Vector3.UP * 0.1
			main.player.velocity = Vector3.ZERO
			main.player.reset_physics_interpolation()
			InputHub.yaw = s[2]
			InputHub.pitch = s[3]
			main.player.facing = s[2]
			InputHub.touch_move = s[4]
			InputHub.touch_buttons = s[5]
		else:
			main.show_menu()
			if id == "settings":
				main.open_settings()
		for i in 9:
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(out.path_join(id + ".png"))
		print("saved ", id)
	DirAccess.remove_absolute(Settings.path)
	get_tree().quit()
