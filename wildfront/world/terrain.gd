class_name Terrain
extends Node3D
## A few shared grid meshes displaced on the GPU, with three distance LODs.

const CHUNK := 32 # cells per side (64 m)
const WIDE := 4 # chunks per side of the far patches

var field: TerrainField
var material := ShaderMaterial.new()
var height_map: ImageTexture
var normal_map: Texture2D
var cover_map: Texture2D


func build(source: TerrainField) -> void:
	field = source
	var side := TerrainField.CELLS + 1
	var image := Image.create_from_data(side, side, false, Image.FORMAT_RF, field.heights.to_byte_array())
	height_map = ImageTexture.create_from_image(image)
	normal_map = load(field.dir + "normal.png")
	cover_map = load(field.dir + "cover.png")
	material.shader = preload("res://world/shaders/snowfield.gdshader") if field.snowy else preload("res://world/shaders/terrain.gdshader")
	material.set_shader_parameter("height_map", height_map)
	material.set_shader_parameter("normal_map", normal_map)
	material.set_shader_parameter("cover_map", cover_map)
	var sets := ["snow", "thaw", "grass", "rock"] if field.snowy else ["grass", "forest", "mud", "strata", "rock"]
	for id: String in sets:
		material.set_shader_parameter(id + "_c", load("res://assets/ground/%s_c.jpg" % id))
	for id: String in sets:
		material.set_shader_parameter(id + "_n", load("res://assets/ground/%s_n.png" % id))
	var lods := [[_grid(1), 0.0, 150.0], [_grid(2), 150.0, 330.0], [_grid(4), 330.0, 0.0]]
	var far := _grid(8, CHUNK * WIDE)
	var wide := {}
	for cz in range(0, TerrainField.CELLS, CHUNK * WIDE): # one patch for sixteen, from half a kilometre
		for cx in range(0, TerrainField.CELLS, CHUNK * WIDE):
			wide[Vector2i(cx, cz) / (CHUNK * WIDE)] = _patch(far, cx, cz, CHUNK * WIDE, 520.0, 0.0)
	for cz in range(0, TerrainField.CELLS, CHUNK):
		for cx in range(0, TerrainField.CELLS, CHUNK):
			for lod in lods:
				var node := _patch(lod[0], cx, cz, CHUNK, lod[1], lod[2])
				node.visibility_parent = node.get_path_to(wide[Vector2i(cx, cz) / (CHUNK * WIDE)])
	_collision()


func _patch(mesh: Mesh, cx: int, cz: int, cells: int, from: float, to: float) -> MeshInstance3D:
	var low := INF
	var high := -INF
	for z in range(cz, cz + cells + 1, 2):
		for x in range(cx, cx + cells + 1, 2):
			low = minf(low, field.at_index(x, z))
			high = maxf(high, field.at_index(x, z))
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.position = Vector3(cx + cells / 2.0, 0, cz + cells / 2.0) * TerrainField.STEP - Vector3(TerrainField.HALF, 0, TerrainField.HALF)
	node.material_override = material
	var half := cells * TerrainField.STEP / 2.0
	node.custom_aabb = AABB(Vector3(-half, low - 5, -half), Vector3(half * 2, high - low + 8, half * 2))
	node.visibility_range_begin = from
	node.visibility_range_end = to
	node.gi_mode = GeometryInstance3D.GI_MODE_DISABLED
	add_child(node)
	return node


## Flat grid; UV2.x marks the skirt that hides cracks between LODs.
func _grid(stride: int, cells := CHUNK) -> ArrayMesh:
	var n := cells / stride
	var verts := PackedVector3Array()
	var skirt := PackedVector2Array()
	var index := PackedInt32Array()
	for z in range(-1, n + 2):
		for x in range(-1, n + 2):
			verts.append(Vector3((clampi(x, 0, n) * stride - cells / 2.0) * TerrainField.STEP, 0,
					(clampi(z, 0, n) * stride - cells / 2.0) * TerrainField.STEP))
			skirt.append(Vector2(maxf(1.0, stride * 0.5) if x < 0 or z < 0 or x > n or z > n else 0.0, 0))
	var row := n + 3
	for z in n + 2:
		for x in n + 2:
			var a := z * row + x
			index.append_array([a, a + 1, a + row, a + 1, a + row + 1, a + row])
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_TEX_UV2] = skirt
	arrays[Mesh.ARRAY_INDEX] = index
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _collision() -> void:
	var shape := HeightMapShape3D.new()
	shape.map_width = TerrainField.CELLS + 1
	shape.map_depth = TerrainField.CELLS + 1
	var data := field.heights.duplicate()
	for i in data.size():
		data[i] /= TerrainField.STEP # the shape is scaled up uniformly
	shape.map_data = data
	var node := CollisionShape3D.new()
	node.shape = shape
	node.scale = Vector3.ONE * TerrainField.STEP
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	body.add_child(node)
	add_child(body)
