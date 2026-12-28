class_name TerrainField
extends RefCounted
## Analytic height of the proving-ground valley. The mesh, collision, water and
## vegetation all sample this, so they cannot disagree.

const SIZE := 512.0
const HALF := SIZE / 2.0
const STEP := 2.0
const CELLS := int(SIZE / STEP)
const WATER := 0.0
const LAKE := Vector2(62, 42)
const RUINS := Vector2(-52, -34)
const RUINS_HEIGHT := 9.0
const SPAWN := Vector2(-24, -14)

var heights := PackedFloat32Array() # (CELLS + 1)^2, row-major by z

var _hills := FastNoiseLite.new()
var _ridge := FastNoiseLite.new()


func _init() -> void:
	_hills.seed = 41
	_hills.frequency = 0.0085
	_hills.fractal_octaves = 4
	_ridge.seed = 87
	_ridge.frequency = 0.0075
	_ridge.fractal_type = FastNoiseLite.FRACTAL_RIDGED
	_ridge.fractal_octaves = 4
	heights.resize((CELLS + 1) * (CELLS + 1))
	var i := 0
	for z in CELLS + 1:
		for x in CELLS + 1:
			heights[i] = _evaluate(x * STEP - HALF, z * STEP - HALF)
			i += 1


func _evaluate(x: float, z: float) -> float:
	var p := Vector2(x, z)
	var h := 7.0 + _hills.get_noise_2d(x, z) * 9.0
	var rim := smoothstep(130.0, 235.0, p.length())
	h += rim * (26.0 + (_ridge.get_noise_2d(x, z) + 0.6) * 42.0)
	# River: a meandering bed that leaves the lake to the south-east.
	if z > LAKE.y - 10.0:
		var bed := LAKE.x + sin(z * 0.022) * 26.0 - 20.0
		var width := 9.0 + 0.03 * (z - LAKE.y)
		var bank := smoothstep(width + 26.0, width, absf(x - bed))
		h = lerpf(h, -2.6, bank * smoothstep(LAKE.y - 10.0, LAKE.y + 20.0, z))
	var shore := (p - LAKE).length() + _hills.get_noise_2d(x * 2.0, z * 2.0) * 14.0
	h = lerpf(h, -5.5, smoothstep(62.0, 22.0, shore))
	h = lerpf(h, RUINS_HEIGHT, smoothstep(44.0, 27.0, (p - RUINS).length()))
	h = lerpf(h, RUINS_HEIGHT - 0.4, smoothstep(15.0, 6.0, (p - SPAWN).length()))
	return h


func at_index(x: int, z: int) -> float:
	return heights[clampi(z, 0, CELLS) * (CELLS + 1) + clampi(x, 0, CELLS)]


## Height on the same triangles the mesh uses.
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
