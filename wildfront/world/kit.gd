class_name Kit
extends RefCounted
## Collects chamfered blocks, scans and vines into a few meshes per site.

const VINES := "vines"

var rng := RandomNumberGenerator.new()
var _tools := {} # material name -> SurfaceTool
var _boxes := []
var _scans := []
var _vines := SurfaceTool.new()
var _vine_count := 0


func _init(seed_value: int) -> void:
	rng.seed = seed_value
	_vines.begin(Mesh.PRIMITIVE_TRIANGLES)


func block(material: String, at: Vector3, size: Vector3, euler := Vector3.ZERO, solid := true) -> void:
	if not _tools.has(material):
		_tools[material] = SurfaceTool.new()
		_tools[material].begin(Mesh.PRIMITIVE_TRIANGLES)
	var xf := Transform3D(Basis.from_euler(euler), at)
	_box(_tools[material], xf, size)
	if solid:
		_boxes.append([xf, size])


func scan(path: String, at: Vector3, yaw := 0.0, scale := 1.0, moss := 0.3, part := "", euler := Vector3.ZERO, solid := true) -> void:
	_scans.append([path, part + "_" if part != "" else "", Transform3D(Basis.from_euler(euler + Vector3(0, yaw, 0)).scaled(Vector3.ONE * scale), at), scale, moss, solid])


## Leaf cards spilling over an edge and thinning out as they hang.
func vines(from: Vector3, to: Vector3, out: Vector3, drop: float, amount := 1.0) -> void:
	var length := from.distance_to(to)
	var count := int(length * drop * 1.15 * amount)
	for i in count:
		var along := rng.randf()
		var strand := absf(sin(along * length * 1.7 + from.x)) * 0.7 + 0.3
		var fall := pow(rng.randf(), 1.4) * drop * strand
		var p := from.lerp(to, along) + out * rng.randf_range(0.03, 0.22) + Vector3.DOWN * (fall - 0.15)
		_card(p, out, rng.randf_range(0.32, 0.62) * (1.0 - 0.35 * fall / drop), fall / drop)


func _card(p: Vector3, out: Vector3, size: float, low: float) -> void:
	var n := (out + Vector3(rng.randfn(), rng.randfn(), rng.randfn()) * 0.3).normalized()
	var x := n.cross(Vector3.UP).normalized().rotated(n, rng.randf_range(-0.9, 0.9)) * size
	var y := x.cross(n).normalized() * -size
	var cell := Vector2(rng.randi() % 2, rng.randi() % 2) * 0.5
	var shade := rng.randf_range(0.45, 1.0)
	for v in [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]:
		_vines.set_uv(cell + Vector2(0.004 + 0.246 * (v[0] + 1), 0.496 - 0.246 * (v[1] + 1)))
		_vines.set_normal((out + Vector3.UP * 0.4).normalized())
		_vines.set_color(Color(0.7, 0.12 * low, shade))
		_vines.add_vertex(p + x * v[0] + y * v[1])
	_vine_count += 1


## Plain data, so tools/bake_maps.gd can store it.
func finish(at: Vector3) -> Dictionary:
	var meshes := {}
	for material: String in _tools:
		_tools[material].index()
		meshes[material] = _tools[material].commit_to_arrays()
	if _vine_count:
		_vines.index()
		meshes[VINES] = _vines.commit_to_arrays()
	return {"at": at, "meshes": meshes, "boxes": _boxes, "scans": _scans}


## Makes a finished kit real. `skins`: material name -> Material.
static func raise(made: Dictionary, skins: Dictionary) -> Node3D:
	var root := Node3D.new()
	root.position = made.at
	for name: String in made.meshes:
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, made.meshes[name])
		var node := MeshInstance3D.new()
		node.mesh = mesh
		if name == VINES:
			node.material_override = Scans.leaves("trees/olive_cards", Color(0.8, 1.0, 0.55), 1.4)
			node.visibility_range_end = 190.0
		else:
			node.material_override = skins[name]
			if name == "rust": # thin bars nobody can see from afar
				node.visibility_range_end = 130.0
		root.add_child(node)
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	var shapes := {}
	for b: Array in made.boxes:
		if not shapes.has(b[1]):
			shapes[b[1]] = BoxShape3D.new()
			shapes[b[1]].size = b[1]
		Vegetation._hit(body, shapes[b[1]], b[0])
	for s: Array in made.scans:
		for lod in 2:
			var node := MeshInstance3D.new()
			node.mesh = Scans.mesh(s[0], s[1] + "LOD%d" % lod)
			node.material_override = Scans.scan(s[0], s[4])
			node.transform = s[2]
			node.visibility_range_begin = 28.0 * s[3] if lod else 0.0
			node.visibility_range_end = 160.0 * s[3] if lod else 28.0 * s[3]
			root.add_child(node)
		if s[5]:
			var key: String = s[0] + s[1]
			if not shapes.has(key):
				shapes[key] = Scans.mesh(s[0], s[1] + "LOD1").create_convex_shape()
			Vegetation._hit(body, shapes[key], s[2])
	root.add_child(body)
	return root


func _box(st: SurfaceTool, xf: Transform3D, size: Vector3) -> void:
	var b := minf(0.05, size[size.min_axis_index()] * 0.2)
	var h := size / 2
	for axis in 3:
		for s in [-1.0, 1.0]:
			var n := Vector3.ZERO
			n[axis] = s
			var u := (axis + 1) % 3
			var v := (axis + 2) % 3
			var c := []
			for q in [[-1, -1], [1, -1], [1, 1], [-1, 1]]:
				var p := Vector3.ZERO
				p[axis] = s * h[axis]
				p[u] = q[0] * (h[u] - b)
				p[v] = q[1] * (h[v] - b)
				c.append(p)
			_face(st, xf, c, n)
	for axis in 3:
		var u := (axis + 1) % 3
		var v := (axis + 2) % 3
		for su in [-1.0, 1.0]:
			for sv in [-1.0, 1.0]:
				var n := Vector3.ZERO
				n[u] = su
				n[v] = sv
				var c := []
				for e in [[-1, true], [1, true], [1, false], [-1, false]]:
					var p := Vector3.ZERO
					p[axis] = e[0] * (h[axis] - b)
					p[u] = su * (h[u] if e[1] else h[u] - b)
					p[v] = sv * (h[v] - b if e[1] else h[v])
					c.append(p)
				_face(st, xf, c, n.normalized())


func _face(st: SurfaceTool, xf: Transform3D, c: Array, n: Vector3) -> void:
	var order := [0, 1, 2, 0, 2, 3] if (c[1] - c[0]).cross(c[2] - c[0]).dot(n) < 0.0 else [0, 2, 1, 0, 3, 2]
	for i in order:
		st.set_normal(xf.basis * n)
		st.add_vertex(xf * c[i])
