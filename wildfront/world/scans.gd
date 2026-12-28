class_name Scans
extends RefCounted
## Loads meshes and builds materials for the photoscanned assets. Cached.

static var _meshes := {}
static var _materials := {}


static func forget() -> void:
	_meshes.clear()
	_materials.clear()


static func mesh(path: String, part := "LOD0") -> Mesh:
	if not _meshes.has(path):
		var parts := {}
		var root: Node = (load("res://assets/" + path + ".glb") as PackedScene).instantiate()
		for child in root.find_children("*", "MeshInstance3D", true, false):
			parts[String(child.name)] = child.mesh
		root.free()
		_meshes[path] = parts
	assert(_meshes[path].has(part), "%s has no %s, only %s" % [path, part, _meshes[path].keys()])
	return _meshes[path][part]


static func scan(path: String, moss := 0.0, tint := Color.WHITE, metal := 0.0) -> ShaderMaterial:
	return _make("scan", path, {"moss": moss, "tint": tint, "metal": metal})


static func surface(path: String, tiling: float, moss := 0.5, tint := Color.WHITE, metal := 0.0) -> ShaderMaterial:
	return _make("surface", path, {"tiling": tiling, "moss": moss, "tint": tint, "metal": metal,
			"grime_map": load("res://assets/ground/rust_n.png")})


static func leaves(path: String, tint := Color.WHITE, gain := 1.6) -> ShaderMaterial:
	var key := "leaves" + path + str(tint)
	if not _materials.has(key):
		var m := ShaderMaterial.new()
		m.shader = preload("res://world/shaders/leaves.gdshader")
		m.set_shader_parameter("color_map", load("res://assets/" + path + ".png"))
		m.set_shader_parameter("tint", tint)
		m.set_shader_parameter("gain", gain)
		_materials[key] = m
	return _materials[key]


static func _make(kind: String, path: String, params: Dictionary) -> ShaderMaterial:
	var key := kind + path + str(params)
	if not _materials.has(key):
		var m := ShaderMaterial.new()
		m.shader = load("res://world/shaders/%s.gdshader" % kind)
		m.set_shader_parameter("color_map", load("res://assets/%s_c.jpg" % path))
		m.set_shader_parameter("detail_map", load("res://assets/%s_n.png" % path))
		m.set_shader_parameter("moss_map", preload("res://assets/ground/grass_c.jpg"))
		for p in params:
			m.set_shader_parameter(p, params[p])
		_materials[key] = m
	return _materials[key]
