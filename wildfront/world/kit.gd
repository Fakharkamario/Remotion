class_name Kit
extends RefCounted
## Collects chamfered blocks, scans and vines into a few meshes per site.

var root := Node3D.new()
var rng := RandomNumberGenerator.new()
var _tools := {}
var _body := StaticBody3D.new()
var _vines := SurfaceTool.new()
var _vine_count := 0


func _init(seed_value: int) -> void:
	rng.seed = seed_value
	_body.collision_layer = 1
	_body.collision_mask = 0
	root.add_child(_body)
	_vines.begin(Mesh.PRIMITIVE_TRIANGLES)


func block(material: Material, at: Vector3, size: Vector3, euler := Vector3.ZERO, solid := true) -> void:
	if not _tools.has(material):
		_tools[material] = SurfaceTool.new()
		_tools[material].begin(Mesh.PRIMITIVE_TRIANGLES)
	var xf := Transform3D(Basis.from_euler(euler), at)
	_box(_tools[material], xf, size)
	if solid:
		var hit := CollisionShape3D.new()
		var box := BoxShape3D.new()
		box.size = size
		hit.shape = box
		hit.transform = xf
		_body.add_child(hit)


func scan(path: String, at: Vector3, yaw := 0.0, scale := 1.0, moss := 0.3, part := "", euler := Vector3.ZERO, solid := true) -> Node3D:
	var prefix := part + "_" if part != "" else ""
	var xf := Transform3D(Basis.from_euler(euler + Vector3(0, yaw, 0)).scaled(Vector3.ONE * scale), at)
	for lod in 2:
		var node := MeshInstance3D.new()
		node.mesh = Scans.mesh(path, prefix + "LOD%d" % lod)
		node.material_override = Scans.scan(path, moss)
		node.transform = xf
		node.visibility_range_begin = 28.0 * scale if lod else 0.0
		node.visibility_range_end = 160.0 * scale if lod else 28.0 * scale
		root.add_child(node)
	if solid:
		var hit := CollisionShape3D.new()
		hit.shape = Scans.mesh(path, prefix + "LOD1").create_convex_shape()
		hit.transform = xf
		_body.add_child(hit)
	return root.get_child(root.get_child_count() - 1)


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


func finish() -> Node3D:
	for material in _tools:
		var node := MeshInstance3D.new()
		node.mesh = _tools[material].commit()
		node.material_override = material
		root.add_child(node)
	if _vine_count:
		var node := MeshInstance3D.new()
		node.mesh = _vines.commit()
		node.material_override = Scans.leaves("trees/olive_cards", Color(0.8, 1.0, 0.55), 1.4)
		node.visibility_range_end = 190.0
		root.add_child(node)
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
