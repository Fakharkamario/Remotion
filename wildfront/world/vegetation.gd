class_name Vegetation
extends Node3D
## Instanced forest, rocks and undergrowth from the baked placement file, plus
## the camera-following grass.

const CELL := 64.0
const STRIDE := 7 # x y z yaw scale tilt_x tilt_z
const TREES := {
	"broadleaf": [Color(1.0, 1.08, 0.72), 1.9, 0.72], "fir": [Color(0.86, 1.0, 0.86), 1.5, 0.27],
	"pine": [Color(0.86, 1.0, 0.78), 1.5, 0.19], "island": [Color(0.98, 1.05, 0.72), 1.4, 0.42],
	"spruce": [Color(0.62, 0.86, 0.78), 1.25, 0.17], "olive": [Color(0.95, 1.05, 0.72), 1.35, 0.14], "thicket": [Color(1.05, 1.0, 0.8), 1.35, 0.38],
}

var field: TerrainField
var trunk_count := 0
var _lods := {0: [], 1: [], 2: []}
var _under: Array[MultiMeshInstance3D] = []
var _under_materials: Array[ShaderMaterial] = []
var _grass: Array[Dictionary] = []
var _tracked: Array[ShaderMaterial] = []
var _shafts := ShaderMaterial.new()


func build(terrain: Terrain) -> void:
	field = terrain.field
	var data := FileAccess.get_file_as_bytes(field.dir + "instances.bin").to_float32_array()
	var offset := 0
	for kind in field.info.counts:
		var count := int(field.info.counts[kind])
		var cells := _group(data, offset, count, 32.0 if kind in ["fern", "flowers", "shrub", "nettle", "branches"] else CELL)
		offset += count * STRIDE
		match kind:
			"broadleaf", "fir", "spruce", "olive", "thicket", "pine", "island":
				_trees(kind, cells)
			"fern":
				_undergrowth("plants/fern", ["P1_LOD1", "P2_LOD1"], cells, Color(0.72, 0.95, 0.42), 0.4)
			"flowers":
				_undergrowth("plants/flowers", ["P0_LOD1", "P2_LOD1"], cells, Color(1.15, 1.1, 0.9), 0.2)
			"shrub":
				_undergrowth("plants/shrub", ["P0_LOD1", "P1_LOD1"], cells, Color(1.1, 1.1, 0.8), 0.4)
			"nettle":
				_undergrowth("plants/nettle", ["P0_LOD1", "P1_LOD1"], cells, Color(0.95, 1.05, 0.6), 0.5)
			"branches":
				_litter("rocks/branches", ["P0", "P1", "P2"], cells)
			"rocks":
				_solid("rocks/mossy", ["P0", "P1", "P2", "P3", "P4", "P5"], cells, 0.85, 90.0)
			"logs":
				_solid("rocks/log", [""], cells, 1.0, 70.0)
			"cliffs":
				_solid("rocks/cliff", [""], cells, 0.5, 220.0)
	_build_grass(terrain)
	if not field.snowy:
		_build_shafts(data)


func _group(data: PackedFloat32Array, offset: int, count: int, size: float) -> Dictionary:
	var cells := {}
	for i in count:
		var o := offset + i * STRIDE
		var p := Vector3(data[o], data[o + 1], data[o + 2])
		var id := Vector2i(floori(p.x / size), floori(p.z / size))
		var centre := Vector3((id.x + 0.5) * size, 0, (id.y + 0.5) * size)
		if not cells.has(id):
			cells[id] = {"at": centre, "items": [] as Array[Transform3D]}
		cells[id].items.append(Transform3D((Basis.from_euler(Vector3(data[o + 5], 0, data[o + 6])) * Basis(Vector3.UP, data[o + 3])).scaled(Vector3.ONE * data[o + 4]), p - centre))
	return cells


func _trees(kind: String, cells: Dictionary) -> void:
	var spec: Array = TREES[kind]
	var bark := Scans.scan("trees/%s_bark" % ("fir" if kind == "spruce" else kind), 0.0, Color(0.9, 0.86, 0.8))
	var cards := Scans.leaves("trees/%s_cards" % kind, spec[0], spec[1])
	var far := Scans.leaves("trees/%s_far" % kind, spec[0], spec[1])
	if kind == "spruce": # its picture was taken with the snow on
		far = Scans.leaves("trees/spruce_far", Color(0.94, 0.98, 1.02), 1.25)
		far.set_shader_parameter("snowed", true)
	var shape := CylinderShape3D.new()
	shape.radius = spec[2]
	shape.height = 5.0 # model units, like the radius; each tree scales it
	for cell in cells.values():
		for lod in 3:
			var mesh: Mesh = Scans.mesh("trees/" + kind, "LOD%d" % lod)
			mesh.surface_set_material(0, bark if lod < 2 else far)
			if lod < 2:
				mesh.surface_set_material(1, cards)
			var node := _batch(mesh, cell.items, cell.at, lod < 2)
			_lods[lod].append(node)
		var body := _body(cell.at)
		for xf: Transform3D in cell.items:
			var hit := CollisionShape3D.new()
			hit.shape = shape
			var size := xf.basis.x.length()
			hit.transform = Transform3D(Basis.from_scale(Vector3.ONE * size), xf.origin + Vector3.UP * 2.3 * size)
			body.add_child(hit)
			trunk_count += 1


func _solid(path: String, parts: Array, cells: Dictionary, moss: float, split: float) -> void:
	var material := Scans.scan(path, moss)
	for cell in cells.values():
		var sets := {}
		for i in cell.items.size():
			sets.get_or_add(parts[i % parts.size()], [] as Array[Transform3D]).append(cell.items[i])
		var body := _body(cell.at)
		for part in sets:
			var prefix: String = part + "_" if part != "" else ""
			for lod in 2:
				var mesh := Scans.mesh(path, prefix + "LOD%d" % lod)
				mesh.surface_set_material(0, material)
				var node := _batch(mesh, sets[part], cell.at, true)
				node.visibility_range_begin = split if lod else 0.0
				node.visibility_range_end = 0.0 if lod else split
			var shape := Scans.mesh(path, prefix + "LOD1").create_trimesh_shape()
			for xf: Transform3D in sets[part]:
				var hit := CollisionShape3D.new()
				hit.shape = shape
				hit.transform = xf
				body.add_child(hit)


func _undergrowth(path: String, parts: Array, cells: Dictionary, tint: Color, tall: float) -> void:
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/plant.gdshader")
	m.set_shader_parameter("color_map", load("res://assets/%s_c.jpg" % path))
	m.set_shader_parameter("tint", tint)
	m.set_shader_parameter("tall", tall)
	_under_materials.append(m)
	_tracked.append(m)
	for cell in cells.values():
		for k in parts.size():
			var items: Array[Transform3D] = []
			for i in range(k, cell.items.size(), parts.size()):
				items.append(cell.items[i])
			if not items.is_empty():
				var mesh := Scans.mesh(path, parts[k])
				mesh.surface_set_material(0, m)
				_under.append(_batch(mesh, items, cell.at, false))


## Fallen branches: instanced like plants, no collision, lying flat.
func _litter(path: String, parts: Array, cells: Dictionary) -> void:
	for cell in cells.values():
		for k in parts.size():
			var items: Array[Transform3D] = []
			for i in range(k, cell.items.size(), parts.size()):
				items.append(cell.items[i])
			if items.is_empty():
				continue
			var mesh := Scans.mesh(path, parts[k] + "_LOD1")
			mesh.surface_set_material(0, Scans.scan(path, 0.45, Color(0.85, 0.78, 0.7)))
			var node := _batch(mesh, items, cell.at, false)
			node.visibility_range_end = 60.0


func _build_grass(terrain: Terrain) -> void:
	var tuft := SurfaceTool.new()
	tuft.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rng := RandomNumberGenerator.new()
	rng.seed = 8
	for blade in 15: # curved, tapering blades; opaque, so they cost no overdraw
		var at := Vector3(rng.randf_range(-0.27, 0.27), 0, rng.randf_range(-0.27, 0.27))
		var yaw := rng.randf() * TAU
		var side := Vector3(cos(yaw), 0, sin(yaw)) * rng.randf_range(0.006, 0.011)
		var lean := Vector3(-sin(yaw), 0, cos(yaw)) * rng.randf_range(0.05, 0.26)
		var tall := rng.randf_range(0.16, 0.42)
		var shade := rng.randf()
		var ring := []
		for k in 4:
			var h := k / 3.0
			var c := at + Vector3.UP * tall * (h - 0.18 * h * h) + lean * h * h
			var w := side * (1.0 - h * h * 0.96)
			ring.append([c - w, c + w, h])
		for k in 3:
			for v in [[k, 0], [k, 1], [k + 1, 1], [k, 0], [k + 1, 1], [k + 1, 0]]:
				tuft.set_uv(Vector2(shade, ring[v[0]][2]))
				tuft.set_normal((lean.normalized() * (0.3 + ring[v[0]][2]) + Vector3.UP).normalized())
				tuft.add_vertex(ring[v[0]][v[1]])
	var cards := SurfaceTool.new()
	cards.begin(Mesh.PRIMITIVE_TRIANGLES)
	for a in [0.0, PI / 2]:
		var x := Vector3(cos(a), 0, sin(a)) * 0.8
		for v in [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]:
			cards.set_uv(Vector2(v[0] * 0.5 + 0.5, 1.0 - v[1]))
			cards.set_normal(Vector3.UP)
			cards.add_vertex(x * v[0] + Vector3.UP * v[1] * 0.72)
	_grass_ring(terrain, tuft.commit(), "res://assets/plants/grass_blades.png", false, 0.36, 0.0, 14.0, 4)
	_grass_ring(terrain, cards.commit(), "res://assets/plants/grass_far.png", true, 0.9, 12.0, 80.0, 6)


func _grass_ring(terrain: Terrain, mesh: ArrayMesh, texture: String, card: bool, spacing: float, inner: float, outer: float, tiles: int) -> void:
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/grass.gdshader")
	for p in {"height_map": terrain.height_map, "normal_map": terrain.normal_map, "cover_map": terrain.cover_map,
			"color_map": load(texture), "spacing": spacing, "inner": inner, "outer": outer, "card": card}.keys():
		m.set_shader_parameter(p, {"height_map": terrain.height_map, "normal_map": terrain.normal_map, "cover_map": terrain.cover_map,
			"color_map": load(texture), "spacing": spacing, "inner": inner, "outer": outer, "card": card}[p])
	mesh.surface_set_material(0, m)
	_tracked.append(m)
	var root := Node3D.new()
	root.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	add_child(root)
	var side := ceili(outer * 2.0 / spacing / tiles)
	var width := side * spacing
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = side * side
	for k in side * side:
		mm.set_instance_transform(k, Transform3D(Basis.IDENTITY, Vector3(k % side, 0, k / side) * spacing))
	for z in tiles:
		for x in tiles:
			var corner := Vector2(x, z) * width - Vector2.ONE * tiles * width / 2.0
			var nearest := Vector2(clampf(0, corner.x, corner.x + width), clampf(0, corner.y, corner.y + width)).length()
			if nearest > outer:
				continue
			var node := MultiMeshInstance3D.new()
			node.multimesh = mm
			node.position = Vector3(snappedf(corner.x, spacing), 0, snappedf(corner.y, spacing))
			node.custom_aabb = AABB(Vector3(-1, -12, -1), Vector3(width + 2, 150, width + 2))
			node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			root.add_child(node)
	_grass.append({"root": root, "material": m, "spacing": spacing, "card": card, "outer": outer})


func _build_shafts(data: PackedFloat32Array) -> void:
	_shafts.shader = preload("res://world/shaders/shaft.gdshader")
	var quad := QuadMesh.new()
	quad.material = _shafts
	var items: Array[Transform3D] = []
	var rng := RandomNumberGenerator.new()
	rng.seed = 12
	for i in range(0, int(field.info.counts.broadleaf)): # beams stand beside big trees
		if i % 3 == 0:
			var p := Vector3(data[i * STRIDE], data[i * STRIDE + 1] - 1.0, data[i * STRIDE + 2]) + Vector3(rng.randf_range(-7, 7), 0, rng.randf_range(-7, 7))
			items.append(Transform3D(Basis.from_scale(Vector3(rng.randf_range(0.7, 2.4), rng.randf_range(13, 20), 1)), p))
	var node := _batch(quad, items, Vector3.ZERO, false)
	node.custom_aabb = AABB(Vector3(-512, -10, -512), Vector3(1024, 160, 1024))


func set_sun(direction: Vector3, color: Color, strength: float) -> void:
	_shafts.set_shader_parameter("sun_dir", direction)
	_shafts.set_shader_parameter("beam_color", color)
	_shafts.set_shader_parameter("strength", strength)


func apply_preset(p: Dictionary) -> void:
	for node in _lods[0]:
		node.visibility_range_end = p.tree_lod
	for node in _lods[1]:
		node.visibility_range_begin = p.tree_lod
		node.visibility_range_end = p.tree_lod * 2.4
	for node in _lods[2]:
		node.visibility_range_begin = p.tree_lod * 2.4
		node.visibility_range_end = p.tree_distance
	for node in _under:
		node.multimesh.visible_instance_count = ceili(node.multimesh.instance_count * p.grass)
		node.visibility_range_end = p.under_distance + 24.0
	for m in _under_materials:
		m.set_shader_parameter("range_end", p.under_distance)
	for ring in _grass:
		ring.material.set_shader_parameter("density", p.grass)
		if ring.card:
			ring.material.set_shader_parameter("outer", minf(ring.outer, p.grass_distance))
			ring.material.set_shader_parameter("inner", 12.0 if p.grass_blades else 0.0)
		else:
			ring.root.visible = p.grass_blades


func visible_undergrowth() -> int:
	var n := 0
	for node in _under:
		n += node.multimesh.visible_instance_count
	return n


func track(eye: Vector3, player_position: Vector3) -> void:
	for ring in _grass:
		ring.root.position = Vector3(snappedf(eye.x, ring.spacing), 0, snappedf(eye.z, ring.spacing))
	for m in _tracked:
		m.set_shader_parameter("player_position", player_position)


func _body(at: Vector3) -> StaticBody3D:
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	body.position = at
	add_child(body)
	return body


func _batch(mesh: Mesh, items: Array[Transform3D], at: Vector3, shadows: bool) -> MultiMeshInstance3D:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = items.size()
	for i in items.size():
		mm.set_instance_transform(i, items[i])
	var node := MultiMeshInstance3D.new()
	node.multimesh = mm
	node.position = at
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if shadows else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)
	return node
