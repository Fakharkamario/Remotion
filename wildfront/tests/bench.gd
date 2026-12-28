extends Node3D
## Machines on a plain floor: bench.tscn -- OUT.png [pose]
func _ready() -> void:
	for g in [["plain", 0.0], ["lean", 0.0], ["mist", Vector4.ZERO]]:
		RenderingServer.global_shader_parameter_set(g[0], g[1])
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	var sky := Sky.new()
	var sm := ProceduralSkyMaterial.new()
	sm.sky_horizon_color = Color(0.72, 0.78, 0.85)
	sm.ground_horizon_color = Color(0.72, 0.78, 0.85)
	sm.ground_bottom_color = Color(0.6, 0.62, 0.65)
	sky.sky_material = sm
	env.environment.sky = sky
	env.environment.background_mode = Environment.BG_SKY
	env.environment.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.environment.glow_enabled = true
	add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation = Vector3(-0.75, 2.5, 0)
	sun.light_energy = 1.8
	sun.shadow_enabled = true
	add_child(sun)
	var floor := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(80, 80)
	var fm := StandardMaterial3D.new()
	fm.albedo_color = Color(0.75, 0.77, 0.80)
	plane.material = fm
	floor.mesh = plane
	add_child(floor)
	var args := OS.get_cmdline_user_args()
	var big := MachineRig.new()
	add_child(big)
	big.build("ravager")
	big.rotation.y = 0.85
	var small := MachineRig.new()
	add_child(small)
	small.build("stalker")
	small.position = Vector3(-4.6, 0, 4.0)
	small.rotation.y = 2.4
	var man := SurvivorRig.new()
	add_child(man)
	man.position = Vector3(-2.7, 0, 4.4)
	man.rotation.y = -1.0
	for i in 40:
		big.position += -big.basis.z * 0.10
		small.position += -small.basis.z * 0.07
		big.advance(1.0 / 60)
		small.advance(1.0 / 60)
		man.advance(1.0 / 60)
	if args.size() > 1 and args[1] == "states":
		big.paint("frost", 0.75)
		small.paint("shock", 1.0)
		big.jaw = 1.0
		big.rear = 0.7
		for i in 30:
			big.advance(1.0 / 60)
	var cam := Camera3D.new()
	cam.position = Vector3(-7.5, 2.4, 9.5)
	add_child(cam)
	cam.look_at(Vector3(-1.6, 1.9, 0))
	cam.fov = 48
	cam.make_current()
	for i in 4:
		await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(args[0])
	OS.kill(OS.get_process_id())
