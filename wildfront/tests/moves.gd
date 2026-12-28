extends Node3D
## Films the hunter's moves on a plain floor, as strips of stills:
##   godot --fixed-fps 60 res://tests/moves.tscn -- OUT_DIR move[,move...] [side|back|front]

var p: Player
var rig: SurvivorRig
var cam := Camera3D.new()
var view := "side"
var t := 0

# move -> [frames between stills, stills, commands by tick: [from tick, buttons, move, yaw]]
const MOVES := {
	"start": [5, 10, [[0, 0, Vector2.ZERO, 0.0], [6, 4, Vector2(0, 1), 0.0]]],
	"run": [3, 10, [[-60, 0, Vector2(0, 1), 0.0]]],
	"sprint": [3, 10, [[-90, 4, Vector2(0, 1), 0.0]]],
	"walk": [6, 10, [[-60, 0, Vector2(0, 0.45), 0.0]]],
	"stop": [4, 10, [[-90, 4, Vector2(0, 1), 0.0], [6, 0, Vector2.ZERO, 0.0]]],
	"turn": [4, 10, [[-90, 4, Vector2(0, 1), 0.0], [4, 4, Vector2(0, 1), 1.7]]],
	"jump": [5, 10, [[-60, 4, Vector2(0, 1), 0.0], [2, 5, Vector2(0, 1), 0.0], [6, 4, Vector2(0, 1), 0.0]]],
	"hop": [5, 10, [[2, 1, Vector2.ZERO, 0.0], [6, 0, Vector2.ZERO, 0.0]]],
	"fly": [7, 10, [[-60, 4, Vector2(0, 1), 0.0], [2, 5, Vector2(0, 1), 0.0], [6, 4, Vector2(0, 1), 0.0], [16, 2048, Vector2(0, 1), 0.0], [60, 0, Vector2(0, 1), 0.0]]],
	"double": [6, 10, [[-60, 4, Vector2(0, 1), 0.0], [2, 5, Vector2(0, 1), 0.0], [6, 4, Vector2(0, 1), 0.0], [22, 5, Vector2(0, 1), 0.0], [26, 4, Vector2(0, 1), 0.0]]],
	"ride": [7, 10, [[-60, 4096, Vector2(0, 1), 0.0], [-55, 0, Vector2(0, 1), 0.0], [20, 0, Vector2(0, 1), 1.2]]],
	"wave": [9, 10, [[0, 0, Vector2.ZERO, 0.0, 11], [2, 0, Vector2.ZERO, 0.0]]],
	"dance": [9, 10, [[0, 0, Vector2.ZERO, 0.0, 12], [2, 0, Vector2.ZERO, 0.0]]],
	"slide": [6, 10, [[-60, 4, Vector2(0, 1), 0.0], [2, 6, Vector2(0, 1), 0.0], [6, 0, Vector2(0, 1), 0.0]]],
	"roll": [4, 10, [[-40, 0, Vector2(0, 1), 0.0], [2, 8, Vector2(0, 1), 0.0], [6, 0, Vector2(0, 1), 0.0]]],
	"combo": [9, 10, [[2, 512, Vector2.ZERO, 0.0], [6, 0, Vector2.ZERO, 0.0], [22, 512, Vector2.ZERO, 0.0], [26, 0, Vector2.ZERO, 0.0], [48, 512, Vector2.ZERO, 0.0], [52, 0, Vector2.ZERO, 0.0]]],
	"bow": [8, 10, [[2, 48, Vector2.ZERO, 0.0], [58, 16, Vector2.ZERO, 0.0]]],
	"strafe": [4, 10, [[-60, 16, Vector2(1, 0), 0.0]]],
	"idle": [20, 10, [[0, 0, Vector2.ZERO, 0.0]]],
	"crouch": [6, 10, [[-60, 2, Vector2(0, 1), 0.0]]],
}


func _ready() -> void:
	for g in [["plain", 0.0], ["lean", 0.0], ["mist", Vector4.ZERO]]:
		RenderingServer.global_shader_parameter_set(g[0], g[1])
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color(0.58, 0.63, 0.68)
	env.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color = Color(0.8, 0.88, 1.0)
	env.environment.ambient_light_energy = 0.75
	add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation = Vector3(-0.9, 0.6, 0)
	sun.light_energy = 1.7
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 20.0
	add_child(sun)
	var floor := StaticBody3D.new()
	var shape := CollisionShape3D.new()
	shape.shape = WorldBoundaryShape3D.new()
	floor.add_child(shape)
	add_child(floor)
	var ground := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(300, 300)
	var gm := StandardMaterial3D.new()
	gm.albedo_color = Color(0.42, 0.41, 0.38)
	gm.uv1_scale = Vector3.ONE * 150
	var tiles := Image.create(2, 2, false, Image.FORMAT_RGB8)
	tiles.fill(Color(0.78, 0.78, 0.78))
	tiles.set_pixel(0, 0, Color.WHITE)
	tiles.set_pixel(1, 1, Color.WHITE)
	gm.albedo_texture = ImageTexture.create_from_image(tiles)
	gm.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST_WITH_MIPMAPS
	plane.material = gm
	ground.mesh = plane
	add_child(ground)
	var referee := Combat.new()
	add_child(referee)
	add_child(cam)
	cam.fov = 26.0
	cam.make_current()
	var args := OS.get_cmdline_user_args()
	if args.size() > 2:
		view = args[2]
	for id in args[1].split(","):
		await _film(id, args[0], referee)
	OS.kill(OS.get_process_id())


func _film(id: String, out: String, referee: Combat) -> void:
	var spec: Array = MOVES[id]
	p = Player.new()
	p.controlled = false
	p.position = Vector3(0, 0.05, 0)
	referee.enlist(p)
	add_child(p)
	rig = SurvivorRig.new()
	rig.player = p
	add_child(rig)
	RenderingServer.render_loop_enabled = false
	var first: int = mini(spec[2][0][0], 0) - 20
	var sheet: Image
	for tick in range(first, spec[0] * spec[1]):
		var c := PlayerCommand.new()
		c.tick = tick - first
		for s: Array in spec[2]:
			if tick >= s[0]:
				c.buttons = s[1]
				c.move = s[2]
				c.yaw = s[3]
				c.slot = s[4] if s.size() > 4 else 0
		await get_tree().physics_frame
		p.simulate(c, 1.0 / 60.0)
		if tick >= 0 and tick % int(spec[0]) == 0:
			RenderingServer.render_loop_enabled = true
			await get_tree().process_frame
			var at := rig.global_position + Vector3(0, 0.95 + minf(0.0, 0.0), 0)
			cam.position = at + {"side": Vector3(7.2, 0.25, 0), "back": Vector3(2.4, 1.3, 6.6), "front": Vector3(-3.2, 0.6, -6.4)}[view]
			cam.look_at(at)
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			var shot := get_viewport().get_texture().get_image()
			var n: int = tick / int(spec[0])
			if sheet == null:
				sheet = Image.create(shot.get_width() * 5, shot.get_height() * 2, false, shot.get_format())
			sheet.blit_rect(shot, Rect2i(Vector2i.ZERO, shot.get_size()), Vector2i(n % 5, n / 5) * shot.get_size())
			RenderingServer.render_loop_enabled = false
	sheet.save_png(out.path_join("%s_%s.png" % [id, view]))
	print("saved ", id)
	RenderingServer.render_loop_enabled = true
	referee.hunters.erase(p)
	rig.queue_free()
	p.queue_free()
	await get_tree().process_frame
