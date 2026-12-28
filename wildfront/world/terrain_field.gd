class_name TerrainField
extends RefCounted
## The designed valley (tools/art/make_world.py): height, cover and places.
## Mesh, collision, water and gameplay all read this one source.

const SIZE := 1024.0
const HALF := SIZE / 2.0
const STEP := 2.0
const CELLS := int(SIZE / STEP)
const WATER := 0.0
const COVER := 512 # pixels per side of the copy gameplay reads
const MAPS := {
	"valley": {"dir": "res://assets/world/", "title": "The Green Valley", "snow": false},
	"summit": {"dir": "res://assets/summit/", "title": "Whitefall Summit", "snow": true},
}

var id := "valley"
var dir := ""
var snowy := false
var heights: PackedFloat32Array # (CELLS + 1)^2, row-major by z
var info: Dictionary
var spawn: Vector2
var lake: Vector2
var fall: Vector2
var places := {} # name -> {at: Vector3, radius: float}
var cover: Image # r forest, g path, b red rock, a ambient occlusion


func _init(map := "valley") -> void:
	id = map
	dir = MAPS[map].dir
	snowy = MAPS[map].snow
	heights = FileAccess.get_file_as_bytes(dir + "height.bin").to_float32_array()
	assert(heights.size() == (CELLS + 1) * (CELLS + 1), "no heights in " + dir)
	info = JSON.parse_string(FileAccess.get_file_as_string(dir + "world.json"))
	spawn = Vector2(info.spawn[0], info.spawn[1])
	lake = Vector2(info.lake[0], info.lake[1])
	fall = Vector2(info.fall[0], info.fall[1])
	for name in info.poi:
		var p: Array = info.poi[name]
		places[name] = {"at": Vector3(p[0], p[3], p[1]), "radius": p[2]}
	# A copy of its own: reading a texture back depends on the phone's graphics chip.
	if FileAccess.file_exists(dir + "cover.bin"):
		cover = Image.create_from_data(COVER, COVER, false, Image.FORMAT_RGBA8, FileAccess.open_compressed(dir + "cover.bin", FileAccess.READ, FileAccess.COMPRESSION_ZSTD).get_var())
	else:
		cover = cover_source(dir)


## From the picture itself, so only where the project's sources are.
static func cover_source(from: String) -> Image:
	var image := Image.load_from_file(ProjectSettings.globalize_path(from + "cover.png"))
	image.convert(Image.FORMAT_RGBA8)
	image.resize(COVER, COVER, Image.INTERPOLATE_BILINEAR)
	return image


func at_index(x: int, z: int) -> float:
	return heights[clampi(z, 0, CELLS) * (CELLS + 1) + clampi(x, 0, CELLS)]


func height(x: float, z: float) -> float:
	var gx := clampf((x + HALF) / STEP, 0.0, CELLS - 0.001)
	var gz := clampf((z + HALF) / STEP, 0.0, CELLS - 0.001)
	var ix := int(gx)
	var iz := int(gz)
	var fx := gx - ix
	var fz := gz - iz
	var a := at_index(ix, iz)
	var b := at_index(ix + 1, iz)
	var c := at_index(ix, iz + 1)
	var d := at_index(ix + 1, iz + 1)
	if fx + fz <= 1.0:
		return a + (b - a) * fx + (c - a) * fz
	return d + (c - d) * (1.0 - fx) + (b - d) * (1.0 - fz)


func normal(x: float, z: float) -> Vector3:
	return Vector3(height(x - STEP, z) - height(x + STEP, z), STEP * 2.0,
			height(x, z - STEP) - height(x, z + STEP)).normalized()


func ground(p: Vector2) -> Vector3:
	return Vector3(p.x, height(p.x, p.y), p.y)


func cover_at(p: Vector2) -> Color:
	var s := cover.get_width()
	return cover.get_pixel(clampi(int((p.x + HALF) / SIZE * s), 0, s - 1), clampi(int((p.y + HALF) / SIZE * s), 0, s - 1))
