class_name World
extends Node3D
## Phase 1 proving ground: a 512 m valley with a lake, river, forest and ruins.

const DAY_SECONDS := 1200.0

var field := TerrainField.new()
var terrain := Terrain.new()
var vegetation := Vegetation.new()
var time_of_day := 8.4 # hours
var clock_running := true

var _sun := DirectionalLight3D.new()
var _env := Environment.new()
var _sky := ProceduralSkyMaterial.new()


func _ready() -> void:
	_build_light()
	terrain.build(field)
	add_child(terrain)
	_build_water()
	var concrete := _surface(Color(0.86, 0.85, 0.80), 0.25, 0.22, 0.75)
	var ruins := Ruins.new()
	add_child(ruins)
	ruins.build(concrete)
	add_child(vegetation)
	vegetation.build(field, _surface(Color(0.92, 0.92, 0.90), 0.85, 0.3, 0.7))
	Graphics.preset_applied.connect(_apply_preset)
	_apply_preset(Graphics.current())
	_update_sun()


func spawn_point() -> Vector3:
	return field.ground(TerrainField.SPAWN) + Vector3.UP * 0.1


func _process(delta: float) -> void:
	if clock_running:
		time_of_day = fposmod(time_of_day + delta * 24.0 / DAY_SECONDS, 24.0)
		_update_sun()


func _surface(tint: Color, saturation: float, tiling: float, moss: float) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/surface.gdshader")
	m.set_shader_parameter("albedo_map", preload("res://assets/textures/rock023_alb_ht.png"))
	m.set_shader_parameter("normal_map", preload("res://assets/textures/rock023_nrm_rgh.png"))
	m.set_shader_parameter("moss_map", preload("res://assets/textures/ground037_alb_ht.png"))
	m.set_shader_parameter("tint", tint)
	m.set_shader_parameter("saturation", saturation)
	m.set_shader_parameter("tiling", tiling)
	m.set_shader_parameter("moss", moss)
	return m


func _build_light() -> void:
	_sun.directional_shadow_blend_splits = false
	_sun.shadow_bias = 0.06
	_sun.shadow_normal_bias = 1.6
	add_child(_sun)
	var sky := Sky.new()
	sky.sky_material = _sky
	sky.radiance_size = Sky.RADIANCE_SIZE_128
	sky.process_mode = Sky.PROCESS_MODE_INCREMENTAL
	_env.background_mode = Environment.BG_SKY
	_env.sky = sky
	_env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	_env.ambient_light_energy = 0.9
	_env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	_env.tonemap_white = 5.0
	_env.fog_enabled = true
	_env.fog_density = 0.0022
	_env.fog_sky_affect = 0.15
	_env.fog_aerial_perspective = 0.55
	_env.fog_height = 3.0
	_env.fog_height_density = 0.012
	_env.glow_intensity = 0.35
	_env.glow_bloom = 0.04
	_env.glow_hdr_threshold = 1.1
	var node := WorldEnvironment.new()
	node.environment = _env
	add_child(node)


func _update_sun() -> void:
	var angle := (time_of_day - 6.0) / 12.0 * PI # 0 at sunrise, PI at sunset
	var elevation := sin(angle)
	var day := smoothstep(-0.12, 0.25, elevation)
	var golden := smoothstep(0.65, 0.05, absf(elevation)) * day
	# At night the same light plays the moon, on the opposite side.
	var from := Vector3(cos(angle), elevation, 0.45) if elevation > -0.05 else Vector3(-cos(angle), -elevation, 0.45)
	from.y = maxf(from.y, 0.10)
	_sun.basis = Basis.looking_at(-from.normalized(), Vector3.UP)
	_sun.light_color = Color(0.55, 0.67, 1.0).lerp(Color(1.0, 0.95, 0.86).lerp(Color(1.0, 0.66, 0.38), golden), day)
	_sun.light_energy = lerpf(0.14, 1.9, day)
	_sky.sky_top_color = Color(0.012, 0.018, 0.045).lerp(Color(0.17, 0.33, 0.58), day)
	_sky.sky_horizon_color = Color(0.03, 0.045, 0.085).lerp(Color(0.66, 0.74, 0.80).lerp(Color(0.96, 0.66, 0.44), golden * 0.7), day)
	_sky.ground_horizon_color = _sky.sky_horizon_color
	_sky.ground_bottom_color = Color(0.02, 0.025, 0.03).lerp(Color(0.22, 0.24, 0.20), day)
	_env.fog_light_color = _sky.sky_horizon_color
	_env.fog_light_energy = lerpf(0.5, 0.85, day)


func _build_water() -> void:
	var side := TerrainField.CELLS + 1
	var image := Image.create_from_data(side, side, false, Image.FORMAT_RF, field.heights.to_byte_array())
	image.convert(Image.FORMAT_RH) # half floats can be filtered on every mobile GPU
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/water.gdshader")
	m.set_shader_parameter("height_map", ImageTexture.create_from_image(image))
	m.set_shader_parameter("world_size", TerrainField.SIZE)
	var plane := PlaneMesh.new()
	plane.size = Vector2.ONE * TerrainField.SIZE
	plane.material = m
	var node := MeshInstance3D.new()
	node.mesh = plane
	node.position.y = TerrainField.WATER
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)


func _apply_preset(p: Dictionary) -> void:
	_sun.shadow_enabled = p.shadows
	_sun.directional_shadow_max_distance = p.shadow_distance
	_sun.directional_shadow_mode = p.splits
	_env.glow_enabled = p.glow
	terrain.material.set_shader_parameter("detail", p.detail)
	vegetation.apply_preset(p)
