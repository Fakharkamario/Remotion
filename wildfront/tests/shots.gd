extends Node
## Renders review stills:  godot res://tests/shots.tscn -- --touch <output dir> [names]

var main: Main


const WALK_TRAIL := 1
const WALK_FROM := 62.0


## Point and heading this many metres along a trail.
static func trail_point(world: World, metres: float) -> Array:
	var line: Array = world.field.info.trails[WALK_TRAIL]
	for i in line.size() - 1:
		var a := Vector2(line[i][0], line[i][1])
		var b := Vector2(line[i + 1][0], line[i + 1][1])
		if metres <= a.distance_to(b):
			var ahead := Vector2(line[mini(i + 4, line.size() - 1)][0], line[mini(i + 4, line.size() - 1)][1]) - a
			return [a.lerp(b, metres / a.distance_to(b)), atan2(-ahead.x, -ahead.y)]
		metres -= a.distance_to(b)
	return [Vector2.ZERO, 0.0]


func _ready() -> void:
	Settings.path = "user://shots.json"
	Settings.reload()
	Settings.set_value("dynamic_resolution", false)
	var args := OS.get_cmdline_user_args()
	var out := args[1]
	var only := args.slice(2)
	main = Main.new()
	add_child(main)
	Settings.set_value("graphics_preset", int(OS.get_environment("PRESET")) if OS.has_environment("PRESET") else 2)
	main._fade.visible = false
	var f := main.world.field
	var c: Dictionary = f.places
	var flat := func(id: String) -> Vector2: return Vector2(c[id].at.x, c[id].at.z)
	# name: [hour, position xz, yaw, pitch, move, buttons]
	var shots := {
		"menu": [7.6],
		"run": [8.6, f.spawn, -0.5, -0.02, Vector2(0, 1), PlayerCommand.SPRINT],
		"falls": [9.5, Vector2(-45, -205), -0.66, 0.10, Vector2.ZERO, 0],
		"city": [16.4, flat.call("city") + Vector2(3, 66), 0.05, 0.05, Vector2.ZERO, 0],
		"mesa": [16.9, Vector2(118, -20), -1.35, 0.06, Vector2.ZERO, 0],
		"forest": [8.0, Vector2(-330, -40), -1.3, 0.05, Vector2(0, 1), 0],
		"lab": [18.0, flat.call("lab") + Vector2(-4, 44), 0.0, 0.10, Vector2.ZERO, 0],
		"temple": [7.2, flat.call("temple") + Vector2(4, 38), 0.0, 0.05, Vector2.ZERO, 0],
		"settings": [8.4],
	}
	# The same frame on the forest trail at every build stage.
	var spot := trail_point(main.world, WALK_FROM + 14.0)
	for i in World.Stage.size():
		shots["step%d" % i] = [10.5, spot[0], spot[1], -0.10, Vector2(0, 1), 0]
	for id in shots:
		if not only.is_empty() and not id in only:
			continue
		var s: Array = shots[id]
		main.world.clock_running = false
		main.world.time_of_day = s[0]
		main.world.weather_runs = false
		main.world.set_weather(World.Weather.CLEAR, true)
		main.world.set_stage(int(id.right(1)) if id.begins_with("step") else World.Stage.FILM)
		main.touch.modulate.a = 0.0 if id.begins_with("step") else 1.0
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
			main.camera.snap()
		else:
			main.show_menu()
			if id == "settings":
				main.open_settings()
		for i in 4:
			await get_tree().process_frame
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(out.path_join(id + ".png"))
		print("saved ", id)
	DirAccess.remove_absolute(Settings.path)
	OS.kill(OS.get_process_id()) # tearing the scene down in software takes longer than the shots
