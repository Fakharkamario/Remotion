class_name Hud
extends Control
## Everything drawn over the hunt. Minimal: it appears when it matters.

const SOFT := Color(0.93, 0.92, 0.87, 0.82)
const ICE := Color(0.45, 0.85, 1.0)
const FIRE := Color(1.0, 0.45, 0.12)
const VOLT := Color(0.66, 0.42, 1.0)

var player: Player
var hunts: Hunts
var camera: Camera3D
var focus := 1.0
var focusing := false
var wheel := false
var wheel_at := Vector2.ZERO # pointer offset from the wheel's centre
var map_texture: Texture2D
var friends := {} # seat -> Player
var session: Session
var revealed := {} # seat -> until when a scan shows them
var names := {} # Player -> name

var _time := 0.0
var _marks: Array[Dictionary] = [] # {at, text, color, left, size}
var _hit := 0.0
var _hit_color := Color.WHITE
var _notes: Array[Dictionary] = [] # {text, big, left}
var _pain := 0.0
var _pain_from := Vector3.INF
var _boss_seen := 0.0
var _boss_lag := 1.0
var _wheel_open := 0.0
var _health_lag := 1.0
var _tip := ""
var _tip_left := 0.0
var big_map := false
var _taken: Array[Vector2] = [] # where marks already stand this frame
var scan := 0.0 # solo: seconds the machines' plates stay marked
var fell_to := "" # who felled us, while down
var _feed: Array[Dictionary] = [] # {text, color, left}
var _down := 0.0
var _cut := 0.0 # the zone's bite, for the red edge


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func follow(p: Player, h: Hunts, cam: Camera3D) -> void:
	player = p
	hunts = h
	camera = cam
	p.arms.struck.connect(_on_struck)
	p.vitals.hurt.connect(func(amount: float, _part: String, from: Vector3, _by: Object) -> void:
		_pain = clampf(_pain + amount / 40.0, 0.35, 1.0)
		_pain_from = from)


func note(text: String, big := false) -> void:
	_notes.append({"text": text, "big": big, "left": 3.2 if big else 2.4})
	if _notes.size() > 4:
		_notes.pop_front()


## One line in the list of who felled whom.
func feed(text: String, color: Color) -> void:
	_feed.append({"text": text, "color": color, "left": 6.0})
	if _feed.size() > 5:
		_feed.pop_front()


func tip(text: String, time := 2.0) -> void:
	_tip = text
	_tip_left = time


func _on_struck(at: Vector3, amount: float, critical: bool, killed: bool) -> void:
	_hit = 1.0
	_hit_color = Color(1.0, 0.25, 0.15) if killed else (UiTheme.ACCENT if critical else Color.WHITE)
	_marks.append({"at": at + Vector3(randf_range(-0.3, 0.3), 0.2, 0), "text": str(roundi(amount)), "color": _hit_color, "left": 0.9, "size": 34 if critical else 22})
	Sounds.ui("kill" if killed else ("headshot" if critical else "hit"), -6.0)


func _process(delta: float) -> void:
	if not visible or player == null:
		return
	var real := delta / maxf(Engine.time_scale, 0.01)
	_time += real
	_hit = maxf(_hit - real * 5.0, 0.0)
	_pain = maxf(_pain - real * 1.1, 0.0)
	_tip_left -= real
	_wheel_open = lerpf(_wheel_open, float(wheel), 1.0 - exp(-16.0 * real))
	_health_lag = lerpf(_health_lag, player.vitals.health / Vitals.MAX, 1.0 - exp(-3.0 * real))
	scan = maxf(scan - real, 0.0)
	_down = 0.0 if player.vitals.alive else _down + real
	if player.vitals.alive:
		fell_to = ""
	for list in [_marks, _notes, _feed]:
		for m in list.duplicate():
			m.left -= real
			if m.left <= 0.0:
				list.erase(m)
	var boss := hunts.boss() if hunts else null
	_boss_seen = move_toward(_boss_seen, float(boss != null), real * 2.0)
	if boss:
		_boss_lag = lerpf(_boss_lag, boss.health_share(), 1.0 - exp(-2.5 * real))
		if boss.stunned() and _tip_left <= 0.0:
			tip("Stunned: strike with the spear!", 0.3)
	queue_redraw()


func _text(at: Vector2, text: String, size := 22, color := UiTheme.TEXT, align := HORIZONTAL_ALIGNMENT_CENTER) -> void:
	var font := get_theme_default_font()
	var w := font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x
	var x: float = at.x - (w * 0.5 if align == HORIZONTAL_ALIGNMENT_CENTER else (w if align == HORIZONTAL_ALIGNMENT_RIGHT else 0.0))
	draw_string_outline(font, Vector2(x, at.y), text, HORIZONTAL_ALIGNMENT_LEFT, -1, size, 7, Color(0, 0.01, 0.02, color.a * 0.62))
	draw_string(font, Vector2(x, at.y), text, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color)


func _bar(at: Vector2, wide: float, high: float, share: float, color: Color, lag := -1.0) -> void:
	var skew := Vector2(high * 0.6, 0)
	var quad := func(from: float, to: float) -> PackedVector2Array:
		var a := at + Vector2(wide * from, 0)
		var b := at + Vector2(wide * to, 0)
		return PackedVector2Array([a + skew, b + skew, b + Vector2(0, high), a + Vector2(0, high)])
	draw_colored_polygon(quad.call(0.0, 1.0), Color(0.02, 0.03, 0.04, 0.55))
	if lag > share + 0.004:
		draw_colored_polygon(quad.call(share, lag), Color(1, 1, 1, 0.55))
	if share > 0.004:
		draw_colored_polygon(quad.call(0.0, share), color)


static func diamond(at: Vector2, r: float) -> PackedVector2Array:
	return PackedVector2Array([at + Vector2(0, -r), at + Vector2(r, 0), at + Vector2(0, r), at + Vector2(-r, 0)])


func _icon(kind: String, at: Vector2, r: float, color: Color) -> void:
	match kind: # small line drawings, so they stay sharp at any size
		"frost":
			for i in 3:
				var d := Vector2.from_angle(PI / 3 * i + PI / 2) * r
				draw_line(at - d, at + d, color, 2.5, true)
				for s in [-1, 1]:
					draw_line(at + d * 0.62 * s, at + d * 0.92 * s + d.orthogonal() * 0.28, color, 2.0, true)
		"ember":
			draw_polyline(PackedVector2Array([at + Vector2(0, -r), at + Vector2(r * 0.62, r * 0.05), at + Vector2(r * 0.35, r * 0.85), at + Vector2(-r * 0.35, r * 0.85), at + Vector2(-r * 0.62, r * 0.15), at + Vector2(-r * 0.18, -r * 0.15), at + Vector2(0, -r)]), color, 2.5, true)
		"volt":
			draw_polyline(PackedVector2Array([at + Vector2(r * 0.25, -r), at + Vector2(-r * 0.45, r * 0.12), at + Vector2(r * 0.18, r * 0.05), at + Vector2(-r * 0.25, r)]), color, 3.0, true)
		"breaker":
			for s in [-1, 1]:
				draw_polyline(PackedVector2Array([at + Vector2(r * 0.85 * s, -r * 0.7), at + Vector2(r * 0.22 * s, 0), at + Vector2(r * 0.85 * s, r * 0.7)]), color, 2.5, true)
		_:
			draw_line(at + Vector2(-r * 0.75, r * 0.75), at + Vector2(r * 0.75, -r * 0.75), color, 2.5, true)
			draw_polyline(PackedVector2Array([at + Vector2(r * 0.1, -r * 0.8), at + Vector2(r * 0.8, -r * 0.8), at + Vector2(r * 0.8, -r * 0.1)]), color, 2.5, true)


func _draw() -> void:
	if player == null:
		return
	var mid := size * 0.5
	_draw_edges()
	for m in _marks:
		if camera and not camera.is_position_behind(m.at):
			var k: float = m.left / 0.9
			_text(camera.unproject_position(m.at) + Vector2(0, -46.0 * (1.0 - k)), m.text, int(m.size * (1.0 + 0.35 * maxf(k - 0.8, 0.0) * 5.0)), Color(m.color, minf(k * 2.0, 1.0)))
	_taken.clear()
	_draw_friends()
	if scan > 0.0:
		_draw_scan()
	_draw_reticle(mid)
	_draw_status()
	_draw_boss()
	_draw_compass()
	_draw_map()
	var y := size.y * 0.24
	for n in _notes:
		var a := clampf(minf(n.left, 3.2 - n.left if n.big else 1.0) * 3.0, 0.0, 1.0)
		_text(Vector2(mid.x, y), n.text.to_upper() if n.big else n.text, 46 if n.big else 25, Color(UiTheme.TEXT if n.big else UiTheme.ACCENT, a))
		y += 58 if n.big else 34
	if _tip_left > 0.0:
		_text(Vector2(mid.x, size.y * 0.80), _tip, 25, Color(UiTheme.TEXT, minf(_tip_left * 4.0, 1.0)))
	if not player.vitals.alive:
		_text(mid + Vector2(0, -20), "YOU FELL", 64, Color(0.95, 0.30, 0.20))
		if fell_to != "":
			_text(mid + Vector2(0, 22), "to " + fell_to, 26)
		if _dueling():
			_text(mid + Vector2(0, 58), "Watching until the next round" if session.arena.mode() == "last" else "Back in %d" % maxi(ceili(Session.DUEL_RESPAWN - _down), 1), 22, SOFT)
	_draw_feed()
	_draw_wheel(mid)
	if big_map:
		_draw_big_map()


## The nearest free place along the screen's edge: above and below in turn, never endlessly.
func _free_spot(spot: Vector2, mid: Vector2) -> Vector2:
	var way := 1.0 if spot.y < mid.y else -1.0
	for i in 12:
		var at := spot + Vector2(0, 28.0 * ((i + 1) / 2) * (way if i % 2 else -way))
		if not _taken.any(func(t: Vector2) -> bool: return t.distance_to(at) < 26.0):
			return at
	return spot


## After a scan: every machine near, through walls, with what can be torn off it.
func _draw_scan() -> void:
	var a := minf(scan, 1.0)
	for m in player.arms.combat.machines:
		if not m.vitals.alive or not camera.is_position_in_frustum(m.centre()):
			continue
		var far: float = m.centre().distance_to(camera.global_position)
		if far > 110.0:
			continue
		var top := camera.unproject_position(m.centre() + Vector3.UP * (3.2 if m.spec.boss else 1.4))
		_text(top, "%s   %d m   %d%%" % [String(m.spec.title), far, ceili(m.health_share() * 100.0)], 18, Color(0.78, 0.62, 1.0, a))
		for part: String in m.armor:
			var tank: bool = m.armor[part].kind == "tank"
			var p := camera.unproject_position(m.rig.point(part))
			var r := clampf(130.0 / far, 4.0, 16.0)
			draw_polyline(diamond(p, r) + PackedVector2Array([p + Vector2(0, -r)]), Color(1.0, 0.72, 0.25, a) if tank else Color(0.70, 0.52, 1.0, a), 2.0, true)
		var core := camera.unproject_position(m.rig.point("core"))
		draw_circle(core, clampf(80.0 / far, 3.0, 9.0), Color(1.0, 0.25, 0.15, a))


func _dueling() -> bool:
	return session != null and session.dueling()


## Whether we may know where a friend is. Up close you have to find them yourself,
## so hiding still works; far away a marker keeps everyone from wandering apart.
func _knows(id: int, p: Player, far: float) -> bool:
	if not _dueling() or (p.team and p.team == player.team) or revealed.get(id, 0.0) > _time or not player.vitals.alive:
		return true
	if session.arena.crown.get("holder", 0) == id or int(session.arena.streak.get(id, 0)) >= 3:
		return true
	if p.cloak > 0.0:
		return false
	match session.arena.rules.marks:
		"always":
			return true
		"far":
			return far > 60.0
	return false


## A mark over a place in the world, held at the edge of the screen when the
## place is out of view. Returns where it was drawn.
func _pin(at: Vector3, color: Color, text: String, r := 8.0) -> Vector2:
	var local := camera.global_transform.affine_inverse() * at
	var spot := camera.unproject_position(at) if local.z < -0.1 else Vector2.INF
	var frame := Rect2(size.x * 0.10, size.y * 0.17, size.x * 0.80, size.y * 0.60)
	if spot != Vector2.INF and frame.has_point(spot):
		draw_colored_polygon(diamond(spot, r), Color(color, 0.95))
		draw_polyline(diamond(spot, r) + PackedVector2Array([spot + Vector2(0, -r)]), Color(0, 0, 0, 0.5), 1.5, true)
		var line := spot + Vector2(0, -r - 7)
		for i in 10: # stack, never overlap
			if not _taken.any(func(t: Vector2) -> bool: return absf(t.x - line.x) < 130.0 and absf(t.y - line.y) < 19.0):
				break
			line.y -= 20.0
		_taken.append(line)
		_text(line, text, 18, Color(color, 0.95))
		return spot
	var dir := Vector2(local.x, -local.y - local.z * 0.0).normalized()
	if local.z > 0.0 and absf(local.x) < 0.1:
		dir = Vector2(1, 0.2).normalized()
	var mid := frame.get_center()
	var k := minf(frame.size.x * 0.5 / maxf(absf(dir.x), 0.001), frame.size.y * 0.5 / maxf(absf(dir.y), 0.001))
	spot = mid + dir * k
	spot = _free_spot(spot, mid)
	_taken.append(spot)
	var side := dir.orthogonal()
	draw_colored_polygon(PackedVector2Array([spot + dir * r * 1.7, spot + side * r, spot - side * r]), Color(color, 0.95))
	_text(spot - dir * 22 + Vector2(0, 5), text, 17, Color(color, 0.95), HORIZONTAL_ALIGNMENT_RIGHT if dir.x > 0.7 else (HORIZONTAL_ALIGNMENT_LEFT if dir.x < -0.7 else HORIZONTAL_ALIGNMENT_CENTER))
	return spot


func _draw_friends() -> void:
	var duel := _dueling()
	if duel:
		_draw_scores()
	if camera == null:
		return
	var row := 0
	for id in friends:
		var p: Player = friends[id]
		if not is_instance_valid(p):
			continue
		var tint := Session.bright(id)
		var share := p.vitals.health / Vitals.MAX if p.vitals.alive else 0.0
		var named := String(names.get(p, ""))
		if not duel:
			var at := Vector2(48, 150 + row * 44)
			row += 1
			_text(at, named + ("" if p.vitals.alive else "   down"), 20, tint, HORIZONTAL_ALIGNMENT_LEFT)
			_bar(at + Vector2(0, 8), 130, 7, share, tint)
		if not p.vitals.alive:
			continue
		var over := p.get_global_transform_interpolated().origin + Vector3.UP * 2.35
		var far := over.distance_to(camera.global_position)
		if _knows(id, p, far):
			var label := named + "   %d m" % far
			if duel and session.arena.crown.get("holder", 0) == id:
				label = "CROWN  " + label
			elif duel and int(session.arena.streak.get(id, 0)) >= 3:
				label = "BOUNTY  " + label
			var spot := _pin(over, tint, label)
			if far < 60.0 or not duel:
				_bar(spot + Vector2(-28, 14), 56, 5, share, tint)
			if revealed.get(id, 0.0) > _time and camera.is_position_in_frustum(over):
				var chest := camera.unproject_position(over + Vector3.DOWN * 1.3)
				var r := clampf(420.0 / far, 9.0, 70.0)
				draw_polyline(diamond(chest, r) + PackedVector2Array([chest + Vector2(0, -r)]), Color(0.70, 0.52, 1.0, 0.9), 2.5, true)
		elif camera.is_position_in_frustum(over): # someone we are looking straight at
			var spot := camera.unproject_position(over)
			if p.cloak > 0.0 or p.crouching or far > 55.0 or spot.distance_to(size * 0.5) > size.y * 0.16 or not _plain_sight(over):
				continue
			_text(spot, named + "   %d m" % far, 18, Color(tint, 0.9))
			_bar(spot + Vector2(-28, 6), 56, 5, share, tint)
	if duel:
		var a := session.arena
		if a.crown.has("node") and a.crown.holder == 0:
			_pin(a.crown.at + Vector3.UP * 2.0, Color(1.0, 0.74, 0.25), "Crown   %d m" % a.crown.at.distance_to(camera.global_position))
		if a.drop.has("at"):
			_pin(a.drop.at + Vector3.UP * 3.0, Color(1.0, 0.50, 0.20), "Supply drop   %d m" % a.drop.at.distance_to(camera.global_position))


func _plain_sight(at: Vector3) -> bool:
	return player.arms.combat.world_ray(camera.global_position, at + Vector3.DOWN * 0.7).is_empty()


func _draw_scores() -> void:
	var a := session.arena
	var ids: Array = session.score.keys().filter(func(i: int) -> bool: return session.roster.has(i))
	ids.sort_custom(func(x: int, y: int) -> bool: return a.points(x) > a.points(y))
	if ids.size() > 4: # the leaders and us; thumbs need the rest of that side
		var us := ids.has(session.me)
		var ours := ids.find(session.me)
		ids = ids.slice(0, 4)
		if us and ours > 3:
			ids[3] = session.me
	for i in ids.size():
		var at := Vector2(48, 128 + i * 27)
		_text(at, str(a.points(ids[i])), 21, UiTheme.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		var alive: bool = session.everyone().has(ids[i]) and is_instance_valid(session.everyone()[ids[i]]) and session.everyone()[ids[i]].vitals.alive
		_text(at + Vector2(40, 0), String(session.roster[ids[i]].name) + ("   you" if ids[i] == session.me else ""), 20, Color(Session.bright(ids[i]), 1.0 if alive else 0.4), HORIZONTAL_ALIGNMENT_LEFT)
	if player.cloak > 0.0:
		_text(Vector2(size.x * 0.5, size.y * 0.86), "UNSEEN   %d" % ceili(player.cloak), 22, Color(0.62, 0.85, 1.0))
	elif player.ward > 0.0 and player.vitals.alive:
		_text(Vector2(size.x * 0.5, size.y * 0.86), "PROTECTED", 20, SOFT)
	var state := "Frozen: slow" if player.chill > 0.0 else ("Burning" if player.burning > 0.0 else "")
	if state != "":
		_text(Vector2(size.x * 0.5, size.y * 0.90), state, 20, ICE if player.chill > 0.0 else FIRE)
	_draw_zone_line()


func _draw_zone_line() -> void:
	var z := session.arena.zone()
	if z.r <= 0.0:
		return
	var mid := size.x * 0.5
	var out := session.arena.outside(player.global_position)
	if out > 0.0 and player.vitals.alive:
		var pulse := 0.75 + 0.25 * sin(_time * 7.0)
		_text(Vector2(mid, 104), "OUTSIDE THE ZONE", 32, Color(1.0, 0.32, 0.22, pulse))
		var in_ := Vector2(z.at.x - player.global_position.x, z.at.y - player.global_position.z)
		_pin(player.global_position + Vector3(in_.x, 0, in_.y).normalized() * (out + 4.0) + Vector3.UP * 2.0, Color(1.0, 0.45, 0.30), "Safe   %d m" % ceili(out), 12.0)
	elif z.left > 0.0:
		var to: float = Vector2(player.global_position.x, player.global_position.z).distance_to(z.to) - z.to_r
		_text(Vector2(mid, 98), ("Zone closing   %d s" if z.closing else "Zone closes in   %d s") % ceili(z.left) + ("" if to <= 0.0 else "     next circle  %d m" % ceili(to)), 19, Color(0.55, 0.80, 1.0) if z.closing else SOFT)


func _draw_feed() -> void:
	var at := Vector2(size.x - 116, 236)
	for i in _feed.size():
		var f := _feed[i]
		_text(at + Vector2(0, i * 25), f.text, 18, Color(f.color, minf(f.left, 1.0)), HORIZONTAL_ALIGNMENT_RIGHT)


## The strip along the top: which way we face, and which way things lie.
func _draw_compass() -> void:
	var mid := Vector2(size.x * 0.5, 34)
	var half := minf(size.x * 0.20, 300.0)
	var span := 1.15 # radians each way
	var yaw := player.command.yaw
	draw_line(mid + Vector2(-half, 12), mid + Vector2(half, 12), Color(UiTheme.TEXT, 0.25), 1.5, true)
	for i in 24:
		var rel := wrapf(TAU * i / 24.0 + yaw, -PI, PI)
		if absf(rel) > span:
			continue
		var x := mid.x + rel / span * half
		var fade := 1.0 - pow(absf(rel) / span, 3.0)
		if i % 6 == 0:
			_text(Vector2(x, mid.y + 4), ["N", "E", "S", "W"][i / 6], 23, Color(UiTheme.TEXT, fade))
		else:
			draw_line(Vector2(x, mid.y + 6), Vector2(x, mid.y + 12), Color(UiTheme.TEXT, 0.45 * fade), 1.5, true)
	draw_colored_polygon(PackedVector2Array([mid + Vector2(0, 14), mid + Vector2(5, 22), mid + Vector2(-5, 22)]), Color.WHITE)
	var show := func(at: Vector3, color: Color, r: float) -> void:
		var d := at - player.global_position
		var rel := clampf(wrapf(atan2(d.x, -d.z) + yaw, -PI, PI), -span, span)
		draw_colored_polygon(diamond(Vector2(mid.x + rel / span * half, mid.y + 12), r), color)
	for id in friends:
		var p: Player = friends[id]
		if is_instance_valid(p) and p.vitals.alive and _knows(id, p, p.global_position.distance_to(player.global_position)):
			show.call(p.global_position, Session.bright(id), 6.0)
	if _dueling():
		var z := session.arena.zone()
		if session.arena.outside(player.global_position) > 0.0:
			show.call(Vector3(z.at.x, 0, z.at.y), Color(1.0, 0.45, 0.30), 8.0)
	elif hunts:
		for m in hunts._left:
			if is_instance_valid(m):
				show.call(m.global_position, Color(1.0, 0.45, 0.2), 6.0 if m.spec.boss else 4.0)


func _draw_edges() -> void:
	var glow := func(color: Color, wide: float) -> void:
		var clear := Color(color, 0.0)
		for q in [[Vector2.ZERO, Vector2(size.x, 0), Vector2(size.x, wide), Vector2(0, wide)], [Vector2(0, size.y), size, Vector2(size.x, size.y - wide), Vector2(0, size.y - wide)],
				[Vector2.ZERO, Vector2(0, size.y), Vector2(wide, size.y), Vector2(wide, 0)], [Vector2(size.x, 0), size, Vector2(size.x - wide, size.y), Vector2(size.x - wide, 0)]]:
			draw_polygon(PackedVector2Array(q), PackedColorArray([color, color, clear, clear]))
	if player.cloak > 0.0:
		glow.call(Color(0.30, 0.62, 1.0, 0.30), size.y * 0.16)
	if focusing:
		glow.call(Color(0.52, 0.26, 1.0, 0.42), size.y * 0.20)
	var low := clampf((0.35 - player.vitals.health / Vitals.MAX) / 0.35, 0.0, 1.0) * (0.55 + 0.2 * sin(_time * 5.0))
	if maxf(_pain, low) > 0.01:
		glow.call(Color(0.80, 0.05, 0.02, 0.5 * maxf(_pain, low)), size.y * 0.24)
	if _pain > 0.02 and _pain_from != Vector3.INF:
		var to := _pain_from - player.global_position
		var a := wrapf(atan2(-to.x, -to.z) - player.command.yaw, -PI, PI)
		draw_arc(size * 0.5, size.y * 0.30, -a - PI / 2 - 0.25, -a - PI / 2 + 0.25, 24, Color(1.0, 0.22, 0.12, _pain), 7.0, true)


func _draw_reticle(mid: Vector2) -> void:
	var arms := player.arms
	var armed := player.aiming or arms.drawing
	var spec: Dictionary = Arrows.LIST[arms.kind]
	if armed:
		var r := lerpf(34.0, 9.0, smoothstep(0.0, 1.0, arms.draw)) * (1.0 if player.aiming else 1.35)
		var c := Color(spec.color, 0.95) if arms.draw >= 1.0 else Color(1, 1, 1, 0.85)
		draw_arc(mid, r + 1.0, 0, TAU, 48, Color(0, 0, 0, 0.35), 4.0, true)
		draw_arc(mid, r, 0, TAU, 48, c, 2.0, true)
		draw_circle(mid, 2.2, c)
		if arms.draw > 0.02 and arms.draw < 1.0:
			draw_arc(mid, 42.0, -PI / 2, -PI / 2 + TAU * arms.draw, 48, Color(spec.color, 0.8), 3.0, true)
		_text(mid + Vector2(62, 6), str(arms.count()), 20, Color(UiTheme.TEXT if arms.count() > 0 else Color(1, 0.3, 0.2), 0.9), HORIZONTAL_ALIGNMENT_LEFT)
	else:
		draw_circle(mid, 2.0, Color(1, 1, 1, 0.5))
	if _hit > 0.0:
		for i in 4:
			var d := Vector2.from_angle(PI / 4 + PI / 2 * i)
			draw_line(mid + d * (10.0 + 8.0 * (1.0 - _hit)), mid + d * (22.0 + 10.0 * (1.0 - _hit)), Color(_hit_color, _hit), 3.0, true)


func _draw_status() -> void:
	var at := Vector2(46, size.y - 74)
	if DisplayServer.is_touchscreen_available() or "--touch" in OS.get_cmdline_user_args():
		at = Vector2(size.x * 0.5 - 160, size.y - 58) # thumbs cover the corners
	var share := player.vitals.health / Vitals.MAX
	if player.vitals.armor > 0.0:
		_bar(at + Vector2(6, -7), 320, 5, minf(player.vitals.armor / 100.0, 1.0), Color(1.0, 0.84, 0.35))
	var x := at.x + 8
	for b in [["swift", player.haste], ["might", player.might], ["soar", player.soar]]:
		if b[1] > 0.0:
			_text(Vector2(x, at.y - 40), String(b[0]).capitalize() + "  %d" % ceili(b[1]), 18, Arena.ORBS[b[0]][0], HORIZONTAL_ALIGNMENT_LEFT)
			x += 96
	_bar(at, 320, 15, share, Color(0.95, 0.42, 0.14).lerp(Color(0.9, 0.1, 0.06), clampf(1.0 - share * 2.5, 0.0, 1.0)), _health_lag)
	_bar(at + Vector2(-8, 21), 210, 7, player.power if player.dueling else focus, Color(0.58, 0.34, 1.0))
	_bar(at + Vector2(212, 21), 96, 7, player.wing, Color(0.35, 0.74, 1.0) if player.wing >= Player.BURST_COST else Color(0.35, 0.74, 1.0, 0.5))
	for i in player.arms.medkits:
		var p := at + Vector2(26 + i * 22, -14)
		draw_rect(Rect2(p + Vector2(-2.5, -7), Vector2(5, 14)), Color(0.55, 0.95, 0.45, 0.9))
		draw_rect(Rect2(p + Vector2(-7, -2.5), Vector2(14, 5)), Color(0.55, 0.95, 0.45, 0.9))
	for i in player.arms.bombs:
		draw_circle(at + Vector2(302 - i * 20, -14), 6.0, Color(1.0, 0.52, 0.14, 0.9))
	var w := at + Vector2(372, 6)
	var spec: Dictionary = Arrows.LIST[player.arms.kind]
	draw_colored_polygon(diamond(w, 36), Color(0.02, 0.03, 0.04, 0.6))
	draw_polyline(diamond(w, 36) + PackedVector2Array([w + Vector2(0, -36)]), Color(spec.color, 0.95), 2.0, true)
	_icon(player.arms.kind, w + Vector2(0, -4), 13, spec.color)
	_text(w + Vector2(0, 26), str(player.arms.count()), 17)
	if hunts and hunts.running:
		_text(Vector2(46, 62), hunts.objective(), 25, UiTheme.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		var t := int(hunts.elapsed)
		_text(Vector2(46, 92), "%d:%02d" % [t / 60, t % 60], 19, SOFT, HORIZONTAL_ALIGNMENT_LEFT)


func _draw_boss() -> void:
	var boss := hunts.boss() if hunts else null
	if boss and _boss_seen > 0.01:
		var wide := minf(size.x * 0.40, 620.0)
		var at := Vector2(size.x * 0.5 - wide * 0.5, 92)
		_text(Vector2(size.x * 0.5, at.y - 10), boss.spec.title, 24, Color(UiTheme.TEXT, _boss_seen))
		_bar(at, wide, 12, boss.health_share(), Color(0.88, 0.16, 0.08, _boss_seen), _boss_lag)
		var x := 0.0
		for e in [["frost", ICE], ["burn", FIRE], ["shock", VOLT]]:
			var on: bool = boss.status[e[0]] > 0.0
			var level: float = 1.0 if on else boss.gauge[e[0]] / 100.0
			if level > 0.01:
				_bar(at + Vector2(x, 19), 110, 6, level, Color(e[1], 0.6 + 0.4 * sin(_time * 12.0) if on else 0.95))
				x += 122
	if hunts and camera: # small bars over wounded pack machines
		for m in hunts._left:
			if is_instance_valid(m) and not m.spec.boss and m.health_share() < 0.995:
				var p := m.centre() + Vector3.UP * 1.5
				if camera.is_position_in_frustum(p) and p.distance_to(camera.global_position) < 70.0:
					_bar(camera.unproject_position(p) - Vector2(34, 0), 68, 6, m.health_share(), Color(0.88, 0.16, 0.08))


func _draw_map() -> void:
	if map_texture == null:
		return
	var r := 86.0
	var c := Vector2(size.x - r - 116, r + 30)
	var span := 150.0 # metres across the radius
	var yaw := player.command.yaw
	var points := PackedVector2Array()
	var uvs := PackedVector2Array()
	for i in 40:
		var d := Vector2.from_angle(TAU * i / 40.0)
		points.append(c + d * r)
		var w := d.rotated(-yaw) * span
		uvs.append((Vector2(player.global_position.x, player.global_position.z) + w) / TerrainField.SIZE + Vector2.ONE * 0.5)
	var tint := PackedColorArray()
	tint.resize(40)
	tint.fill(Color(0.82, 0.86, 0.92, 0.78))
	draw_polygon(points, tint, uvs, map_texture)
	draw_arc(c, r, 0, TAU, 64, Color(UiTheme.TEXT, 0.5), 2.0, true)
	var place := func(x: float, z: float) -> Vector2: return c + Vector2(x - player.global_position.x, z - player.global_position.z).rotated(yaw) / span * r
	_draw_ground(place, r / span, c, r)
	if hunts:
		for m in hunts._left:
			if is_instance_valid(m):
				var d := Vector2(m.global_position.x - player.global_position.x, m.global_position.z - player.global_position.z).rotated(yaw) / span * r
				var edge := d.length() > r - 6.0
				d = d.limit_length(r - 6.0)
				var calm: bool = m.state == Machine.State.ROAM
				draw_colored_polygon(diamond(c + d, (9.0 if m.spec.boss else 6.0) * (0.8 if edge else 1.0)), Color(1.0, 0.75, 0.3) if calm else Color(1.0, 0.22, 0.12))
	for id in friends:
		var p: Player = friends[id]
		if is_instance_valid(p) and p.vitals.alive and _knows(id, p, p.global_position.distance_to(player.global_position)):
			var d := Vector2(p.global_position.x - player.global_position.x, p.global_position.z - player.global_position.z).rotated(yaw) / span * r
			draw_circle(c + d.limit_length(r - 6.0), 5.5, Session.bright(id))
	draw_colored_polygon(PackedVector2Array([c + Vector2(0, -9), c + Vector2(6, 7), c + Vector2(0, 3), c + Vector2(-6, 7)]), Color.WHITE)


## What lies on the ground, for both maps. `within` limits it to the round one.
func _draw_ground(place: Callable, unit: float, c := Vector2.ZERO, within := INF) -> void:
	for at in player.pads:
		var p: Vector2 = place.call(at.x, at.z)
		if p.distance_to(c) < within - 5.0:
			draw_polyline(PackedVector2Array([p + Vector2(-5, 3), p + Vector2(0, -4), p + Vector2(5, 3)]), Color(0.45, 0.85, 1.0), 2.5, true)
	if session == null:
		return
	for x in session.caches: # supplies show once you are near
		if x.node.visible and Vector2(x.at.x - player.global_position.x, x.at.z - player.global_position.z).length() < 90.0:
			var p: Vector2 = place.call(x.at.x, x.at.z)
			if p.distance_to(c) < within - 5.0:
				draw_rect(Rect2(p - Vector2(4, 4), Vector2(8, 8)), UiTheme.ACCENT)
	if not session.dueling():
		return
	var a := session.arena
	for x in a.orbs:
		var p: Vector2 = place.call(x.at.x, x.at.z)
		if x.node.visible and p.distance_to(c) < within - 5.0:
			draw_circle(p, 3.5, Arena.ORBS[x.kind][0])
	for thing in [[a.drop, Color(1.0, 0.50, 0.20)], [a.crown, Color(1.0, 0.80, 0.30)]]:
		if thing[0].has("at"):
			var p: Vector2 = place.call(thing[0].node.global_position.x, thing[0].node.global_position.z)
			draw_colored_polygon(diamond(p if within == INF else c + (p - c).limit_length(within - 8.0), 8.0), thing[1])
	var z := a.zone()
	if z.r > 0.0:
		_ring(place.call(z.at.x, z.at.y), z.r * unit, Color(0.30, 0.62, 1.0), 3.0, c, within)
		_ring(place.call(z.to.x, z.to.y), z.to_r * unit, Color(1, 1, 1, 0.75), 2.0, c, within)


func _ring(at: Vector2, r: float, color: Color, wide: float, c: Vector2, within: float) -> void:
	if within == INF:
		draw_arc(at, r, 0, TAU, 96, color, wide, true)
		return
	var run := PackedVector2Array()
	for i in 129:
		var p := at + Vector2.from_angle(TAU * i / 128.0) * r
		if p.distance_to(c) <= within:
			run.append(p)
		else:
			if run.size() > 1:
				draw_polyline(run, color, wide, true)
			run = PackedVector2Array()
	if run.size() > 1:
		draw_polyline(run, color, wide, true)


func _draw_big_map() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.01, 0.02, 0.04, 0.72))
	var side := size.y * 0.90
	var corner := (size - Vector2.ONE * side) * 0.5
	# Only the part where one can walk: the rim is cliffs.
	var world_side := 900.0
	var unit := side / world_side
	var place := func(x: float, z: float) -> Vector2: return corner + (Vector2(x, z) / world_side + Vector2.ONE * 0.5) * side
	var share := world_side / TerrainField.SIZE
	var tex := map_texture.get_size()
	draw_texture_rect_region(map_texture, Rect2(corner, Vector2.ONE * side), Rect2(tex * (0.5 - share * 0.5), tex * share), Color(0.88, 0.92, 0.98))
	draw_rect(Rect2(corner, Vector2.ONE * side), Color(UiTheme.TEXT, 0.5), false, 2.0)
	_draw_ground(place, unit)
	var field := hunts.field if hunts and hunts.field else null
	if field:
		for n: String in field.places:
			var at: Vector3 = field.places[n].at
			_text(place.call(at.x, at.z), n.capitalize(), 19, Color(UiTheme.TEXT, 0.9))
	if hunts:
		for m in hunts._left:
			if is_instance_valid(m):
				draw_colored_polygon(diamond(place.call(m.global_position.x, m.global_position.z), 9.0 if m.spec.boss else 6.0), Color(1.0, 0.30, 0.15))
	for id in friends:
		var p: Player = friends[id]
		if is_instance_valid(p) and p.vitals.alive and _knows(id, p, p.global_position.distance_to(player.global_position)):
			var at: Vector2 = place.call(p.global_position.x, p.global_position.z)
			draw_circle(at, 8.0, Color(0, 0, 0, 0.5))
			draw_circle(at, 6.5, Session.bright(id))
			_text(at + Vector2(0, -12), String(names.get(p, "")), 19, Session.bright(id))
	var me: Vector2 = place.call(player.global_position.x, player.global_position.z)
	var dir := Vector2.UP.rotated(-player.command.yaw)
	draw_circle(me, 15.0 + 3.0 * sin(_time * 4.0), Color(1, 1, 1, 0.18))
	draw_colored_polygon(PackedVector2Array([me + dir * 13, me - dir * 9 + dir.orthogonal() * 9, me - dir * 4, me - dir * 9 - dir.orthogonal() * 9]), Color.WHITE)
	_text(me + Vector2(0, 32), "You are here", 20, Color.WHITE)
	var key := Vector2(corner.x - 24, corner.y + 30)
	_text(key, TerrainField.MAPS[field.id].title if field else "Map", 28, UiTheme.TEXT, HORIZONTAL_ALIGNMENT_RIGHT)
	var rows := [["launch pad", Color(0.45, 0.85, 1.0)], ["supplies", UiTheme.ACCENT]]
	if _dueling():
		rows.append_array([["zone now", Color(0.30, 0.62, 1.0)], ["next circle", Color.WHITE], ["power crystal", Color(0.72, 0.45, 1.0)]])
	for i in rows.size():
		_text(key + Vector2(-22, 44 + i * 30), rows[i][0], 19, SOFT, HORIZONTAL_ALIGNMENT_RIGHT)
		draw_circle(key + Vector2(-8, 37 + i * 30), 5.0, rows[i][1])
	_text(Vector2(corner.x + side + 24, corner.y + 30), "Tap to close", 19, SOFT, HORIZONTAL_ALIGNMENT_LEFT)


func wheel_pick() -> int:
	if wheel_at.length() < 34.0:
		return -1
	return posmod(roundi((wheel_at.angle() + PI / 2) / (TAU / Arrows.ORDER.size())), Arrows.ORDER.size())


func _draw_wheel(mid: Vector2) -> void:
	if _wheel_open < 0.02:
		return
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.01, 0.02, 0.05, 0.55 * _wheel_open))
	var n := Arrows.ORDER.size()
	var picked := wheel_pick()
	var r := 190.0 * (0.75 + 0.25 * _wheel_open)
	draw_arc(mid, r - 62, 0, TAU, 72, Color(UiTheme.TEXT, 0.25 * _wheel_open), 2.0, true)
	for i in n:
		var kind: String = Arrows.ORDER[i]
		var spec: Dictionary = Arrows.LIST[kind]
		var a := -PI / 2 + TAU * i / n
		var on := i == picked or (picked < 0 and player.arms.kind == kind)
		var p := mid + Vector2.from_angle(a) * r
		var s := 62.0 if on else 50.0
		draw_colored_polygon(diamond(p, s), Color(spec.color * 0.32, 0.85 * _wheel_open) if on else Color(0.03, 0.04, 0.06, 0.75 * _wheel_open))
		draw_polyline(diamond(p, s) + PackedVector2Array([p + Vector2(0, -s)]), Color(spec.color, _wheel_open), 3.0 if on else 1.5, true)
		_icon(kind, p + Vector2(0, -6), 20, Color(spec.color, _wheel_open))
		_text(p + Vector2(0, 34), str(player.arms.quiver[kind]), 18, Color(UiTheme.TEXT, _wheel_open))
	var shown: String = Arrows.ORDER[picked] if picked >= 0 else player.arms.kind
	_text(mid + Vector2(0, 2), Arrows.LIST[shown].name, 30, Color(Arrows.LIST[shown].color, _wheel_open))
	_text(mid + Vector2(0, 32), {"hunter": "clean damage", "frost": "slows, makes brittle", "ember": "burns over time", "volt": "stuns", "breaker": "tears armour off"}[shown], 18, Color(UiTheme.TEXT, 0.75 * _wheel_open))
