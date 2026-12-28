extends Node
## Turns the graphics settings into real renderer state, and holds the frame
## rate by scaling 3D resolution when the device cannot keep up.

signal preset_applied(preset: Dictionary)

const NAMES: Array[String] = ["Low", "Medium", "High", "Ultra"]
const PRESETS: Array[Dictionary] = [
	{"scale": 0.6, "msaa": Viewport.MSAA_DISABLED, "shadows": true, "shadow_size": 1024,
		"shadow_distance": 26.0, "splits": 0, "grass": 0.42, "grass_distance": 34.0, "grass_blades": false, "under_distance": 20.0,
		"tree_distance": 1600.0, "tree_lod": 26.0, "glow": false, "detail": false, "lod_threshold": 4.0, "lean": true, "rock_near": 0.25, "rock_far": 1.3},
	{"scale": 0.75, "msaa": Viewport.MSAA_DISABLED, "shadows": true, "shadow_size": 2048,
		"shadow_distance": 45.0, "splits": 0, "grass": 0.55, "grass_distance": 48.0, "grass_blades": false, "under_distance": 30.0,
		"tree_distance": 1600.0, "tree_lod": 42.0, "glow": true, "detail": true, "lod_threshold": 2.0, "lean": true, "rock_near": 0.4, "rock_far": 1.8},
	{"scale": 0.9, "msaa": Viewport.MSAA_2X, "shadows": true, "shadow_size": 2048,
		"shadow_distance": 85.0, "splits": 1, "grass": 0.85, "grass_distance": 68.0, "grass_blades": true, "under_distance": 45.0,
		"tree_distance": 1600.0, "tree_lod": 62.0, "glow": true, "detail": true, "lod_threshold": 1.0, "lean": false, "rock_near": 0.7, "rock_far": 2.4},
	{"scale": 1.0, "msaa": Viewport.MSAA_4X, "shadows": true, "shadow_size": 4096,
		"shadow_distance": 140.0, "splits": 2, "grass": 1.0, "grass_distance": 80.0, "grass_blades": true, "under_distance": 60.0,
		"tree_distance": 1600.0, "tree_lod": 85.0, "glow": true, "detail": true, "lod_threshold": 1.0, "lean": false, "rock_near": 1.0, "rock_far": 4.0},
]
const MIN_SCALE_FACTOR := 0.6

var active := 1
var _factor := 1.0
var _smoothed_ms := 16.0
var _settle := 0.0
var _slow := 0.0 # seconds spent too slow at the lowest resolution
var drop := 0 # steps the device proved to need below its recommended level


func _ready() -> void:
	drop = clampi(Settings.get_value("auto_drop"), 0, 3)
	Settings.changed.connect(_on_setting_changed)
	apply()


func recommended() -> int:
	return recommend(OS.has_feature("mobile"), OS.get_memory_info().get("physical", 0),
			OS.get_processor_count(), RenderingServer.get_video_adapter_name())


## Pure so it can be tested against known devices.
static func recommend(mobile: bool, memory: int, cores: int, gpu: String) -> int:
	if not mobile:
		return 3
	var gb := memory / 1073741824.0
	var tier := 0
	if gb >= 10.5 and cores >= 8:
		tier = 2
	elif gb >= 5.0 and cores >= 6:
		tier = 1
	var digits := RegEx.create_from_string("Adreno.*?(\\d{3})").search(gpu)
	if digits:
		var model := digits.get_string(1).to_int()
		if model >= 740:
			tier = maxi(tier, 2)
		elif model < 610:
			tier = 0
		elif model < 700:
			tier = mini(tier, 1)
	return tier


func current() -> Dictionary:
	return PRESETS[active]


func apply() -> void:
	var chosen: int = Settings.get_value("graphics_preset")
	active = maxi(recommended() - drop, 0) if chosen < 0 else clampi(chosen, 0, PRESETS.size() - 1)
	if Settings.get_value("battery_saver"):
		active = mini(active, 0)
	var p := current()
	var vp := get_viewport()
	vp.msaa_3d = p.msaa
	vp.mesh_lod_threshold = p.lod_threshold
	RenderingServer.directional_shadow_atlas_set_size(p.shadow_size, true)
	Engine.max_fps = target_fps()
	_factor = 1.0
	_settle = 2.0
	_apply_scale()
	preset_applied.emit(p)


func target_fps() -> int:
	return 30 if Settings.get_value("battery_saver") else Settings.get_value("fps_limit")


func _apply_scale() -> void:
	get_viewport().scaling_3d_scale = current().scale * _factor


func _process(delta: float) -> void:
	if not Settings.get_value("dynamic_resolution"):
		return
	_smoothed_ms = lerpf(_smoothed_ms, delta * 1000.0, 0.05)
	_settle -= delta
	if _settle > 0.0:
		return
	var budget := 1000.0 / target_fps()
	# Resolution is not enough: in Auto, give up a whole step of detail instead.
	var stuck: bool = _smoothed_ms > budget * 1.25 and _factor <= MIN_SCALE_FACTOR + 0.01 and Settings.get_value("graphics_preset") < 0 and active > 0
	_slow = _slow + delta if stuck else 0.0
	if _slow > 6.0:
		_slow = 0.0
		drop += 1
		apply()
		Settings.set_value("auto_drop", drop) # remembered, so the next start is right at once
		return
	var next := _factor
	if _smoothed_ms > budget * 1.15:
		next = maxf(_factor - 0.08, MIN_SCALE_FACTOR)
	elif _smoothed_ms < budget * 1.04:
		next = minf(_factor + 0.04, 1.0)
	if not is_equal_approx(next, _factor):
		_factor = next
		_settle = 0.75
		_apply_scale()


func _on_setting_changed(key: String) -> void:
	if key in ["graphics_preset", "battery_saver", "fps_limit"]:
		apply()
	elif key == "dynamic_resolution":
		_factor = 1.0
		_apply_scale()
