class_name Terrain
extends Node3D
## Chunked terrain with two geometric LODs. Skirts hide the seams between them.

const CHUNK := 32 # cells per side

var field: TerrainField
var material := ShaderMaterial.new()


func build(source: TerrainField) -> void:
	field = source
	material.shader = preload("res://world/shaders/terrain.gdshader")
	material.set_shader_parameter("ground_albedo", preload("res://assets/textures/ground037_alb_ht.png"))
	material.set_shader_parameter("ground_normal", preload("res://assets/textures/ground037_nrm_rgh.png"))
	material.set_shader_parameter("rock_albedo", preload("res://assets/textures/rock023_alb_ht.png"))
	material.set_shader_parameter("rock_normal", preload("res://assets/textures/rock023_nrm_rgh.png"))
	material.set_shader_parameter("water_level", TerrainField.WATER)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	add_child(body)
	for cz in range(0, TerrainField.CELLS, CHUNK):
		for cx in range(0, TerrainField.CELLS, CHUNK):
			_chunk(cx, cz, 1, 0.0, 150.0)
			_chunk(cx, cz, 4, 150.0, 0.0)
			body.add_child(_collision(cx, cz))


func _chunk(cx: int, cz: int, stride: int, begin: float, end: float) -> void:
	var node := MeshInstance3D.new()
	node.position = Vector3((cx + CHUNK / 2.0) * TerrainField.STEP - TerrainField.HALF, 0,
			(cz + CHUNK / 2.0) * TerrainField.STEP - TerrainField.HALF)
	node.mesh = _mesh(cx, cz, stride, node.position)
	node.material_override = material
	node.visibility_range_begin = begin
	node.visibility_range_end = end
	node.gi_mode = GeometryInstance3D.GI_MODE_DISABLED
	add_child(node)


func _mesh(cx: int, cz: int, stride: int, origin: Vector3) -> ArrayMesh:
	var n := CHUNK / stride
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var index := PackedInt32Array()
	for z in range(-1, n + 2):
		for x in range(-1, n + 2):
			var gx := cx + clampi(x, 0, n) * stride
			var gz := cz + clampi(z, 0, n) * stride
			var skirt := x < 0 or z < 0 or x > n or z > n
			var h := field.at_index(gx, gz)
			verts.append(Vector3(gx * TerrainField.STEP - TerrainField.HALF - origin.x, h - (3.0 if skirt else 0.0),
					gz * TerrainField.STEP - TerrainField.HALF - origin.z))
			normals.append(Vector3(field.at_index(gx - 1, gz) - field.at_index(gx + 1, gz), TerrainField.STEP * 2.0,
					field.at_index(gx, gz - 1) - field.at_index(gx, gz + 1)).normalized())
	var row := n + 3
	for z in n + 2:
		for x in n + 2:
			var a := z * row + x
			index.append_array([a, a + 1, a + row, a + 1, a + row + 1, a + row])
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_INDEX] = index
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _collision(cx: int, cz: int) -> CollisionShape3D:
	var faces := PackedVector3Array()
	var point := func(x: int, z: int) -> Vector3:
		return Vector3(x * TerrainField.STEP - TerrainField.HALF, field.at_index(x, z), z * TerrainField.STEP - TerrainField.HALF)
	for z in range(cz, cz + CHUNK):
		for x in range(cx, cx + CHUNK):
			var b: Vector3 = point.call(x + 1, z)
			var c: Vector3 = point.call(x, z + 1)
			faces.append_array([point.call(x, z), b, c, b, point.call(x + 1, z + 1), c])
	var shape := ConcavePolygonShape3D.new()
	shape.set_faces(faces)
	var node := CollisionShape3D.new()
	node.shape = shape
	return node
