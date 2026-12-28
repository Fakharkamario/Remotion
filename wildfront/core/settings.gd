extends Node
## Player preferences. Everything here is local to the device.

signal changed(key: String)

const PATH := "user://settings.json"
const DEFAULTS := {
	"graphics_preset": -1, # -1 = use the recommendation for this device
	"auto_drop": 0, # detail steps this device proved to need below its recommendation
	"fps_limit": 60,
	"dynamic_resolution": true,
	"battery_saver": false,
	"camera_sensitivity": 1.0,
	"aim_sensitivity": 0.6,
	"invert_y": false,
	"hunter_name": "",
	"look": [-1, -1, -1], # colours of scarf, jacket and coat
	"arena": {}, # the rules last chosen for a fight
	"aim_assist": true,
	"gyro": false,
	"auto_sprint": true,
	"music": 0.6,
	"prepared": "", # version and graphics chip whose first start is behind us
	"last_map": "summit", # opened first next time
	"difficulty": 1, # 0 easy, 1 normal, 2 hard
	"volume": 0.9,
	"screen_shake": 1.0,
	"controls_opacity": 0.75,
	"controls_scale": 1.0,
	"controls_layout": {}, # button id -> [x, y], normalized to the screen
}

var _values := DEFAULTS.duplicate(true)
var path := PATH


func _ready() -> void:
	reload()


func reload() -> void:
	_values = DEFAULTS.duplicate(true)
	var saved := SaveStore.read(path)
	for key in saved:
		if not DEFAULTS.has(key):
			continue
		var want := typeof(DEFAULTS[key])
		var value = saved[key]
		if want == TYPE_INT and value is float: # JSON has only one number type
			value = int(value)
		if typeof(value) == want:
			_values[key] = value


func get_value(key: String) -> Variant:
	return _values[key]


func set_value(key: String, value: Variant) -> void:
	assert(DEFAULTS.has(key), "Unknown setting " + key)
	if _values[key] == value:
		return
	_values[key] = value
	changed.emit(key)


func save() -> void:
	var err := SaveStore.write(path, _values)
	if err != OK:
		push_error("Settings could not be saved: " + error_string(err))


func _notification(what: int) -> void:
	# Android may kill a paused app without any further callback.
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_WM_CLOSE_REQUEST:
		save()
