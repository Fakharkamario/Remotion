class_name World
extends Node3D
## The valley: terrain, plants, landmarks, water, sky, time and weather.

enum Weather { CLEAR, CLOUDY, STORM }
## Everything up to and including a stage is shown; the game runs at FILM.
enum Stage { PLAIN, FOREST, TEXTURES, SKY, RAIN, MIST, FILM }

const WEATHER_PLAN := [[Weather.STORM, 240.0], [Weather.CLOUDY, 110.0], [Weather.CLEAR, 420.0], [Weather.CLOUDY, 90.0]]

const SNOW_PLAN := [[Weather.CLEAR, 540.0], [Weather.CLOUDY, 150.0]]
const DAY_SECONDS := 1500.0

var map := "valley"
var field: TerrainField
var terrain := Terrain.new()
var vegetation := Vegetation.new()
var sites := Sites.new()
var time_of_day := 8.2 # hours
var clock_running := true
var weather := Weather.STORM
var weather_runs := true
var rain := 1.0
var stage := Stage.FILM
var sun := DirectionalLight3D.new()

var _env := Environment.new()
var _sky := ShaderMaterial.new()
var _overcast := 1.0
var _storm := 1.0
var _storm_info: Dictionary
var _storm_yaw := -0.85 # radians; the trail into the forest heads this way
var _weather_time := 0.0
var _ground := 0.0
var _drift := 0.0
var _haze := 0.0
var _glow_dir := Vector3.FORWARD
var _rain := MultiMeshInstance3D.new()
var _rain_material := ShaderMaterial.new()
var _splashes: Array[GPUParticles3D] = []
var _next_splash := 0
var _sky_wait := 0.0
var _snowfall := MultiMeshInstance3D.new()
var _snowfall_material := ShaderMaterial.new()
var _prints: MultiMesh
var _next_print := 0
var _cold: GradientTexture1D
var _begun := false
var _own: Array[Node] = []
var _later: Array[Callable] = [] # known only once the arrangement is read
var _tone := GradientTexture1D.new()


func _init(id := "valley") -> void:
	map = id
	field = TerrainField.new(id)


## Every part of the building work, in order. Runs outside the tree, so a
## loading screen can take the steps one by one while the last map still stands.
func steps() -> Array[Callable]:
	_begun = true
	var out: Array[Callable] = [_build_light, terrain.build.bind(field), func() -> void:
		add_child(terrain)
		add_child(vegetation)
		add_child(sites)]
	out.append(func() -> void: _later.append_array(vegetation.steps(terrain)))
	if field.snowy:
		out.append_array([_build_snowfall, _build_prints])
	else:
		out.append(func() -> void: _later.append_array(sites.steps(field)))
		out.append_array([_build_water, _build_waterfall])
	out.append_array([_build_rain, _build_splashes])
	return out


## The other map may be standing by, so this is said each time one is shown.
func _enter_tree() -> void:
	RenderingServer.global_shader_parameter_set("snow", float(field.snowy))


## Leaves only what the map itself is made of, ready to be shown again.
func strip() -> void:
	for child in get_children():
		if child not in _own:
			remove_child(child)
			child.queue_free()
	process_mode = Node.PROCESS_MODE_INHERIT


## One of each kind of thing that must be drawn: [mesh or multimesh, materials].
func samples() -> Array:
	var seen := {}
	for n: GeometryInstance3D in find_children("*", "GeometryInstance3D", true, false):
		var base: Resource = n.mesh if n is MeshInstance3D else (n.multimesh if n is MultiMeshInstance3D else null)
		if base == null:
			continue
		var mesh: Mesh = n.multimesh.mesh if n is MultiMeshInstance3D else n.mesh
		seen.get_or_add([mesh, n.material_override], [base, n.material_override])
	return seen.values()


func _ready() -> void:
	if not _begun:
		for step in steps():
			step.call()
		for step in _later:
			step.call()
	if field.snowy:
		time_of_day = 10.2
		set_weather(Weather.CLEAR)
		_overcast = 0.0
		_storm = 0.0
		rain = 0.0
	Graphics.preset_applied.connect(_apply_preset)
	_apply_preset(Graphics.current())
	refresh_sky()
	_own = get_children()


func spawn_point() -> Vector3:
	return field.ground(field.spawn) + Vector3.UP * 0.1


func set_weather(next: Weather, at_once := false) -> void:
	weather = next
	if at_once:
		_overcast = _overcast_goal()
		_storm = float(weather == Weather.STORM)
		rain = _storm
		refresh_sky()


func set_stage(next: Stage) -> void:
	stage = next
	vegetation.visible = stage >= Stage.FOREST
	RenderingServer.global_shader_parameter_set("plain", float(stage < Stage.TEXTURES))
	terrain.material.set_shader_parameter("shade", float(stage >= Stage.SKY))
	_sky.set_shader_parameter("empty_sky", stage < Stage.SKY)
	refresh_sky()
	_apply_preset(Graphics.current())


func track(eye: Vector3, player_position: Vector3) -> void:
	vegetation.track(eye, player_position)
	_ground = lerpf(_ground, field.height(player_position.x, player_position.z), 0.02) if absf(_ground - player_position.y) < 30.0 else player_position.y
	_rain.global_position = eye
	if _snowfall.is_inside_tree(): # only a snowy map plants it
		_snowfall.global_position = eye
	_rain_material.set_shader_parameter("hero", player_position + Vector3.UP * 0.95)


func _overcast_goal() -> float:
	return [0.0, 0.55, 1.0][weather]


func _process(delta: float) -> void:
	if clock_running:
		time_of_day = fposmod(time_of_day + delta * 24.0 / DAY_SECONDS, 24.0)
	if weather_runs:
		_weather_time += delta
		var span := 0.0
		var plan := SNOW_PLAN if field.snowy else WEATHER_PLAN
		for step in plan:
			span += step[1]
		var t := fposmod(_weather_time, span)
		for step in plan:
			if t < step[1]:
				weather = step[0]
				break
			t -= step[1]
	_drift += delta
	_overcast = move_toward(_overcast, _overcast_goal(), delta / 14.0)
	_storm = move_toward(_storm, float(weather == Weather.STORM), delta / 14.0)
	# The ground takes longer to dry than the rain takes to stop.
	rain = move_toward(rain, 1.0 if _storm > 0.7 else 0.0, delta / (8.0 if _storm > 0.7 else 60.0))
	_sky_wait -= delta
	if _sky_wait <= 0.0: # the sky changes slowly; re-lighting it each frame is waste
		_sky_wait = 0.25
		refresh_sky()
	else:
		_set_mist()


func _build_light() -> void:
	sun.shadow_bias = 0.05
	sun.shadow_normal_bias = 1.4
	sun.directional_shadow_blend_splits = false
	add_child(sun)
	_sky.shader = preload("res://world/shaders/sky.gdshader")
	_sky.set_shader_parameter("clouds", preload("res://assets/sky/clouds.png"))
	var photo := "day" if field.snowy else "storm"
	_sky.set_shader_parameter("storm_map", load("res://assets/sky/%s.png" % photo))
	_storm_info = JSON.parse_string(FileAccess.get_file_as_string("res://assets/sky/%s.json" % photo))
	_sky.set_shader_parameter("storm_u", _storm_info.bright_u - _storm_yaw / TAU)
	var sky := Sky.new()
	sky.sky_material = _sky
	sky.radiance_size = Sky.RADIANCE_SIZE_256
	sky.process_mode = Sky.PROCESS_MODE_INCREMENTAL
	_env.background_mode = Environment.BG_SKY
	_env.sky = sky
	_env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	_env.tonemap_mode = Environment.TONE_MAPPER_ACES
	_env.tonemap_white = 6.0
	_env.glow_intensity = 0.5
	_env.glow_bloom = 0.06
	_env.glow_hdr_threshold = 1.0
	_env.adjustment_enabled = true
	_env.adjustment_contrast = 1.0
	_env.adjustment_saturation = 1.06
	# Split tone: cool shadows, warm highlights, gentle S-curve.
	var tone := Gradient.new()
	tone.offsets = PackedFloat32Array([0.0, 0.12, 0.35, 0.65, 1.0])
	tone.colors = PackedColorArray([Color(0.006, 0.010, 0.017), Color(0.092, 0.107, 0.126), Color(0.338, 0.345, 0.350), Color(0.690, 0.672, 0.640), Color(1.0, 0.985, 0.945)])
	_tone.gradient = tone
	_tone.width = 256
	var node := WorldEnvironment.new()
	node.environment = _env
	add_child(node)


func refresh_sky() -> void:
	var angle := (time_of_day - 6.0) / 12.0 * PI # 0 at sunrise, PI at sunset
	var elevation := sin(angle)
	var day := smoothstep(-0.10, 0.22, elevation)
	var golden := smoothstep(0.62, 0.06, absf(elevation)) * smoothstep(-0.14, 0.02, elevation)
	var toward := Vector3(cos(angle), elevation * 0.95, 0.42).normalized()
	var sky_sun := toward
	if elevation < -0.04: # the moon takes over on the opposite side
		toward = Vector3(-cos(angle), -elevation * 0.95, 0.42).normalized()
	toward.y = maxf(toward.y, 0.09)
	toward = toward.normalized()
	sun.basis = Basis.looking_at(-toward, Vector3.UP)
	var warm := Color(1.0, 0.94, 0.84).lerp(Color(1.0, 0.68, 0.42), golden)
	var clear := 1.0 - _overcast * 0.82
	sun.light_color = Color(0.50, 0.64, 1.0).lerp(warm, day)
	sun.light_energy = lerpf(0.16, lerpf(2.7, 2.1, golden), day) * clear
	var zenith := Color(0.006, 0.012, 0.035).lerp(Color(0.16, 0.36, 0.66).lerp(Color(0.13, 0.22, 0.44), golden), day)
	var horizon := Color(0.02, 0.035, 0.075).lerp(Color(0.55, 0.70, 0.84).lerp(Color(0.95, 0.58, 0.34), golden * 0.85), day)
	var grey := Color(0.40, 0.45, 0.50) * lerpf(0.10, 1.0, day)
	zenith = zenith.lerp(grey * 0.75, _overcast * 0.9)
	horizon = horizon.lerp(grey, _overcast * 0.85)
	var light := Color(0.05, 0.07, 0.12).lerp(Color(1.05, 1.03, 1.0).lerp(Color(1.15, 0.70, 0.46), golden), day).lerp(grey * 1.1, _overcast)
	var shade := Color(0.015, 0.02, 0.04).lerp(Color(0.52, 0.60, 0.72).lerp(Color(0.46, 0.36, 0.42), golden), day).lerp(grey * 0.55, _overcast)
	for p in [["zenith", zenith], ["horizon", horizon], ["cloud_light", light], ["cloud_shade", shade], ["sun_dir", sky_sun],
			["sun_color", warm * maxf(day, golden) * clear], ["night", 1.0 - day], ["overcast", _overcast], ["drift", time_of_day * 0.012]]:
		_sky.set_shader_parameter(p[0], p[1])
	var storm := _storm if stage >= Stage.SKY else 0.0
	var gloom := lerpf(0.06, 1.0, day)
	_sky.set_shader_parameter("storm", storm)
	_sky.set_shader_parameter("storm_light", gloom)
	_env.ambient_light_energy = lerpf(lerpf(0.6, 1.5, day), 1.35, storm)
	if storm > 0.0: # soft light from the break in the clouds
		var from := Vector3(sin(_storm_yaw) * 0.55, 0.80, -cos(_storm_yaw) * 0.55).normalized()
		sun.basis = Basis.looking_at(-toward.lerp(from, storm).normalized(), Vector3.UP)
		sun.light_color = sun.light_color.lerp(Color(1.0, 0.94, 0.86), storm)
		sun.light_energy = lerpf(sun.light_energy, 0.62 * gloom, storm)
	sun.shadow_blur = lerpf(1.2, 3.0, storm)
	_env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	if stage < Stage.SKY: # the deliberately flat "before"
		_env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
		_env.ambient_light_color = Color(0.75, 0.8, 0.85)
		_env.ambient_light_energy = 0.55
		sun.light_energy = 1.0
		sun.light_color = Color.WHITE
	var haze := horizon.lerp(Color(0.62, 0.74, 0.86) * lerpf(0.05, 1.0, day), 0.35)
	var ring: Array = _storm_info.horizon
	var hot: Array = _storm_info.bright
	var storm_haze := Color(ring[0], ring[1], ring[2]) * gloom * 0.86
	var storm_glow := Color(hot[0] * 1.55, hot[1] * 1.38, hot[2] * 1.14) * gloom
	var clear_glow := haze.lerp(warm, 0.45) * 1.1
	if field.snowy:
		_snow_light(elevation, toward, sky_sun, warm, golden, day, haze)
		return
	RenderingServer.global_shader_parameter_set("mist_color", haze.lerp(storm_haze, storm).linear_to_srgb())
	RenderingServer.global_shader_parameter_set("mist_glow", clear_glow.lerp(storm_glow, storm).linear_to_srgb())
	var glow_dir := Vector3(sky_sun.x, 0, sky_sun.z).normalized().lerp(Vector3(sin(_storm_yaw), 0, -cos(_storm_yaw)), storm).normalized()
	_glow_dir = glow_dir
	RenderingServer.global_shader_parameter_set("wet", rain if stage >= Stage.RAIN else 0.0)
	_rain.visible = stage >= Stage.RAIN and _storm > 0.05
	_rain_material.set_shader_parameter("strength", smoothstep(0.1, 0.9, _storm))
	_env.adjustment_enabled = stage >= Stage.FILM
	_env.adjustment_color_correction = _tone
	_env.tonemap_mode = Environment.TONE_MAPPER_ACES if stage >= Stage.SKY else Environment.TONE_MAPPER_LINEAR
	_haze = lerpf(lerpf(0.0011, 0.0034, _overcast) + golden * 0.0008, 0.0135, storm)
	_set_mist()
	vegetation.set_sun(toward, warm, (0.05 + 0.13 * golden) * day * clear * clear * (1.0 - storm))


## Sunlit snow: a photographed sky by day, blue haze, and light thrown back up.
func _snow_light(elevation: float, toward: Vector3, sky_sun: Vector3, warm: Color, golden: float, day: float, haze: Color) -> void:
	var photo := smoothstep(0.12, 0.42, elevation) * (1.0 - _overcast * 0.75) if stage >= Stage.SKY else 0.0
	_sky.set_shader_parameter("storm", photo)
	_sky.set_shader_parameter("storm_light", lerpf(0.75, 1.0, day))
	_sky.set_shader_parameter("photo_sun", 1.0)
	_sky.set_shader_parameter("storm_u", _storm_info.bright_u - atan2(sky_sun.x, -sky_sun.z) / TAU)
	sun.light_color = sun.light_color.lerp(Color(1.0, 0.965, 0.93), 0.9 * day * (1.0 - golden))
	sun.light_energy *= 0.80
	_env.tonemap_exposure = 0.70
	_sky.set_shader_parameter("lift", 1.45)
	sun.shadow_blur = 1.0
	_env.ambient_light_energy = lerpf(lerpf(0.65, 0.8, day), 0.58, photo)
	var blue := haze.lerp(Color(0.30, 0.47, 0.76) * lerpf(0.06, 1.0, day), 0.85 * (1.0 - golden * 0.6))
	RenderingServer.global_shader_parameter_set("mist_color", blue.linear_to_srgb())
	RenderingServer.global_shader_parameter_set("mist_glow", blue.lerp(warm, 0.22).linear_to_srgb())
	_glow_dir = Vector3(sky_sun.x, 0, sky_sun.z).normalized()
	RenderingServer.global_shader_parameter_set("wet", 0.0)
	_rain.visible = false
	_snowfall.visible = stage >= Stage.RAIN
	_snowfall_material.set_shader_parameter("strength", lerpf(0.16, 1.0, _overcast / 0.55))
	_env.adjustment_enabled = stage >= Stage.FILM
	_env.adjustment_color_correction = _cold_tone()
	_env.adjustment_saturation = 1.10
	_env.tonemap_mode = Environment.TONE_MAPPER_ACES
	_haze = lerpf(0.0010, 0.0052, _overcast / 0.55)
	_set_mist()
	vegetation.set_sun(toward, warm, 0.0)


## Blue shadows and clean white highlights, with a firmer curve than the valley.
func _cold_tone() -> GradientTexture1D:
	if _cold == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.12, 0.35, 0.65, 0.88, 1.0])
		g.colors = PackedColorArray([Color(0.004, 0.008, 0.016), Color(0.080, 0.100, 0.130), Color(0.300, 0.330, 0.372), Color(0.620, 0.650, 0.690), Color(0.862, 0.886, 0.915), Color(0.985, 0.992, 1.0)])
		_cold = GradientTexture1D.new()
		_cold.gradient = g
		_cold.width = 256
	return _cold


func _build_snowfall() -> void:
	var quad := QuadMesh.new()
	_snowfall_material.shader = preload("res://world/shaders/snowfall.gdshader")
	quad.material = _snowfall_material
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_custom_data = true
	mm.mesh = quad
	mm.instance_count = 3600
	var rng := RandomNumberGenerator.new()
	rng.seed = 6
	for i in mm.instance_count:
		mm.set_instance_transform(i, Transform3D.IDENTITY)
		mm.set_instance_custom_data(i, Color(rng.randf(), rng.randf(), rng.randf(), rng.randf()))
	_snowfall.multimesh = mm
	_snowfall.custom_aabb = AABB(Vector3(-14, -8, -14), Vector3(28, 16, 28))
	_snowfall.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_snowfall.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	add_child(_snowfall)


func _build_prints() -> void:
	var quad := PlaneMesh.new()
	quad.size = Vector2.ONE
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/print.gdshader")
	quad.material = m
	_prints = MultiMesh.new()
	_prints.transform_format = MultiMesh.TRANSFORM_3D
	_prints.use_custom_data = true
	_prints.mesh = quad
	_prints.instance_count = 320
	for i in 320:
		_prints.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * 0.001), Vector3(0, -50, 0)))
	var node := MultiMeshInstance3D.new()
	node.multimesh = _prints
	node.custom_aabb = AABB(Vector3(-512, -50, -512), Vector3(1024, 300, 1024))
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)


## A print pressed into the snow; size in metres along the stride.
func press(at: Vector3, yaw: float, size: Vector2) -> void:
	if _prints == null or field.cover_at(Vector2(at.x, at.z)).b > 0.5 or absf(at.y - field.height(at.x, at.z)) > 0.4:
		return
	var up := field.normal(at.x, at.z)
	var ahead := Vector3(-sin(yaw), 0, -cos(yaw))
	ahead = (ahead - up * ahead.dot(up)).normalized()
	_prints.set_instance_transform(_next_print, Transform3D(Basis(ahead.cross(up) * size.x, up, -ahead * size.y), field.ground(Vector2(at.x, at.z)) + up * 0.025))
	_prints.set_instance_custom_data(_next_print, Color(_drift, 0, 0, 0))
	_next_print = (_next_print + 1) % _prints.instance_count


func _set_mist() -> void:
	RenderingServer.global_shader_parameter_set("mist_dir", Vector4(_glow_dir.x, _glow_dir.y, _glow_dir.z, _drift)) # w is the weather clock
	RenderingServer.global_shader_parameter_set("mist", Vector4(_haze if stage >= Stage.MIST else 0.0, _ground, _drift * 0.045, 1.0 if stage >= Stage.FILM else 0.25))


func _water_material(level: float, foam := 0.0) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/water.gdshader")
	m.set_shader_parameter("height_map", terrain.height_map)
	m.set_shader_parameter("level", level)
	m.set_shader_parameter("foam_boost", foam)
	m.set_shader_parameter("fall", field.fall if level < 10.0 else field.fall + Vector2(0, -14))
	return m


func _build_water() -> void:
	# 128 m tiles let the frustum discard the water you cannot see.
	var plane := PlaneMesh.new()
	plane.size = Vector2.ONE * 128.0
	var low := _water_material(TerrainField.WATER)
	for z in 8:
		for x in 8:
			var at := Vector3(x * 128 - 448, TerrainField.WATER, z * 128 - 448)
			var wet := false
			for i in 81:
				if field.height(at.x - 60 + (i % 9) * 15, at.z - 60 + (i / 9) * 15) < 0.0:
					wet = true
					break
			if wet:
				_water_tile(plane, low, at)
	var top := PlaneMesh.new()
	top.size = Vector2(110, 206)
	_water_tile(top, _water_material(45.6, 0.12), Vector3(field.fall.x + 14, 45.6, field.fall.y - 106))


func _water_tile(mesh: Mesh, material: Material, at: Vector3) -> void:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.material_override = material
	node.position = at
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)


func _build_waterfall() -> void:
	# Find the lip: the last high ground along the river's centre line.
	var lip := field.fall.y - 26.0
	while lip < field.fall.y + 20.0 and field.height(field.fall.x, lip) > 38.0:
		lip += 0.5
	for sheet in [[8.5, 0.0, 1.0, 1.0], [6.5, 0.9, 1.35, 0.75], [10.5, -0.5, 0.8, 0.55]]:
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var point := func(u: float, v: float) -> Vector3:
			var bulge := sin(u * PI)
			var wide: float = sheet[0] * (1.0 + v * 0.30)
			return Vector3((u - 0.5) * 2.0 * wide, 45.7 - 46.2 * v * v * 0.92 - v * 3.6, lip - 2.5 + sqrt(v) * (6.0 + bulge * 1.6) + sheet[1])
		for j in 18:
			for i in 10:
				for q in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]:
					var u: float = (i + q[0]) / 10.0
					var v: float = (j + q[1]) / 18.0
					st.set_uv(Vector2(u, v))
					st.set_normal(Vector3(0, 0.35, 1).normalized())
					st.add_vertex(point.call(u, v))
		var m := ShaderMaterial.new()
		m.shader = preload("res://world/shaders/waterfall.gdshader")
		m.set_shader_parameter("speed", sheet[2])
		m.set_shader_parameter("softness", sheet[3])
		var node := MeshInstance3D.new()
		node.mesh = st.commit()
		node.material_override = m
		node.position = Vector3(field.fall.x, 0, 0)
		node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(node)
	var mist := GPUParticles3D.new()
	var pm := ParticleProcessMaterial.new()
	pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	pm.emission_box_extents = Vector3(11, 1, 3)
	pm.direction = Vector3(0, 0.7, 1)
	pm.spread = 40.0
	pm.initial_velocity_min = 1.5
	pm.initial_velocity_max = 5.0
	pm.gravity = Vector3(0.4, 0.25, 0.3)
	pm.scale_min = 5.0
	pm.scale_max = 12.0
	pm.alpha_curve = _fade_curve()
	mist.process_material = pm
	mist.amount = 46
	mist.lifetime = 5.0
	mist.preprocess = 5.0
	mist.draw_pass_1 = _soft_quad(Color(0.86, 0.92, 0.95, 0.16))
	mist.position = Vector3(field.fall.x, 1.5, lip + 4.0)
	mist.visibility_aabb = AABB(Vector3(-30, -5, -15), Vector3(60, 40, 60))
	add_child(mist)


func _build_rain() -> void:
	var streak := QuadMesh.new()
	_rain_material.shader = preload("res://world/shaders/rain.gdshader")
	streak.material = _rain_material
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_custom_data = true
	mm.mesh = streak
	mm.instance_count = 7000
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	for i in mm.instance_count:
		mm.set_instance_transform(i, Transform3D.IDENTITY)
		mm.set_instance_custom_data(i, Color(rng.randf(), rng.randf(), rng.randf(), rng.randf()))
	_rain.multimesh = mm
	_rain.custom_aabb = AABB(Vector3(-12, -8, -12), Vector3(24, 16, 24))
	_rain.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_rain.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	add_child(_rain)


func _build_splashes() -> void:
	for i in 4: # reused in turn; two boots never need more
		var pm := ParticleProcessMaterial.new()
		pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_RING
		pm.emission_ring_axis = Vector3.UP
		pm.emission_ring_radius = 0.10
		pm.emission_ring_inner_radius = 0.04
		pm.emission_ring_height = 0.01
		pm.direction = Vector3.UP
		pm.spread = 48.0
		pm.initial_velocity_min = 0.8
		pm.initial_velocity_max = 2.1
		pm.gravity = Vector3(0, -9.8, 0)
		pm.scale_min = 0.5
		pm.scale_max = 1.3
		pm.alpha_curve = _fade_curve()
		var p := GPUParticles3D.new()
		p.process_material = pm
		p.amount = 26
		p.lifetime = 0.38
		p.one_shot = true
		p.explosiveness = 0.95
		p.emitting = false
		var quad := _soft_quad(Color(0.62, 0.66, 0.68, 0.6))
		quad.size = Vector2(0.016, 0.026)
		p.draw_pass_1 = quad
		add_child(p)
		_splashes.append(p)


## A boot came down; wet ground answers.
func footfall(at: Vector3, speed: float) -> void:
	if field.snowy:
		press(at, _print_yaw(at), Vector2(0.20, 0.42))
		return
	if rain < 0.3 or stage < Stage.RAIN:
		return
	var p := _splashes[_next_splash]
	_next_splash = (_next_splash + 1) % _splashes.size()
	p.global_position = at + Vector3.UP * 0.02
	p.amount_ratio = clampf(speed / 5.0, 0.35, 1.0) * rain
	p.restart()


var _last_step := Vector3.INF

func _print_yaw(at: Vector3) -> float:
	var d := at - _last_step if _last_step != Vector3.INF else Vector3.FORWARD
	_last_step = at
	return atan2(-d.x, -d.z)


static func _fade_curve() -> CurveTexture:
	var c := Curve.new()
	c.add_point(Vector2(0, 0))
	c.add_point(Vector2(0.25, 1))
	c.add_point(Vector2(1, 0))
	var t := CurveTexture.new()
	t.curve = c
	return t


static func _soft_quad(color: Color) -> QuadMesh:
	var g := Gradient.new()
	g.colors = PackedColorArray([Color.WHITE, Color(1, 1, 1, 0.45), Color(1, 1, 1, 0)])
	g.offsets = PackedFloat32Array([0.0, 0.45, 1.0])
	var t := GradientTexture2D.new()
	t.gradient = g
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(0.5, 0.0)
	t.width = 64
	t.height = 64
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.vertex_color_use_as_albedo = true
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.albedo_color = color
	m.albedo_texture = t
	var q := QuadMesh.new()
	q.material = m
	return q


func _apply_preset(p: Dictionary) -> void:
	sun.shadow_enabled = p.shadows and stage >= Stage.SKY
	sun.directional_shadow_max_distance = p.shadow_distance
	sun.directional_shadow_mode = p.splits
	_env.glow_enabled = p.glow and stage >= Stage.FILM
	if _rain.multimesh:
		_rain.multimesh.visible_instance_count = int(7000 * lerpf(0.45, 1.0, p.grass))
	terrain.material.set_shader_parameter("detail", p.detail)
	vegetation.apply_preset(p)
