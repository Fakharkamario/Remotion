class_name HunterGear
extends Node3D
## Bow, arrow, spear and wing, posed in the skeleton's space (forward is +Z,
## left is +X). Gear is placed first and the hands reach for it.

const STRING_Z := 0.155 # where the string rests behind the grip
const DRAW_LENGTH := 0.46

var _bow := Node3D.new()
var _top: Node3D
var _low: Node3D
var _string: Array[MeshInstance3D] = []
var _nocked: MeshInstance3D
var _tip_glow: MeshInstance3D
var _spear := Node3D.new()
var _wing := MeshInstance3D.new()
var _board := MeshInstance3D.new()
var _nock := Vector3.ZERO # skeleton space
var _grip := Vector3.ZERO
var _spear_hands := [Vector3.ZERO, Vector3.ZERO]
var _sheet: Array = []
var _kind := ""


func build(rig: SurvivorRig) -> void:
	var metal := MachineRig.hull("gear")
	for part in ["riser", "limb_top", "limb_low"]:
		var m := MeshInstance3D.new()
		m.mesh = Scans.mesh("gear/bow", part)
		m.material_override = metal
		_bow.add_child(m)
		if part != "riser":
			m.position = Vector3(0, 0.24 if part == "limb_top" else -0.24, -0.055)
			if part == "limb_top":
				_top = m
			else:
				_low = m
	for i in 2:
		var s := MeshInstance3D.new()
		var c := CylinderMesh.new()
		c.top_radius = 0.0022
		c.bottom_radius = 0.0022
		c.height = 1.0
		c.radial_segments = 4
		c.rings = 0
		s.mesh = c
		var m := StandardMaterial3D.new()
		m.albedo_color = Color(0.75, 0.72, 0.62)
		s.material_override = m
		_bow.add_child(s)
		_string.append(s)
	_nocked = MeshInstance3D.new()
	_nocked.mesh = Scans.mesh("gear/arrow", "arrow")
	_nocked.material_override = metal
	_bow.add_child(_nocked)
	_tip_glow = MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size = Vector2(0.16, 0.16)
	_tip_glow.mesh = quad
	var gm := Effects._glow(Color.WHITE)
	gm.albedo_texture = Effects._soft()
	gm.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	_tip_glow.material_override = gm
	_nocked.add_child(_tip_glow)
	_tip_glow.position = Vector3(0, 0, -0.76)
	add_child(_bow)
	var blade := MeshInstance3D.new()
	blade.mesh = Scans.mesh("gear/spear", "spear")
	blade.material_override = metal
	_spear.add_child(blade)
	add_child(_spear)
	var dome := SphereMesh.new() # a shallow cap of light above the hunter
	dome.radius = 1.75
	dome.height = 1.30
	dome.is_hemisphere = true
	dome.radial_segments = 40
	dome.rings = 14
	_wing.mesh = dome
	var wm := ShaderMaterial.new()
	wm.shader = preload("res://world/shaders/wing.gdshader")
	_wing.material_override = wm
	_wing.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_wing)
	var deck := CapsuleMesh.new() # the board is made of the same light as the wing
	deck.radius = 0.20
	deck.height = 1.50
	deck.radial_segments = 20
	deck.rings = 4
	_board.mesh = deck
	_board.material_override = wm.duplicate()
	(_board.material_override as ShaderMaterial).set_shader_parameter("open", 1.0)
	_board.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_board)
	rig.player.arms.swung.connect(func(_n: int) -> void: _sheet.clear())


func pose(rig: SurvivorRig, chest: Basis, pitch: float, run: float, drop: float, swing := 0.0, sprint := 0.0) -> void:
	var arms := rig.player.arms
	var mid: Vector3 = rig._now.chest.origin
	var left: Vector3 = mid + chest * (rig._rest["upperarm.L"].origin - rig._rest.chest.origin)
	var right: Vector3 = mid + chest * (rig._rest["upperarm.R"].origin - rig._rest.chest.origin)
	var aim := Basis.from_euler(Vector3(-pitch, rig._twist(), 0))
	# --- bow -------------------------------------------------------------
	var up_at := left + aim * Vector3(-0.16, 0.05, 0.53 - 0.03 * rig._recoil)
	var up_turn := (aim * Basis(Vector3.BACK, -0.22)).get_rotation_quaternion()
	var low_at := left + chest * Vector3(0.12, -0.46 + 0.06 * run + 0.05 * absf(swing) * run + rig._dip * 0.3, 0.12 + 0.10 * run - swing * lerpf(0.10, 0.24, run) - 0.05 * swing * sprint)
	var low_turn := (chest * Basis.from_euler(Vector3(1.15 + 0.30 * swing * run, 0.15, 0.25))).get_rotation_quaternion()
	var at := low_at.lerp(up_at, rig._aim)
	var turn := low_turn.slerp(up_turn, rig._aim)
	var sheathed := maxf(maxf(rig._melee, rig._emote), clampf(rig._glide - rig._aim, 0.0, 1.0))
	if sheathed > 0.5: # slung across the back while both hands are busy
		at = mid + chest * Vector3(0.04, 0.02, -0.27)
		turn = (chest * Basis.from_euler(Vector3(0, PI / 2, 0.75))).get_rotation_quaternion()
	_grip = at
	_bow.transform = Transform3D(Basis(turn) * Basis(Vector3.UP, PI), at)
	var pull := smoothstep(0.0, 1.0, rig._draw)
	var bend := 0.30 * pull
	_top.rotation.x = bend
	_low.rotation.x = -bend
	var back := STRING_Z + DRAW_LENGTH * pull
	var nock := Vector3(0, 0, back)
	for i in 2:
		var limb: Node3D = _top if i == 0 else _low
		var tip := limb.transform * Vector3(0, 0.47 if i == 0 else -0.47, 0.085)
		var span := nock - tip
		_string[i].transform = Transform3D(Basis(Quaternion(Vector3.UP, span.normalized())).scaled_local(Vector3(1, span.length(), 1)), (tip + nock) * 0.5)
	var ready := rig._aim > 0.35 and arms.count() > 0 and (arms.drawing or arms._wait <= 0.0) and sheathed < 0.5
	_nocked.visible = ready
	_nocked.position = Vector3(0.012, 0.028, back)
	_nock = _bow.transform * nock
	if ready:
		var c: Color = Arrows.LIST[arms.kind].color
		(_tip_glow.material_override as StandardMaterial3D).albedo_color = c * (0.10 + 1.1 * pull + 0.5 * float(rig._draw >= 1.0) * (0.7 + 0.3 * sin(rig._time * 18.0)))
	# --- spear -----------------------------------------------------------
	if rig._melee < 0.5:
		_spear.transform = Transform3D(chest * Basis.from_euler(Vector3(1.32, 0.0, 0.0)) * Basis(Vector3.UP, 0.62) * Basis(Vector3.UP, PI), mid + chest * Vector3(-0.02, -0.02, -0.31))
		_spear.transform.basis = chest * Basis(Vector3(0.82, 0, 0.57).normalized().cross(Vector3.UP).normalized(), 0.0) * Basis(Vector3.BACK, 0.72) * Basis(Vector3.RIGHT, PI / 2)
		_spear.scale = Vector3.ONE * 0.64 # it telescopes when stowed
		_sheet.clear()
	else:
		var t := arms.progress()
		var sweep := smoothstep(0.18, 0.62, t)
		var yaw := 0.0
		var dip := 0.12
		var reach := 0.42 + 0.16 * sin(t * PI)
		var facing := Basis(Vector3.UP, rig._twist())
		if rig.player.state == Player.State.PLUNGE:
			dip = 1.25
			reach = 0.34
		elif arms.step == 0:
			yaw = lerpf(-1.75, 1.55, sweep)
		elif arms.step == 1:
			yaw = lerpf(1.65, -1.55, sweep)
			dip = lerpf(-0.25, 0.30, sweep)
		else:
			dip = lerpf(-2.2, 0.75, smoothstep(0.26, 0.55, t))
			yaw = -0.12
		var frame := facing * Basis.from_euler(Vector3(dip, yaw, 0))
		var centre := mid + facing * Vector3(-0.02, -0.12, 0.14) + frame * Vector3(0, 0, reach * 0.55)
		_spear.transform = Transform3D(frame * Basis(Vector3.UP, PI), centre + frame * Vector3(0, 0, 0.20))
		_spear_hands = [centre + frame * Vector3(0, 0, 0.16), centre + frame * Vector3(0, 0, -0.24)]
		if sweep > 0.02 and sweep < 0.99 or rig.player.state == Player.State.PLUNGE:
			_sheet.append([_spear.global_transform * Vector3(0, 0, -0.55), _spear.global_transform * Vector3(0, 0, -1.24)])
			if _sheet.size() > 9:
				_sheet.pop_front()
			if rig.player.arms.combat:
				rig.player.arms.combat.effects.sheet(_sheet)
		else:
			_sheet.clear()
	# --- wing ------------------------------------------------------------
	_wing.visible = rig._glide > 0.03
	if _wing.visible:
		var open := smoothstep(0.0, 0.8, rig._glide)
		_wing.transform = Transform3D(Basis(Vector3.BACK, rig.player.bank * 0.9) * Basis(Vector3.RIGHT, 0.22) * Basis.from_scale(Vector3(open, 0.62 * open, open * 0.82)), mid + Vector3(0, 0.62, 0.12))
		(_wing.material_override as ShaderMaterial).set_shader_parameter("open", open)
	_board.visible = rig._ride > 0.03
	if _board.visible:
		_board.transform = Transform3D(Basis(Vector3.BACK, -rig._lean.x * 1.3) * Basis(Vector3.RIGHT, PI / 2 - 0.05) * Basis.from_scale(Vector3(1.15, rig._ride, 0.22)), Vector3(rig._lean.x * 0.2, -0.035, 0))
	if drop > 0.0:
		_nocked.visible = false


## xyz = where the wrist goes, w = how firmly.
func hand(rig: SurvivorRig, i: int, chest: Basis, shoulder: Vector3) -> Vector4:
	var arms := rig.player.arms
	var t := arms.progress()
	var at := Vector3.ZERO
	var firm := 0.0
	if rig._melee > 0.02:
		at = _spear_hands[i]
		firm = smoothstep(0.0, 0.6, rig._melee)
	elif arms.action == "throw" and i == 1:
		at = shoulder + chest * Vector3(-0.12, 0.42, -0.22).lerp(Vector3(0.02, 0.10, 0.56), smoothstep(0.15, 0.55, t))
		firm = sin(minf(t * 1.6, 0.5) * PI) * (1.0 - smoothstep(0.75, 1.0, t))
	elif arms.action == "heal" and i == 1:
		at = shoulder + chest * Vector3(0.17, 0.10 + 0.02 * sin(rig._time * 9.0), 0.24)
		firm = smoothstep(0.0, 0.15, t) * (1.0 - smoothstep(0.85, 1.0, t))
	elif i == 0 and rig._glide < 0.5 and rig._emote < 0.5 or i == 0 and rig._aim > 0.4:
		at = _grip + _bow.transform.basis * Vector3(0, -0.02, 0.055)
		firm = maxf(0.75, rig._aim)
	elif i == 1 and rig._aim > 0.02:
		if arms.drawing or arms._wait <= 0.0:
			at = _nock + _bow.transform.basis * Vector3(0.0, -0.01, 0.075)
		else: # reaching over the shoulder for the next arrow
			var k := clampf(1.0 - arms._wait / Arms.NOCK_TIME, 0.0, 1.0)
			at = (shoulder + chest * Vector3(0.05, 0.30, -0.18)).lerp(_nock, smoothstep(0.45, 1.0, k))
		firm = rig._aim
	return Vector4(at.x, at.y, at.z, firm)


func elbow(i: int, out: float, aim: float, chest: Basis) -> Vector3:
	if i == 1:
		return (chest * Vector3(-0.5, 0.25, -1.0)).lerp(Vector3(out * 0.4, -1.0, -0.4), 1.0 - aim).normalized()
	return Vector3(0.55, -0.9, -0.25).normalized()
