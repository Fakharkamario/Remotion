class_name Flora
extends RefCounted
## Builds the original plant meshes. Vertex colour: r flutter, g sway, b occlusion.


static func tree(seed_value: int, lod: int) -> ArrayMesh:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var bark := SurfaceTool.new()
	bark.begin(Mesh.PRIMITIVE_TRIANGLES)
	var leaves := SurfaceTool.new()
	leaves.begin(Mesh.PRIMITIVE_TRIANGLES)
	var tall := rng.randf_range(8.5, 12.5)
	var lean := Vector3(rng.randf_range(-1, 1), 0, rng.randf_range(-1, 1)) * 0.7
	var spine: Array[Vector3] = []
	for i in 7:
		var t := i / 6.0
		spine.append(Vector3(0, tall * 0.8 * t, 0) + lean * t * t + Vector3(sin(t * 5.0 + seed_value), 0, cos(t * 4.0)) * 0.16 * t)
	_tube(bark, spine, 0.42, 0.10, 8 if lod == 0 else 4, tall)
	# Root flare
	if lod == 0:
		for i in 5:
			var a := i * TAU / 5.0 + rng.randf()
			var out := Vector3(cos(a), 0, sin(a))
			_tube(bark, [Vector3.UP * 0.75 + out * 0.2, out * 0.62 + Vector3.UP * 0.18, out * 1.15 + Vector3.DOWN * 0.25], 0.2, 0.06, 5, tall)
	var centre := Vector3(lean.x, tall * 0.74, lean.z)
	var limbs := 9
	for i in limbs:
		var t := 0.42 + 0.56 * i / (limbs - 1.0)
		var base := spine[clampi(int(t * 6.0), 0, 5)].lerp(spine[clampi(int(t * 6.0) + 1, 0, 6)], fposmod(t * 6.0, 1.0))
		var a := i * 2.399 + rng.randf_range(-0.3, 0.3)
		var reach := tall * lerpf(0.36, 0.13, t) * rng.randf_range(0.85, 1.15)
		var tip := base + Vector3(cos(a) * reach, reach * rng.randf_range(0.35, 0.65), sin(a) * reach)
		var mid := base.lerp(tip, 0.5) + Vector3.UP * reach * 0.1
		if lod == 0:
			_tube(bark, [base, mid, tip], 0.12, 0.03, 5, tall)
		var cards := 13 if lod == 0 else 4
		for k in cards:
			var along := rng.randf_range(0.35, 1.1)
			var spread := reach * 0.42
			var p := base.lerp(tip, along) + Vector3(rng.randfn(), rng.randfn() * 0.65, rng.randfn()) * spread * 0.6
			_card(leaves, p, centre, rng, rng.randf_range(1.5, 2.3) if lod == 0 else rng.randf_range(2.9, 3.7), tall)
	var mesh := ArrayMesh.new()
	bark.commit(mesh)
	leaves.commit(mesh)
	return mesh


static func fern(seed_value: int) -> ArrayMesh:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 9:
		var a := i * TAU / 9.0 + rng.randf_range(-0.2, 0.2)
		var out := Vector3(cos(a), 0, sin(a))
		var side := out.cross(Vector3.UP) * 0.26
		var length := rng.randf_range(0.75, 1.15)
		var lift := rng.randf_range(0.55, 0.9)
		var prev := Vector3.ZERO
		for s in 4:
			var t := (s + 1) / 4.0
			var next := out * length * t + Vector3.UP * (lift * sin(t * 2.3))
			var n := (next - prev).cross(side).normalized()
			if n.y < 0:
				n = -n
			_quad(st, [prev - side, prev + side, next + side, next - side], 1.0 - s / 4.0, 1.0 - t, n,
					[Color(0.2 * t, 0, 0.3 + 0.7 * s / 4.0), Color(0.6 * t, 0, 0.3 + 0.7 * t)])
			prev = next
	return st.commit()


static func grass(seed_value: int) -> ArrayMesh:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 20:
		var a := rng.randf() * TAU
		var root := Vector3(cos(a), 0, sin(a)) * sqrt(rng.randf()) * 0.55
		var h := rng.randf_range(0.22, 0.62)
		var face := Vector3(cos(a * 3.0), 0, sin(a * 3.0))
		var bend := Vector3(rng.randf_range(-1, 1), 0, rng.randf_range(-1, 1)) * 0.3 * h
		var w := face * 0.014
		var mid := root + bend * 0.3 + Vector3.UP * h * 0.55
		var tip := root + bend + Vector3.UP * h
		var n := face.cross(Vector3.UP)
		for v in [[root - w, 0.0], [root + w, 0.0], [mid + w * 0.75, 0.55], [root - w, 0.0], [mid + w * 0.75, 0.55],
				[mid - w * 0.75, 0.55], [mid - w * 0.75, 0.55], [mid + w * 0.75, 0.55], [tip, 1.0]]:
			st.set_normal(n)
			st.set_uv(Vector2(0, v[1]))
			st.add_vertex(v[0])
	return st.commit()


static func _tube(st: SurfaceTool, path: Array, r0: float, r1: float, sides: int, tall: float) -> void:
	for i in path.size() - 1:
		for s in sides:
			var quad := []
			for c in [[0, 0], [0, 1], [1, 1], [1, 0]]:
				var j: int = i + c[0]
				var t := j / (path.size() - 1.0)
				var a: float = (s + c[1]) * TAU / sides
				var dir := Vector3(cos(a), 0, sin(a))
				quad.append([path[j] + dir * lerpf(r0, r1, pow(t, 0.7)), dir, Vector2(a / TAU * 2.0, path[j].y * 0.4)])
			for k in [0, 1, 2, 0, 2, 3]:
				st.set_color(Color(0, pow(clampf(quad[k][0].y / tall, 0, 1), 1.6), clampf(0.5 + quad[k][0].y, 0.5, 1)))
				st.set_normal(quad[k][1])
				st.set_uv(quad[k][2])
				st.add_vertex(quad[k][0])


static func _card(st: SurfaceTool, p: Vector3, centre: Vector3, rng: RandomNumberGenerator, size: float, tall: float) -> void:
	var out := (p - centre).normalized()
	var x := Vector3(rng.randfn(), rng.randfn() * 0.5, rng.randfn()).normalized()
	var y := (out + Vector3(rng.randfn(), rng.randfn(), rng.randfn()) * 0.5).normalized()
	x = (x - y * x.dot(y)).normalized() * size * 0.5
	y *= size * 0.5
	var ao := clampf((p - centre).length() / (tall * 0.3), 0.25, 1.0) * clampf(0.75 + out.y * 0.35, 0.45, 1.0)
	var sway := pow(clampf(p.y / tall, 0, 1), 1.6)
	# Normals point away from the crown so it lights as one volume, not as cards.
	_quad(st, [p - x - y, p + x - y, p + x + y, p - x + y], 1.0, 0.0, (out + Vector3.UP * 0.35).normalized(),
			[Color(0.4, sway, ao * 0.8), Color(1, sway, ao)])


static func _quad(st: SurfaceTool, c: Array, v0: float, v1: float, n: Vector3, colors: Array) -> void:
	var uv := [Vector2(0, v0), Vector2(1, v0), Vector2(1, v1), Vector2(0, v1)]
	for k in [0, 1, 2, 0, 2, 3]:
		st.set_color(colors[0] if k < 2 else colors[1])
		st.set_normal(n)
		st.set_uv(uv[k])
		st.add_vertex(c[k])
