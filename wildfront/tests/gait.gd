extends Node
## Side view of one full stride, eight frames, plus the numbers behind it.
##   godot res://tests/gait.tscn -- OUT.png [speed]

const FRAMES := 8


func _ready() -> void:
	var args := OS.get_cmdline_user_args()
	var speed := float(args[1]) if args.size() > 1 else 3.6
	var headless := DisplayServer.get_name() == "headless"
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color(0.62, 0.65, 0.67)
	env.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color = Color(0.8, 0.88, 1.0)
	env.environment.ambient_light_energy = 0.7
	add_child(env)
	var light := DirectionalLight3D.new()
	light.rotation = Vector3(-0.8, 0.7, 0)
	light.light_energy = 1.7
	light.shadow_enabled = true
	add_child(light)
	var ground := MeshInstance3D.new()
	ground.mesh = BoxMesh.new()
	ground.mesh.size = Vector3(60, 0.1, 60)
	ground.position.y = -0.05
	var gm := StandardMaterial3D.new()
	gm.albedo_color = Color(0.4, 0.39, 0.37)
	ground.material_override = gm
	add_child(ground)
	var worst_slide := 0.0
	var worst_knee := INF
	var heights := []
	var held := [Vector3.INF, Vector3.INF]
	var actors: Array[SurvivorRig] = []
	for f in FRAMES:
		var rig := SurvivorRig.new()
		add_child(rig)
		actors.append(rig)
	var dt := 1.0 / 120.0
	for f in FRAMES: # each copy has walked to its own moment of the same stride
		var rig := actors[f]
		var z := 0.0
		var goal := 4.0 + float(f) / FRAMES
		var walked := 0.0
		while walked < goal:
			z -= speed * dt
			rig.global_position = Vector3(0, 0, z)
			rig.advance(dt)
			walked += speed * dt / SurvivorRig.stride(rig._speed)
			if f == FRAMES - 1 and walked > 2.0:
				heights.append(rig._now.hips.origin.y)
				for i in 2:
					var s: String = ["L", "R"][i]
					var ball: Vector3 = rig.skeleton.global_transform * rig.skeleton.get_bone_global_pose(rig._id["toe." + s]).origin
					var p := fposmod(rig.phase + 0.5 * i, 1.0) / SurvivorRig.duty(rig._speed)
					if rig.stance[i] and p > 0.03 and p < 0.97:
						if held[i] != Vector3.INF:
							worst_slide = maxf(worst_slide, Vector2(ball.x - held[i].x, ball.z - held[i].z).length())
						else:
							held[i] = ball
					else:
						held[i] = Vector3.INF
					var hip: Vector3 = rig._now["thigh." + s].origin
					var knee: Vector3 = rig._now["shin." + s].origin
					var ankle: Vector3 = rig._now["foot." + s].origin
					var line := (ankle - hip).normalized()
					var off := knee - hip
					worst_knee = minf(worst_knee, (off - line * off.dot(line)).z)
	print("speed %.1f  stride %.2f m  foot slide %.4f m  knee forward of leg line >= %.4f m  hips rise and dip %.3f m" % [speed, SurvivorRig.stride(speed), worst_slide, worst_knee, heights.max() - heights.min()])
	if headless:
		get_tree().quit(0 if worst_slide < 0.01 and worst_knee > -0.002 else 1)
		return
	for f in FRAMES: # line them up, 1.35 m apart
		actors[f].set_process(false)
		actors[f].global_position = Vector3(0, 0, 4.75 - f * 1.35)
	var cam := Camera3D.new()
	cam.projection = Camera3D.PROJECTION_ORTHOGONAL
	cam.size = 2.3
	cam.position = Vector3(12, 1.0, 0)
	cam.rotation.y = PI / 2
	add_child(cam)
	for i in 4:
		await get_tree().process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(args[0])
	OS.kill(OS.get_process_id())
