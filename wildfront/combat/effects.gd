class_name Effects
extends Node3D
## Everything that glows, bursts or flies apart. Common effects come from pools.

signal pressed(at: Vector3, yaw: float, size: Vector2) # a mark left in snow
signal shook(at: Vector3, strength: float)

static var _dot: GradientTexture2D

var snow := false # what gets kicked up: snow or earth
var _trail_material: StandardMaterial3D
var _dust: Array[GPUParticles3D] = []
var _snow: Array[GPUParticles3D] = []
var _sparks: Array[GPUParticles3D] = []
var _fire: Array[GPUParticles3D] = []
var _smoke: Array[GPUParticles3D] = []
var _ice: Array[GPUParticles3D] = []
var _arcs: Array[GPUParticles3D] = []
var _breath: GPUParticles3D
var _breathing := 0.0
var _lights: Array[OmniLight3D] = []
var _rings: Array[Dictionary] = []
var _flying: Array[Dictionary] = []
var _brief: Array[Dictionary] = [] # nodes that fade and vanish: {node, left, life, grow}
var _eyes := {} # rig -> [flares]
var _turn := 0


func _ready() -> void:
	for i in 5:
		_dust.append(_burst(16, 0.7, Color(0.40, 0.35, 0.28, 0.50), 0.30, 3.0, 55.0, -4.0, 2.6))
		_snow.append(_burst(26, 1.0, Color(0.93, 0.96, 1.0, 0.75), 0.30, 4.2, 62.0, -6.0, 2.4))
	for i in 6:
		_sparks.append(_streaks(26, 0.5, Color(1.0, 0.62, 0.25), 9.0))
	for i in 3:
		_fire.append(_burst(40, 0.6, Color(1.0, 0.46, 0.12, 0.9), 1.3, 8.0, 180.0, 1.0, 1.9, true))
		_smoke.append(_burst(24, 2.4, Color(0.16, 0.15, 0.15, 0.55), 1.7, 3.8, 180.0, 0.9, 3.0))
		_ice.append(_burst(44, 1.1, Color(0.55, 0.85, 1.0, 0.7), 0.7, 7.5, 180.0, -2.0, 2.0, true))
		_arcs.append(_streaks(40, 0.45, Color(0.62, 0.36, 1.0), 14.0))
	_breath = _burst(60, 0.75, Color(0.55, 0.85, 1.0, 0.65), 0.55, 24.0, 7.0, 0.0, 3.6, true)
	_breath.one_shot = false
	_breath.explosiveness = 0.0
	(_breath.process_material as ParticleProcessMaterial).initial_velocity_min = 18.0
	for i in 4:
		var l := OmniLight3D.new()
		l.omni_range = 12.0
		l.light_energy = 0.0
		add_child(l)
		_lights.append(l)


static func _soft() -> GradientTexture2D:
	if _dot == null:
		_dot = GradientTexture2D.new()
		_dot.fill = GradientTexture2D.FILL_RADIAL
		_dot.fill_from = Vector2(0.5, 0.5)
		_dot.fill_to = Vector2(1.0, 0.5)
		_dot.width = 64
		_dot.height = 64
		var g := Gradient.new()
		# Fades out well inside the quad, so no square edge shows.
		g.offsets = PackedFloat32Array([0.0, 0.25, 0.55, 0.86])
		g.colors = PackedColorArray([Color.WHITE, Color(1, 1, 1, 0.62), Color(1, 1, 1, 0.16), Color(1, 1, 1, 0)])
		_dot.gradient = g
	return _dot


static func _glow(c: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	m.albedo_color = c
	return m


func _burst(count: int, life: float, tint: Color, size: float, speed: float, spread: float, gravity: float, grow: float, add := false) -> GPUParticles3D:
	var pm := ParticleProcessMaterial.new()
	pm.direction = Vector3.UP
	pm.spread = spread
	pm.initial_velocity_min = speed * 0.3
	pm.initial_velocity_max = speed
	pm.damping_min = speed * 0.8
	pm.damping_max = speed * 1.4
	pm.gravity = Vector3(0, gravity, 0)
	pm.angle_max = 360.0
	pm.scale_min = 0.6
	pm.scale_max = 1.2
	var curve := Curve.new()
	curve.max_value = 4.0
	curve.add_point(Vector2(0, 0.6))
	curve.add_point(Vector2(1, grow))
	var ct := CurveTexture.new()
	ct.curve = curve
	pm.scale_curve = ct
	var g := Gradient.new()
	g.colors = PackedColorArray([tint, Color(tint, 0.0)])
	var gt := GradientTexture1D.new()
	gt.gradient = g
	pm.color_ramp = gt
	var p := GPUParticles3D.new()
	p.process_material = pm
	p.amount = count
	p.lifetime = life
	p.one_shot = true
	p.explosiveness = 0.95
	p.emitting = false
	p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	p.visibility_aabb = AABB(Vector3.ONE * -9, Vector3.ONE * 18)
	var quad := QuadMesh.new()
	quad.size = Vector2.ONE * size
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED if add else BaseMaterial3D.SHADING_MODE_PER_VERTEX
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD if add else BaseMaterial3D.BLEND_MODE_MIX
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.vertex_color_use_as_albedo = true
	m.albedo_texture = _soft()
	quad.material = m
	p.draw_pass_1 = quad
	add_child(p)
	return p


func _streaks(count: int, life: float, tint: Color, speed: float) -> GPUParticles3D:
	var p := _burst(count, life, tint, 0.1, speed, 75.0, -11.0, 0.6, true)
	var quad := QuadMesh.new()
	quad.size = Vector2(0.028, 0.34)
	var m := _glow(Color.WHITE)
	m.vertex_color_use_as_albedo = true
	m.albedo_texture = _soft()
	m.billboard_mode = BaseMaterial3D.BILLBOARD_DISABLED
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	quad.material = m
	p.draw_pass_1 = quad
	p.transform_align = GPUParticles3D.TRANSFORM_ALIGN_Z_BILLBOARD_Y_TO_VELOCITY
	return p


func _next(pool: Array) -> Node3D:
	_turn += 1
	return pool[_turn % pool.size()]


func _fire_at(p: GPUParticles3D, at: Vector3, normal := Vector3.UP, size := 1.0) -> void:
	p.global_position = at
	p.scale = Vector3.ONE * size
	(p.process_material as ParticleProcessMaterial).direction = normal
	p.restart()


func _flash_at(at: Vector3, tint: Color, energy: float) -> void:
	var l: OmniLight3D = _next(_lights)
	l.global_position = at
	l.light_color = tint
	l.light_energy = energy


func _process(delta: float) -> void:
	for l in _lights:
		l.light_energy = lerpf(l.light_energy, 0.0, 1.0 - exp(-9.0 * delta))
	for r in _rings.duplicate():
		r.t += delta / r.time
		var wide := maxf(r.reach * r.t, 0.05)
		r.node.scale = Vector3(wide, 1.0 + 1.2 * sin(minf(r.t, 1.0) * PI), wide) # stays low however far it runs
		r.node.material_override.set_shader_parameter("fade", 1.0 - r.t)
		if r.t >= 1.0:
			r.node.queue_free()
			_rings.erase(r)
	for f in _flying.duplicate():
		_tumble(f, delta)
	for b in _brief.duplicate():
		b.left -= delta
		if not is_instance_valid(b.node):
			_brief.erase(b)
			continue
		if b.has("grow"):
			b.node.scale += Vector3.ONE * b.grow * delta
			b.node.transparency = 1.0 - clampf(b.left / b.life, 0.0, 1.0)
		if b.left <= 0.0:
			b.node.queue_free()
			_brief.erase(b)
	_breathing -= delta
	_breath.emitting = _breathing > 0.0
	var camera := get_viewport().get_camera_3d()
	for rig in _eyes.keys():
		if not is_instance_valid(rig):
			_eyes.erase(rig)
		elif camera:
			var e: Dictionary = _eyes[rig]
			e.level = lerpf(e.level, e.want, 1.0 - exp(-9.0 * delta))
			var head: Node3D = rig.parts.head
			var facing := (-head.global_basis.z).dot((camera.global_position - head.global_position).normalized())
			var shown: float = clampf(facing * 1.6 + 0.35, 0.0, 1.0) * (1.0 - rig.fallen)
			for f: MeshInstance3D in e.flares:
				var d := f.global_position.distance_to(camera.global_position)
				f.visible = shown > 0.02
				f.scale = Vector3.ONE * (0.6 + d * 0.030) * (0.65 + 0.35 * e.level)
				var m: StandardMaterial3D = f.material_override
				m.albedo_color = Color(e.color.r, e.color.g, e.color.b, 1.0) * shown * (0.55 + 0.45 * e.level) * f.get_meta("gain")


# ---- machine eyes ---------------------------------------------------------

func eyes(rig: MachineRig, big: bool) -> void:
	var flares := []
	var head: Node3D = rig.parts.head
	for e in 2:
		for kind in 2: # a soft halo, and the long horizontal streak a lens gives
			var f := MeshInstance3D.new()
			var quad := QuadMesh.new()
			quad.size = (Vector2(0.75, 0.75) if kind == 0 else Vector2(9.0, 0.16)) * (1.0 if big else 0.55)
			f.mesh = quad
			var m := _glow(Color.WHITE)
			m.albedo_texture = _soft()
			m.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
			m.billboard_keep_scale = true
			f.material_override = m
			f.set_meta("gain", 1.0 if kind == 0 else 0.85)
			f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			head.add_child(f)
			f.position = (MachineRig.vec(rig.data.eyes[e]) - (rig.joints.head as Vector3)) * 1.04 + Vector3(0, 0, -0.10)
			flares.append(f)
	_eyes[rig] = {"flares": flares, "color": Machine.CALM, "level": 1.0, "want": 1.0}


func mood(rig: MachineRig, c: Color, level := 1.0) -> void:
	if _eyes.has(rig):
		_eyes[rig].color = c
		_eyes[rig].want = level


# ---- arrows and bombs -----------------------------------------------------

func arrow(kind: String) -> Node3D:
	var node := Node3D.new()
	var m := MeshInstance3D.new()
	m.mesh = Scans.mesh("gear/arrow", "arrow")
	m.material_override = MachineRig.hull("gear")
	m.position.z = 0.75
	m.scale = Vector3.ONE * 1.15
	node.add_child(m)
	var trail := MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size = Vector2(0.05, 3.4)
	trail.mesh = quad
	trail.rotation.x = -PI / 2
	trail.position.z = 2.2
	var tm := _glow(Color(Arrows.LIST[kind].color, 0.85))
	tm.albedo_texture = _soft()
	tm.cull_mode = BaseMaterial3D.CULL_DISABLED
	trail.material_override = tm
	node.add_child(trail)
	var across := trail.duplicate()
	across.rotation = Vector3(-PI / 2, 0, PI / 2)
	node.add_child(across)
	var tip := MeshInstance3D.new()
	var dot := QuadMesh.new()
	dot.size = Vector2.ONE * (0.24 if kind == "hunter" else 0.5)
	tip.mesh = dot
	var dm := _glow(Arrows.LIST[kind].color)
	dm.albedo_texture = _soft()
	dm.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	tip.material_override = dm
	node.add_child(tip)
	add_child(node)
	return node


## A spent arrow stays where it struck for a while.
func stick(node: Node3D, holder: Node3D) -> void:
	for i in range(1, node.get_child_count()):
		node.get_child(i).visible = false
	if holder != null and is_instance_valid(holder):
		node.reparent(holder)
	_brief.append({"node": node, "left": 7.0, "life": 7.0})


func bomb() -> Node3D:
	var m := MeshInstance3D.new()
	var ball := SphereMesh.new()
	ball.radius = 0.09
	ball.height = 0.18
	ball.radial_segments = 16
	ball.rings = 8
	m.mesh = ball
	var glow := StandardMaterial3D.new()
	glow.albedo_color = Color(0.10, 0.09, 0.08)
	glow.metallic = 0.7
	glow.roughness = 0.4
	glow.emission_enabled = true
	glow.emission = Color(1.0, 0.35, 0.06)
	glow.emission_energy_multiplier = 1.6
	m.material_override = glow
	return m


func bolt(tint: Color) -> Node3D:
	var m := MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size = Vector2(1.1, 1.1)
	m.mesh = quad
	var mat := _glow(tint)
	mat.albedo_texture = _soft()
	mat.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	m.material_override = mat
	var core := m.duplicate()
	core.scale = Vector3.ONE * 0.42
	core.material_override = mat.duplicate()
	core.material_override.albedo_color = Color.WHITE
	m.add_child(core)
	add_child(m)
	return m


# ---- one-shot effects -----------------------------------------------------

func hit(at: Vector3, normal: Vector3, tint: Color, element: String, strong: bool) -> void:
	_fire_at(_next(_sparks), at, normal, 1.5 if strong else 0.9)
	_flash_at(at + normal * 0.4, tint, 5.0 if strong else 2.2)
	pop(at, tint, 1.7 if strong else 0.8)
	if element == "frost":
		_fire_at(_next(_ice), at, normal, 0.5)
	elif element == "burn":
		_fire_at(_next(_fire), at, normal, 0.35)
	elif element == "shock":
		_fire_at(_next(_arcs), at, normal, 0.7)


func pop(at: Vector3, tint: Color, size := 1.0) -> void:
	var m: MeshInstance3D = bolt(tint)
	m.global_position = at
	m.scale = Vector3.ONE * size * 0.6
	_brief.append({"node": m, "left": 0.16, "life": 0.16, "grow": size * 9.0})


func impact(at: Vector3, normal: Vector3) -> void:
	_fire_at(_next(_snow if snow else _dust), at + normal * 0.04, normal, 0.6)


func kick(at: Vector3, size: float) -> void:
	_fire_at(_next(_snow if snow else _dust), at + Vector3.UP * 0.1, Vector3.UP, size)


func blast(at: Vector3, size := 1.0) -> void:
	_fire_at(_next(_fire), at, Vector3.UP, size)
	_fire_at(_next(_smoke), at, Vector3.UP, size)
	_fire_at(_next(_sparks), at, Vector3.UP, size * 2.0)
	_flash_at(at, Color(1.0, 0.62, 0.30), 16.0 * size)
	pop(at, Color(1.0, 0.72, 0.42), 4.5 * size)
	shook.emit(at, 0.8 * size)


func burst(at: Vector3, element: String, size: float) -> void:
	var tint: Color = {"frost": Color(0.45, 0.85, 1.0), "burn": Color(1.0, 0.45, 0.12), "shock": Color(0.62, 0.34, 1.0)}[element]
	_fire_at(_next({"frost": _ice, "burn": _fire, "shock": _arcs}[element]), at, Vector3.UP, 1.5 * size)
	_flash_at(at, tint, 14.0)
	pop(at, tint, 5.0 * size)
	ring(at - Vector3.UP * 0.8 * size, tint, 5.0 * size, 0.45)


func pulse(at: Vector3, tint: Color) -> void:
	pop(at, tint, 3.2)
	_flash_at(at, tint, 10.0)
	shook.emit(at, 0.35)


## A shock front hugging the ground.
func ring(at: Vector3, tint: Color, reach: float, time := 0.5) -> void:
	var m := MeshInstance3D.new()
	var disc := CylinderMesh.new()
	disc.top_radius = 1.0
	disc.bottom_radius = 1.0
	disc.height = 0.70
	disc.radial_segments = 48
	disc.cap_top = false
	disc.cap_bottom = false
	m.mesh = disc
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://world/shaders/ring.gdshader")
	mat.set_shader_parameter("tint", tint)
	m.material_override = mat
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(m)
	m.global_position = at + Vector3.UP * 0.30
	_rings.append({"node": m, "t": 0.0, "time": time, "reach": reach})


func breath(at: Vector3, dir: Vector3, _delta: float) -> void:
	_breathing = 0.12
	_breath.global_position = at
	(_breath.process_material as ParticleProcessMaterial).direction = dir
	_flash_at(at + dir * 2.0, Color(0.45, 0.8, 1.0), 3.0)


## Fire, frost smoke or arcs clinging to a machine while it suffers.
func aura(m: Machine, element: String, time: float) -> void:
	var p: GPUParticles3D
	var s: float = m.rig.data.scale
	match element:
		"burn":
			p = _burst(46, 0.8, Color(1.0, 0.42, 0.10, 0.75), 0.75 * s, 2.2, 30.0, 3.0, 0.5, true)
		"frost":
			p = _burst(30, 1.5, Color(0.62, 0.88, 1.0, 0.30), 0.9 * s, 0.8, 90.0, -0.6, 2.2, true)
		_:
			p = _streaks(34, 0.22, Color(0.62, 0.36, 1.0), 5.0)
	var pm: ParticleProcessMaterial = p.process_material
	pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	pm.emission_box_extents = Vector3(0.9 * m.rig.data.girth, 0.8 * m.rig.data.girth, m.rig.data.length * 0.55)
	p.one_shot = false
	p.explosiveness = 0.0
	p.emitting = true
	p.reparent(m.rig.parts.chest, false)
	_brief.append({"node": p, "left": time, "life": time})


## Torn armour: thrown, bounced, and left lying in the snow.
func debris(node: Node3D, v: Vector3) -> void:
	node.reparent(self)
	_flying.append({"node": node, "v": v, "spin": Vector3(randf_range(-6, 6), randf_range(-6, 6), randf_range(-6, 6)), "left": 16.0, "rest": false})


func _tumble(f: Dictionary, delta: float) -> void:
	f.left -= delta
	if not is_instance_valid(f.node) or f.left <= 0.0:
		if is_instance_valid(f.node):
			f.node.queue_free()
		_flying.erase(f)
		return
	if f.rest:
		return
	f.v.y -= 13.0 * delta
	var from: Vector3 = f.node.global_position
	var to: Vector3 = from + f.v * delta
	var wall := get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(from, to + Vector3.DOWN * 0.2, 1))
	if wall.is_empty():
		f.node.global_position = to
		f.node.global_basis = Basis.from_euler(f.spin * delta) * f.node.global_basis
	else:
		impact(wall.position, wall.normal)
		f.v = f.v.bounce(wall.normal) * 0.32
		f.spin *= 0.4
		f.node.global_position = wall.position + wall.normal * 0.2
		f.rest = f.v.length() < 1.4


## One frame of the glowing sheet a blade leaves: strips from pairs of points.
func sheet(points: Array) -> void:
	if points.size() < 2:
		return
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in points.size() - 1:
		var a: Array = points[i]
		var b: Array = points[i + 1]
		var u0 := float(i) / (points.size() - 1)
		var u1 := float(i + 1) / (points.size() - 1)
		for q in [[a[0], u0, 0.25], [a[1], u0, 1.0], [b[1], u1, 1.0], [a[0], u0, 0.25], [b[1], u1, 1.0], [b[0], u1, 0.25]]:
			st.set_color(Color(0.55, 0.85, 1.0, q[1] * q[1] * q[2] * 0.75))
			st.add_vertex(q[0])
	if _trail_material == null:
		_trail_material = _glow(Color.WHITE)
		_trail_material.vertex_color_use_as_albedo = true
		_trail_material.cull_mode = BaseMaterial3D.CULL_DISABLED
	var m := MeshInstance3D.new()
	m.mesh = st.commit()
	m.material_override = _trail_material
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(m)
	_brief.append({"node": m, "left": 0.03, "life": 0.03})


## A supply cache: a field crate with a thin light above it.
func cache() -> Node3D:
	var node := Node3D.new()
	var crate := MeshInstance3D.new()
	crate.mesh = Scans.mesh("props/crate")
	crate.material_override = Scans.scan("props/crate")
	node.add_child(crate)
	var beam := MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size = Vector2(0.35, 5.0)
	beam.mesh = quad
	var m := _glow(Color(1.0, 0.66, 0.28, 0.35))
	m.albedo_texture = _soft()
	m.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y
	beam.material_override = m
	beam.position.y = 2.2
	beam.visibility_range_end = 60.0 # found by exploring, not from across the map
	beam.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.add_child(beam)
	add_child(node)
	return node


func shake(at: Vector3, strength: float) -> void:
	shook.emit(at, strength)


## The wing's first beat.
func wingburst(at: Vector3) -> void:
	kick(at, 1.4)
	ring(at, Color(0.35, 0.72, 1.0), 3.2, 0.35)
	_flash_at(at + Vector3.UP, Color(0.4, 0.75, 1.0), 6.0)
