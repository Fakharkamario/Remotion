class_name Ruins
extends Node3D
## The collapsed relay station: cover, vault walls, low gaps and a raised floor.
## TEMPORARY geometry (box modules) until the Phase 5 art pass.

var material: ShaderMaterial
var _body := StaticBody3D.new()


func build(surface: ShaderMaterial) -> void:
	material = surface
	position = Vector3(TerrainField.RUINS.x, TerrainField.RUINS_HEIGHT, TerrainField.RUINS.y)
	_body.collision_layer = 1
	_body.collision_mask = 0
	add_child(_body)
	block(Vector3(0, -0.4, 0), Vector3(26, 1.1, 20)) # foundation, top at 0.15
	# Frame: some columns are snapped short.
	var heights := [4.0, 4.0, 2.3, 4.0, 4.0, 4.0, 4.0, 1.4, 4.0, 4.0, 3.1, 4.0]
	for i in 12:
		var h: float = heights[i]
		block(Vector3(-11.0 + (i % 4) * 7.3, 0.15 + h / 2, -8.0 + (i / 4) * 8.0), Vector3(0.7, h, 0.7))
	# Upper floor, with the south-east corner gone.
	block(Vector3(-3.7, 4.35, -4.0), Vector3(15.6, 0.4, 9.0))
	block(Vector3(-7.4, 4.35, 4.4), Vector3(8.2, 0.4, 7.8))
	block(Vector3(8.0, 3.3, 5.6), Vector3(7.0, 0.35, 6.5), Vector3(-0.42, 0.1, 0.08)) # fallen slab
	block(Vector3(-11.0, 6.2, -4.0), Vector3(0.35, 3.3, 8.6)) # surviving upper wall
	block(Vector3(-5.0, 5.4, -8.3), Vector3(12.0, 1.7, 0.35))
	# Ground-floor walls with openings.
	block(Vector3(-7.4, 1.9, -8.0), Vector3(6.6, 3.5, 0.35))
	block(Vector3(3.6, 1.2, -8.0), Vector3(6.6, 2.1, 0.35))
	block(Vector3(-11.0, 1.9, 3.5), Vector3(0.35, 3.5, 8.0))
	block(Vector3(-3.7, 0.7, 8.0), Vector3(6.6, 1.1, 0.35)) # vault height
	block(Vector3(4.4, 0.6, 1.0), Vector3(0.4, 0.9, 5.0)) # vault height
	block(Vector3(-3.0, 1.55, 0.2), Vector3(4.0, 0.3, 1.4)) # crouch under: 1.25 m gap
	block(Vector3(-4.8, 0.78, 0.2), Vector3(0.35, 1.25, 1.4))
	block(Vector3(-1.2, 0.78, 0.2), Vector3(0.35, 1.25, 1.4))
	# Ramp to the upper floor.
	block(Vector3(8.3, 2.1, -4.6), Vector3(9.4, 0.35, 2.6), Vector3(0, 0, -0.465))
	# Rubble and approach walls outside.
	for r in [[Vector3(15, 0.3, 6), Vector3(2.6, 0.9, 1.2), 0.5], [Vector3(17, 0.2, 2), Vector3(1.4, 0.8, 2.2), -0.3],
			[Vector3(13.5, 0.1, 10), Vector3(3.2, 0.5, 1.6), 1.1], [Vector3(20, 0.5, 13), Vector3(5.0, 1.1, 0.4), -0.6],
			[Vector3(22, 1.2, 3), Vector3(0.7, 2.6, 0.7), 0.2], [Vector3(23, 0.1, 8), Vector3(0.7, 3.4, 0.7), 0.9]]:
		block(r[0], r[1], Vector3(0.1, r[2], 1.45 if r[0].x == 23 else 0.06))


func block(at: Vector3, size: Vector3, euler := Vector3.ZERO) -> void:
	var xf := Transform3D(Basis.from_euler(euler), at)
	var mesh := MeshInstance3D.new()
	mesh.mesh = _bevelled(size)
	mesh.material_override = material
	mesh.transform = xf
	add_child(mesh)
	var hit := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = size
	hit.shape = box
	hit.transform = xf
	_body.add_child(hit)


## A box with chipped, chamfered edges, so silhouettes catch the light.
func _bevelled(size: Vector3) -> ArrayMesh:
	var b := minf(0.06, size[size.min_axis_index()] * 0.25)
	var h := size / 2
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for axis in 3:
		for sgn in [-1.0, 1.0]:
			var n := Vector3.ZERO
			n[axis] = sgn
			var u := (axis + 1) % 3
			var v := (axis + 2) % 3
			var c := []
			for uv in [[-1, -1], [1, -1], [1, 1], [-1, 1]]:
				var p := Vector3.ZERO
				p[axis] = sgn * h[axis]
				p[u] = uv[0] * (h[u] - b)
				p[v] = uv[1] * (h[v] - b)
				c.append(p)
			_face(st, c, n)
	for axis in 3: # edges running along each axis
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
				_face(st, c, n.normalized())
	return st.commit()


func _face(st: SurfaceTool, c: Array, n: Vector3) -> void:
	# Godot front faces wind clockwise.
	var order := [0, 1, 2, 0, 2, 3] if (c[1] - c[0]).cross(c[2] - c[0]).dot(n) < 0.0 else [0, 2, 1, 0, 3, 2]
	for i in order:
		st.set_normal(n)
		st.add_vertex(c[i])
