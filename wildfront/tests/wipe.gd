extends Node
## Renders one build stage of the comparison film. Character and camera are
## functions of the frame number, so every stage lines up exactly.
##   godot --fixed-fps 24 res://tests/wipe.tscn -- OUT_DIR STAGE FIRST LAST

const Shots := preload("res://tests/shots.gd")
const FPS := 24.0
const PACE := 3.6

var main: Main
var _eye := Camera3D.new()


func _ready() -> void:
	Settings.path = "user://wipe_%d.json" % OS.get_process_id()
	Settings.reload()
	Settings.set_value("dynamic_resolution", false)
	var args := OS.get_cmdline_user_args()
	var stage := int(args[1])
	var first := int(args[2])
	var last := int(args[3])
	main = Main.new()
	add_child(main)
	Settings.set_value("graphics_preset", 2)
	main._fade.visible = false
	main.play()
	main._fade.visible = false
	main.touch.visible = false
	var w := main.world
	w.clock_running = false
	w.weather_runs = false
	w.time_of_day = 10.5
	w.set_weather(World.Weather.CLEAR, true)
	w.set_stage(stage)
	main.camera.set_process(false)
	# The spring arm rewrites its child's transform, so the film has its own.
	main.world.add_child(_eye)
	_eye.fov = CameraRig.FOV
	_eye.far = 1400.0
	_eye.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	_eye.make_current()
	main.player.set_physics_process(false)
	main.player.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	main.rig.set_process(false)
	await get_tree().physics_frame
	for f in range(-48, first): # settle the stride without drawing
		_pose(f)
	for f in range(maxi(first - 3, -48), last + 1):
		_pose(f)
		w._drift = f / FPS + 10.0
		w._set_mist()
		await RenderingServer.frame_post_draw
		if f >= first:
			get_viewport().get_texture().get_image().save_jpg("%s/s%d_%04d.jpg" % [args[0], stage, f], 0.95)
	DirAccess.remove_absolute(Settings.path)
	OS.kill(OS.get_process_id())


func _at(time: float) -> Array: # position, heading
	var here := Shots.trail_point(main.world, Shots.WALK_FROM + 14.0 + time * PACE)
	var yaw := 0.0
	for i in 5: # average the heading so corners stay smooth
		yaw += wrapf(Shots.trail_point(main.world, Shots.WALK_FROM + 10.0 + time * PACE + i * 2.5)[1], -PI, PI) / 5.0
	return [main.world.field.ground(here[0]), yaw]


func _pose(frame: int) -> void:
	var t := frame / FPS
	var now := _at(t)
	main.player.global_position = now[0]
	main.player.facing = now[1]
	main.player.command.yaw = now[1]
	main.rig.global_transform = Transform3D(Basis(Vector3.UP, now[1]), now[0])
	main.rig.advance(1.0 / FPS)
	var from := _at(t - 0.11)
	var y := 0.0
	for i in 7: # the pivot rides the average slope, not each bump
		y += _at(t - 0.41 + i * 0.1)[0].y / 7.0
	var hand := Vector2(sin(t * 1.3) + 0.6 * sin(t * 2.9 + 1.0), sin(t * 1.7 + 2.0) + 0.5 * sin(t * 3.7)) * 0.002
	var look := Basis.from_euler(Vector3(-0.10 + hand.y, from[1] + hand.x, 0))
	_eye.global_transform = Transform3D(look, Vector3(from[0].x, y + 1.88, from[0].z) + look * Vector3(0.35, 0, CameraRig.DISTANCE))
