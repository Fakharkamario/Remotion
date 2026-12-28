class_name Sounds
extends RefCounted
## Plays the game's own synthesised sounds (tools/art/make_sounds.py) through a
## small pool, with a little pitch variation so repeats never sound identical.

const VOICES := 20
const VARIANTS := {"step_mud": 4, "step_grass": 4, "step_stone": 4, "step_snow": 4, "impact": 3, "clang": 3}
const REACH := {"blast": 320.0, "roar_big": 300.0, "growl_big": 160.0, "roar_small": 140.0, "quake": 220.0, "powerdown": 200.0, "stomp": 120.0, "breath": 140.0, "rip": 120.0, "clang": 90.0}

static var _root: Node
static var _pool: Array[AudioStreamPlayer3D] = []
static var _flat: Array[AudioStreamPlayer] = []
static var _next := 0
static var _streams := {}
static var played := {} # counts, for tests


static func attach(root: Node) -> void:
	_root = root
	_pool.clear()
	_flat.clear()
	_next = 0
	for i in VOICES:
		var p := AudioStreamPlayer3D.new()
		p.attenuation_filter_cutoff_hz = 7000.0
		root.add_child(p)
		_pool.append(p)
	for i in 5:
		var p := AudioStreamPlayer.new()
		root.add_child(p)
		_flat.append(p)


static func forget() -> void:
	_streams.clear()


static func stream(id: String) -> AudioStream:
	if not _streams.has(id):
		_streams[id] = load("res://assets/sounds/%s.wav" % id)
	return _streams[id]


static func play(id: String, at: Vector3, db := 0.0) -> void:
	played[id] = played.get(id, 0) + 1
	if not is_instance_valid(_root) or _pool.is_empty():
		return
	var p := _pool[_next % VOICES]
	_next += 1
	p.stream = stream(id + (str(randi() % VARIANTS[id]) if VARIANTS.has(id) else ""))
	p.global_position = at
	p.max_distance = REACH.get(id, 55.0)
	p.unit_size = 22.0 if REACH.has(id) else 6.0
	p.volume_db = db
	p.pitch_scale = randf_range(0.95, 1.06)
	p.play()


## Sounds in the player's own head: interface, hits, heartbeat.
static func ui(id: String, db := 0.0) -> void:
	played[id] = played.get(id, 0) + 1
	if not is_instance_valid(_root) or _flat.is_empty():
		return
	var p := _flat[_next % _flat.size()]
	_next += 1
	p.stream = stream(id)
	p.volume_db = db
	p.pitch_scale = randf_range(0.98, 1.03)
	p.play()


## A looping bed whose level the caller sets.
static func loop(root: Node, id: String) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	var s: AudioStreamWAV = stream(id).duplicate()
	s.loop_mode = AudioStreamWAV.LOOP_FORWARD
	s.loop_end = int(s.get_length() * s.mix_rate)
	p.stream = s
	p.volume_db = -80.0
	root.add_child(p)
	return p
