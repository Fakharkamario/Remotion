class_name Vegetation
extends Node3D
## Instanced forest, rocks and undergrowth from the baked placement file, plus
## the camera-following grass.

const CELL := 64.0
const WIDE := 256.0 # far trees are drawn in patches this size
const STRIDE := 7 # x y z yaw scale tilt_x tilt_z
const TREES := {
	"broadleaf": [Color(1.0, 1.08, 0.72), 1.9, 0.72], "fir": [Color(0.86, 1.0, 0.86), 1.5, 0.27],
	"pine": [Color(0.86, 1.0, 0.78), 1.5, 0.19], "island": [Color(0.98, 1.05, 0.72), 1.4, 0.42],
	"spruce": [Color(0.62, 0.86, 0.78), 1.25, 0.17], "olive": [Color(0.95, 1.05, 0.72), 1.35, 0.14], "thicket": [Color(1.05, 1.0, 0.8), 1.35, 0.38],
}

var field: TerrainField
var trunk_count := 0
var _lods := {0: [], 1: [], 2: []}
var _wide: Array[MultiMeshInstance3D] = [] # far trees in big patches
var _rocks := {0: [], 1: []} # [node, where its near model ends]
var _under: Array[MultiMeshInstance3D] = []
var _under_materials: Array[ShaderMaterial] = []
var _grass: Array[Dictionary] = []
var _tracked: Array[ShaderMaterial] = []
var _shafts := ShaderMaterial.new()


## Steps, so a loading screen can breathe between them.
func steps(terrain: Terrain) -> Array[Callable]:
	field = terrain.field
	var plan := layout(field)
	var out: Array[Callable] = []
	for kind: String in plan.kinds:
		out.append(_plant.bind(kind, plan.kinds[kind]))
	out.append(_build_grass.bind(terrain))
	if not field.snowy:
		out.append(_build_shafts.bind(plan.shafts))
	return out


func _plant(kind: String, cells: Array) -> void:
	if TREES.has(kind):
		_trees(kind, cells)
		return
	match kind:
		"fern":
			_undergrowth("plants/fern", cells, Color(0.72, 0.95, 0.42), 0.4)
		"flowers":
			_undergrowth("plants/flowers", cells, Color(1.15, 1.1, 0.9), 0.2)
		"shrub":
			_undergrowth("plants/shrub", cells, Color(1.1, 1.1, 0.8), 0.4)
		"nettle":
			_undergrowth("plants/nettle", cells, Color(0.95, 1.05, 0.6), 0.5)
		"branches":
			_litter("rocks/branches", cells)
		"rocks":
			_solid("rocks/mossy", cells, 0.85, 90.0)
		"logs":
			_solid("rocks/log", cells, 1.0, 70.0)
		"cliffs":
			_solid("rocks/cliff", cells, 0.5, 220.0)


# ---- the arrangement: which copies stand together ----------------------------------

const PARTS := {
	"fern": ["P1_LOD1", "P2_LOD1"], "flowers": ["P0_LOD1", "P2_LOD1"], "shrub": ["P0_LOD1", "P1_LOD1"], "nettle": ["P0_LOD1", "P1_LOD1"],
	"branches": ["P0", "P1", "P2"], "rocks": ["P0", "P1", "P2", "P3", "P4", "P5"], "logs": [""], "cliffs": [""],
}


## The arrangement baked by tools/bake_maps.gd, or worked out now without it.
static func layout(field_: TerrainField) -> Dictionary:
	var path := field_.dir + "layout.bin"
	if FileAccess.file_exists(path):
		var file := FileAccess.open_compressed(path, FileAccess.READ, FileAccess.COMPRESSION_ZSTD)
		return file.get_var()
	return arrange(field_)


## {kinds: {kind: [[centre, part, transforms as MultiMesh floats], …]}, shafts: floats}
static func arrange(field_: TerrainField) -> Dictionary:
	var data := FileAccess.get_file_as_bytes(field_.dir + "instances.bin").to_float32_array()
	assert(not data.is_empty(), "no plants for " + field_.dir)
	var kinds := {}
	var offset := 0
	for kind: String in field_.info.counts:
		var count := int(field_.info.counts[kind])
		var cells := _group(data, offset, count, 32.0 if kind in ["fern", "flowers", "shrub", "nettle", "branches"] else CELL)
		offset += count * STRIDE
		var parts: Array = PARTS.get(kind, [""])
		var out := []
		for cell in cells.values():
			for k in parts.size():
				var items: Array[Transform3D] = []
				for i in range(k, cell.items.size(), parts.size()):
					items.append(cell.items[i])
				if items:
					out.append([cell.at, parts[k], _floats(items)])
		kinds[kind] = out
	var beams: Array[Transform3D] = []
	var rng := RandomNumberGenerator.new()
	rng.seed = 12
	for i in range(0, int(field_.info.counts.get("broadleaf", 0)), 3): # beams stand beside big trees
		var p := Vector3(data[i * STRIDE], data[i * STRIDE + 1] - 1.0, data[i * STRIDE + 2]) + Vector3(rng.randf_range(-7, 7), 0, rng.randf_range(-7, 7))
		beams.append(Transform3D(Basis.from_scale(Vector3(rng.randf_range(0.7, 2.4), rng.randf_range(13, 20), 1)), p))
	return {"kinds": kinds, "shafts": _floats(beams)}


static func _floats(items: Array[Transform3D]) -> PackedFloat32Array:
	var out := PackedFloat32Array()
	for t in items:
		for row in 3:
			out.append_array([t.basis.x[row], t.basis.y[row], t.basis.z[row], t.origin[row]])
	return out


static func transform_at(floats: PackedFloat32Array, i: int) -> Transform3D:
	var o := i * 12
	return Transform3D(Vector3(floats[o], floats[o + 4], floats[o + 8]), Vector3(floats[o + 1], floats[o + 5], floats[o + 9]),
			Vector3(floats[o + 2], floats[o + 6], floats[o + 10]), Vector3(floats[o + 3], floats[o + 7], floats[o + 11]))


static func _group(data: PackedFloat32Array, offset: int, count: int, size: float) -> Dictionary:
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


func _trees(kind: String, cells: Array) -> void:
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
	var meshes: Array[Mesh] = []
	for lod in 3:
		var mesh: Mesh = Scans.mesh("trees/" + kind, "LOD%d" % lod)
		mesh.surface_set_material(0, bark if lod < 2 else far)
		if lod < 2:
			mesh.surface_set_material(1, cards)
		meshes.append(mesh)
	var wide := {}
	for cell in cells:
		var id := Vector2i(floori(cell[0].x / WIDE), floori(cell[0].z / WIDE))
		wide.get_or_add(id, []).append(cell)
	for id: Vector2i in wide:
		var centre := Vector3((id.x + 0.5) * WIDE, 0, (id.y + 0.5) * WIDE)
		var all := PackedFloat32Array()
		for cell in wide[id]:
			var floats: PackedFloat32Array = cell[2].duplicate()
			var off: Vector3 = cell[0] - centre
			for i in range(0, floats.size(), 12):
				floats[i + 3] += off.x
				floats[i + 11] += off.z
			all.append_array(floats)
		var node := _batch(meshes[2], all, centre, false)
		_wide.append(node)
		for cell in wide[id]: # these hide while their big patch stands in for them
			cell.append(node)
	for cell in cells:
		for lod in 3:
			var node := _batch(meshes[lod], cell[2], cell[0], lod < 2)
			_lods[lod].append(node)
			node.visibility_parent = node.get_path_to(cell[3])
		var body := _body(cell[0])
		for i in cell[2].size() / 12:
			var at := transform_at(cell[2], i)
			var size := at.basis.x.length()
			_hit(body, shape, Transform3D(Basis.from_scale(Vector3.ONE * size), at.origin + Vector3.UP * 2.3 * size))
			trunk_count += 1
		add_child(body)


func _solid(path: String, cells: Array, moss: float, split: float) -> void:
	var material := Scans.scan(path, moss)
	var made := {} # part -> [near, far, shape]
	for cell in cells:
		var part: String = cell[1]
		if not made.has(part):
			var prefix := part + "_" if part != "" else ""
			var pair := [Scans.mesh(path, prefix + "LOD0"), Scans.mesh(path, prefix + "LOD1")]
			for mesh: Mesh in pair:
				mesh.surface_set_material(0, material)
			made[part] = pair + [pair[1].create_trimesh_shape()]
		for lod in 2:
			var node := _batch(made[part][lod], cell[2], cell[0], true)
			_rocks[lod].append([node, split])
		var body := _body(cell[0])
		for i in cell[2].size() / 12:
			_hit(body, made[part][2], transform_at(cell[2], i))
		add_child(body)


## A shape without a node of its own: there are thousands.
static func _hit(body: StaticBody3D, shape: Shape3D, at: Transform3D) -> void:
	var owner_ := body.create_shape_owner(body)
	body.shape_owner_set_transform(owner_, at)
	body.shape_owner_add_shape(owner_, shape)


func _undergrowth(path: String, cells: Array, tint: Color, tall: float) -> void:
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/plant.gdshader")
	m.set_shader_parameter("color_map", load("res://assets/%s_c.jpg" % path))
	m.set_shader_parameter("tint", tint)
	m.set_shader_parameter("tall", tall)
	_under_materials.append(m)
	_tracked.append(m)
	for cell in cells:
		var mesh := Scans.mesh(path, cell[1])
		mesh.surface_set_material(0, m)
		_under.append(_batch(mesh, cell[2], cell[0], false))


## Fallen branches: instanced like plants, no collision, lying flat.
func _litter(path: String, cells: Array) -> void:
	for cell in cells:
		var mesh := Scans.mesh(path, cell[1] + "_LOD1")
		mesh.surface_set_material(0, Scans.scan(path, 0.45, Color(0.85, 0.78, 0.7)))
		_batch(mesh, cell[2], cell[0], false).visibility_range_end = 60.0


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


func _build_shafts(beams: PackedFloat32Array) -> void:
	_shafts.shader = preload("res://world/shaders/shaft.gdshader")
	var quad := QuadMesh.new()
	quad.material = _shafts
	_batch(quad, beams, Vector3.ZERO, false).custom_aabb = AABB(Vector3(-512, -10, -512), Vector3(1024, 160, 1024))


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
	for node in _wide: # its nearest tree is up to 181 m closer than its middle
		node.visibility_range_begin = p.tree_lod * 2.4 + WIDE * 0.72
		node.visibility_range_end = p.tree_distance + WIDE * 0.72
	for lod in 2:
		for pair: Array in _rocks[lod]:
			var near: float = pair[1] * p.rock_near
			pair[0].visibility_range_begin = near if lod else 0.0
			pair[0].visibility_range_end = (0.0 if pair[1] > 150.0 else pair[1] * p.rock_far) if lod else near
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
	return body # the caller adds it once its shapes are on


func _batch(mesh: Mesh, floats: PackedFloat32Array, at: Vector3, shadows: bool) -> MultiMeshInstance3D:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = floats.size() / 12
	mm.buffer = floats
	var node := MultiMeshInstance3D.new()
	node.multimesh = mm
	node.position = at
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if shadows else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)
	return node
