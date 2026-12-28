class_name Vegetation
extends Node3D
## Instanced plants and rocks, batched per cell so they cull and fade by range.

const CELL := 64.0

var field: TerrainField
var _trees: Array[Array] = [] # [near, far]
var _grass: Array[MultiMeshInstance3D] = []
var _grass_material := ShaderMaterial.new()
var _rock_material: ShaderMaterial


func build(source: TerrainField, rock_material: ShaderMaterial) -> void:
	field = source
	_rock_material = rock_material
	var density := FastNoiseLite.new()
	density.seed = 5
	density.frequency = 0.013
	var rng := RandomNumberGenerator.new()
	rng.seed = 20260

	var bark := ShaderMaterial.new()
	bark.shader = preload("res://world/shaders/surface.gdshader")
	bark.set_shader_parameter("albedo_map", preload("res://assets/textures/rock023_alb_ht.png"))
	bark.set_shader_parameter("normal_map", preload("res://assets/textures/rock023_nrm_rgh.png"))
	bark.set_shader_parameter("moss_map", preload("res://assets/textures/ground037_alb_ht.png"))
	bark.set_shader_parameter("tint", Color(0.50, 0.40, 0.31))
	bark.set_shader_parameter("tiling", 0.7)
	bark.set_shader_parameter("moss", 0.9)
	var leaves := _foliage(preload("res://assets/textures/leaves.png"), 0.35)
	var frond := _foliage(preload("res://assets/textures/fern.png"), 0.1)
	frond.set_shader_parameter("tone", Color(0.82, 0.88, 0.72))
	_grass_material.shader = preload("res://world/shaders/grass.gdshader")

	var near: Array[ArrayMesh] = []
	var far: Array[ArrayMesh] = []
	for i in 4:
		for lod in 2:
			var mesh := Flora.tree(11 + i * 7, lod)
			mesh.surface_set_material(0, bark)
			mesh.surface_set_material(1, leaves)
			(near if lod == 0 else far).append(mesh)
	var fern := Flora.fern(3)
	fern.surface_set_material(0, frond)
	var grass := Flora.grass(9)
	grass.surface_set_material(0, _grass_material)

	var trunks := StaticBody3D.new()
	trunks.collision_layer = 1
	trunks.collision_mask = 0
	add_child(trunks)
	var trunk := CylinderShape3D.new()
	trunk.radius = 0.4
	trunk.height = 6.0

	var cells := int(TerrainField.SIZE / CELL)
	for cz in cells:
		for cx in cells:
			var corner := Vector2(cx, cz) * CELL - Vector2.ONE * TerrainField.HALF
			var origin := Vector3(corner.x + CELL / 2, 0, corner.y + CELL / 2)
			var species: Array[Array] = [[], [], [], []]
			for i in 46:
				var p := corner + Vector2(rng.randf(), rng.randf()) * CELL
				if density.get_noise_2dv(p) < 0.02 + rng.randf() * 0.12 or field.height(p.x, p.y) > 38.0 or not _plantable(p, 0.9, 0.86, 20.0):
					continue
				var s := rng.randf_range(0.8, 1.35)
				var at := field.ground(p) + Vector3.DOWN * 0.15
				species[rng.randi() % 4].append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * s), at - origin))
				var hit := CollisionShape3D.new()
				hit.shape = trunk
				hit.position = at + Vector3.UP * 3.0
				trunks.add_child(hit)
			for i in 4:
				if not species[i].is_empty():
					_trees.append([_batch(near[i], species[i], origin, true), _batch(far[i], species[i], origin, false)])
			var ferns: Array = []
			for i in 90:
				var p := corner + Vector2(rng.randf(), rng.randf()) * CELL
				if density.get_noise_2dv(p) > -0.05 and _plantable(p, 0.5, 0.8, 14.0):
					ferns.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(0.7, 1.5)), field.ground(p) - origin))
			if not ferns.is_empty():
				_batch(fern, ferns, origin, false).visibility_range_end = 70.0
			# Grass uses smaller cells so that far ones drop out early.
			for q in 4:
				var sub := corner + Vector2(q % 2, q / 2) * CELL / 2
				var mid := Vector3(sub.x + CELL / 4, 0, sub.y + CELL / 4)
				var tufts: Array = []
				for i in 1300:
					var p := sub + Vector2(rng.randf(), rng.randf()) * CELL / 2
					if _plantable(p, 0.8, 0.84, 9.0):
						var up := field.normal(p.x, p.y)
						var b := Basis(Quaternion(Vector3.UP, up)) * Basis(Vector3.UP, rng.randf() * TAU)
						tufts.append(Transform3D(b.scaled(Vector3.ONE * rng.randf_range(0.7, 1.35)), field.ground(p) - mid))
				if not tufts.is_empty():
					_grass.append(_batch(grass, tufts, mid, false))
	_rocks(rng)


func apply_preset(p: Dictionary) -> void:
	for pair in _trees:
		pair[0].visibility_range_end = p.tree_lod
		pair[1].visibility_range_begin = p.tree_lod
		pair[1].visibility_range_end = p.tree_distance
	for batch in _grass:
		batch.multimesh.visible_instance_count = int(batch.multimesh.instance_count * p.grass)
		batch.visibility_range_end = p.grass_distance + CELL * 0.36
	_grass_material.set_shader_parameter("fade_end", p.grass_distance)


func visible_grass() -> int:
	var n := 0
	for batch in _grass:
		n += batch.multimesh.visible_instance_count
	return n


func track(player_position: Vector3) -> void:
	_grass_material.set_shader_parameter("player_position", player_position)


func _plantable(p: Vector2, shore: float, flatness: float, clear: float) -> bool:
	return field.height(p.x, p.y) > TerrainField.WATER + shore and field.normal(p.x, p.y).y > flatness \
			and p.distance_to(TerrainField.SPAWN) > clear * 0.35 and p.distance_to(TerrainField.RUINS) > clear


func _batch(mesh: Mesh, items: Array, origin: Vector3, shadows: bool) -> MultiMeshInstance3D:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = items.size()
	for i in items.size():
		mm.set_instance_transform(i, items[i])
	var node := MultiMeshInstance3D.new()
	node.multimesh = mm
	node.position = origin
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if shadows else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)
	return node


func _foliage(texture: Texture2D, sway: float) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = preload("res://world/shaders/foliage.gdshader")
	m.set_shader_parameter("albedo_map", texture)
	m.set_shader_parameter("sway", sway)
	return m


func _rocks(rng: RandomNumberGenerator) -> void:
	var meshes: Array[Mesh] = []
	for scene in [preload("res://assets/models/RockA.glb"), preload("res://assets/models/RockB.glb"), preload("res://assets/models/RockC.glb")]:
		var root: Node = scene.instantiate()
		for child in root.find_children("*", "MeshInstance3D", true, false):
			meshes.append(child.mesh)
		root.free()
	# Rocks gather in groups around a few boulders instead of being sprinkled.
	for group in 70:
		var c := Vector2(rng.randf_range(-230, 230), rng.randf_range(-230, 230))
		if c.distance_to(TerrainField.RUINS) < 30.0 or c.distance_to(TerrainField.SPAWN) < 10.0 \
				or field.height(c.x, c.y) > 34.0: # peaks: the far terrain LOD would leave them hovering
			continue
		var big := rng.randf_range(1.2, 3.2)
		for i in rng.randi_range(2, 6):
			var s := big if i == 0 else big * rng.randf_range(0.15, 0.45)
			var p := c if i == 0 else c + Vector2.from_angle(rng.randf() * TAU) * big * rng.randf_range(0.7, 1.8)
			var node := MeshInstance3D.new()
			node.mesh = meshes[rng.randi() % meshes.size()]
			var size := node.mesh.get_aabb().get_longest_axis_size()
			node.basis = Basis.from_euler(Vector3(rng.randf_range(-0.3, 0.3), rng.randf() * TAU, rng.randf_range(-0.3, 0.3))).scaled(Vector3.ONE * s * 2.0 / size)
			node.position = field.ground(p) + Vector3.DOWN * s * 0.25
			node.material_override = _rock_material
			node.visibility_range_end = 60.0 + s * 160.0
			add_child(node)
			if s > 0.5:
				node.create_convex_collision()
