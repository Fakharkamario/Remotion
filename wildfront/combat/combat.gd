class_name Combat
extends Node3D
## Referee: moves every arrow and settles every hit on machines and hunters.
## On a LAN match only the host's copy decides damage.

signal relayed(event: Array, by: Player) # something every screen should show; `by` has already seen it
signal noise(at: Vector3, radius: float, by: Player)

const BLAST_RADIUS := 6.5
const BLAST_DAMAGE := 95.0
const MELEE_REACH := 2.7

var hunters: Array[Player] = []
var machines: Array[Machine] = []
var authority := true # false on a guest: it draws, the host decides
var pain := 1.0 # difficulty: scales what machines deal
var born := 0 # machines so far, so each has a number
var effects := Effects.new()
var _bombs: Array[Dictionary] = []
var _arrows: Array[Dictionary] = []
var _bolts: Array[Dictionary] = []
var _quakes: Array[Dictionary] = []


func _ready() -> void:
	add_child(effects)


func enlist(p: Player) -> void:
	hunters.append(p)
	p.arms.combat = self


## An effect or a sound that friends must see and hear too.
func cast(effect: String, args: Array, by: Player = null) -> void:
	effects.callv(effect, args)
	if authority:
		relayed.emit(["fx", effect, args], by)


func say(sound: String, at: Vector3, db := 0.0, by: Player = null) -> void:
	Sounds.play(sound, at, db)
	if authority:
		relayed.emit(["say", sound, at, db], by)


func world_ray(from: Vector3, to: Vector3) -> Dictionary:
	return get_world_3d().direct_space_state.intersect_ray(PhysicsRayQueryParameters3D.create(from, to, 1))


## The shot starts at the hand but is aimed at whatever the eye is looking at.
func loose(by: Player, kind: String, power: float, eye: Vector3, dir: Vector3) -> void:
	var seen := eye + dir * 140.0
	var wall := world_ray(eye, seen)
	if not wall.is_empty() and wall.position.distance_to(eye) > 3.0:
		seen = wall.position
	for m in machines:
		var hit: Dictionary = m.trace(eye, seen)
		if not hit.is_empty() and hit.distance > 2.0:
			seen = hit.at
	var hand := Vector3(by.global_position.x, eye.y - 0.10, by.global_position.z) + dir * 0.55
	var speed := lerpf(Arrows.SPEED.x, Arrows.SPEED.y, power)
	var flight := hand.distance_to(seen) / speed
	# Lifts the shot just enough to land where the reticle is.
	var v := (seen - hand).normalized() * speed + Vector3.UP * 0.5 * Arrows.GRAVITY * minf(flight, 0.8)
	fly(by, kind, power, hand, v)
	noise.emit(hand, 14.0, by)


func fly(by: Player, kind: String, power: float, hand: Vector3, v: Vector3) -> void:
	_arrows.append({"at": hand, "v": v, "by": by, "kind": kind, "power": power, "life": 4.0, "node": effects.arrow(kind)})
	Sounds.play("loose", hand, -2.0)
	if authority:
		relayed.emit(["loose", by, kind, power, hand, v], by)


func _physics_process(delta: float) -> void:
	for a in _arrows.duplicate():
		_fly(a, delta)
	for b in _bolts.duplicate():
		_fly_bolt(b, delta)
	for q in _quakes.duplicate():
		_spread(q, delta)
	for b in _bombs.duplicate():
		b.fuse -= delta
		b.v.y -= Player.GRAVITY * delta
		var from: Vector3 = b.node.global_position
		var to: Vector3 = from + b.v * delta
		var hit := world_ray(from, to)
		var struck: bool = not hit.is_empty() or b.fuse <= 0.0
		for m in machines:
			struck = struck or not m.trace(from, to).is_empty()
		b.node.global_position = to if hit.is_empty() else hit.position
		b.node.rotate_x(delta * 11.0)
		if struck:
			_bombs.erase(b)
			if authority:
				explode(b.node.global_position, b.by)
			b.node.queue_free()


func _fly(a: Dictionary, delta: float) -> void:
	a.life -= delta
	a.v.y -= Arrows.GRAVITY * delta
	var from: Vector3 = a.at
	var to: Vector3 = from + a.v * delta
	var wall := world_ray(from, to)
	if not wall.is_empty():
		to = wall.position
	var best := {}
	var target: Machine
	for m in machines:
		var hit: Dictionary = m.trace(from, to)
		if not hit.is_empty() and (best.is_empty() or hit.distance < best.distance):
			best = hit
			target = m
	a.at = to if best.is_empty() else best.at
	if is_instance_valid(a.node):
		a.node.global_transform = Transform3D(Basis.looking_at(a.v.normalized(), Vector3.UP if absf(a.v.normalized().y) < 0.99 else Vector3.RIGHT), a.at)
	var spec: Dictionary = Arrows.LIST[a.kind]
	if target != null and not authority:
		if is_instance_valid(a.node):
			effects.stick(a.node, best.node)
		_arrows.erase(a)
	elif target != null:
		var out: Dictionary = target.strike(best, spec.damage * a.power, spec.tear * a.power, spec.element, spec.build * a.power, a.by, a.v.normalized())
		a.by.arms.struck.emit(best.at, out.damage, out.critical, out.killed)
		cast("hit", [best.at, -a.v.normalized(), spec.color, spec.element, out.critical])
		if a.kind == "breaker":
			cast("pulse", [best.at, spec.color])
		say("clang", best.at, 0.0 if not out.critical else 3.0)
		if is_instance_valid(a.node):
			effects.stick(a.node, best.node)
		_arrows.erase(a)
	elif not wall.is_empty() or a.life <= 0.0:
		if not wall.is_empty():
			effects.impact(wall.position, wall.normal)
			Sounds.play("impact", wall.position, -6.0)
			noise.emit(wall.position, 10.0, a.by)
		if is_instance_valid(a.node):
			effects.stick(a.node, null)
		_arrows.erase(a)


func melee(by: Player, amount: float, heavy: bool) -> void:
	var ahead := Basis(Vector3.UP, by.command.yaw) * Vector3.FORWARD
	var from := by.global_position + Vector3.UP * 1.15
	say("swing", from, -2.0, by)
	if not authority:
		return
	for m in machines:
		var hit := {}
		for turn: float in [0.0, 0.5, -0.5, 0.95, -0.95]: # the blade sweeps an arc
			for rise: float in [0.0, 0.5, -0.35]:
				var dir := (Basis(Vector3.UP, turn) * ahead + Vector3.UP * rise).normalized()
				var h: Dictionary = m.trace(from - dir * 0.4, from + dir * MELEE_REACH)
				if not h.is_empty() and (hit.is_empty() or h.distance < hit.distance):
					hit = h
		if hit.is_empty():
			continue
		var power := amount
		var finish := m.stunned() # a stunned machine is open to a finishing blow
		if finish:
			power *= 4.5
		var out: Dictionary = m.strike(hit, power, 30.0 if heavy else 14.0, "", 0.0, by, ahead, finish)
		by.arms.struck.emit(hit.at, out.damage, out.critical or finish, out.killed)
		cast("hit", [hit.at, -ahead, Color(0.75, 0.90, 1.0), "", heavy or finish])
		if finish:
			cast("pulse", [hit.at, Color(1.0, 0.35, 0.2)])
		say("clang", hit.at, 4.0)
		cast("shake", [hit.at, 0.35 if heavy else 0.15])


func slam(by: Player, force: float) -> void:
	var at := by.global_position
	cast("ring", [at, Color(0.45, 0.75, 1.0), 5.5], by)
	cast("kick", [at, 2.0], by)
	cast("shake", [at, 0.5], by)
	say("thud", at, 5.0, by)
	if not authority:
		return
	for m in machines:
		var hit: Dictionary = m.trace(at + Vector3.UP * 1.0, m.centre())
		if not hit.is_empty() and hit.distance < 4.2:
			var out: Dictionary = m.strike(hit, 90.0 * force, 60.0 * force, "", 0.0, by, Vector3.DOWN, m.stunned())
			by.arms.struck.emit(hit.at, out.damage, true, out.killed)
			cast("hit", [hit.at, Vector3.UP, Color(0.6, 0.85, 1.0), "", true])


func throw(by: Player, v: Vector3) -> void:
	lob(by, by.global_position + Vector3.UP * 1.55 + v.normalized() * 0.4, v)
	if authority:
		relayed.emit(["lob", by, by.global_position + Vector3.UP * 1.55 + v.normalized() * 0.4, v], by)


func lob(by: Player, at: Vector3, v: Vector3) -> void:
	var node := effects.bomb()
	add_child(node)
	node.global_position = at
	_bombs.append({"node": node, "v": v, "fuse": 3.0, "by": by})


func explode(at: Vector3, by: Player, size := 1.0) -> void:
	cast("blast", [at, size])
	say("blast", at, 4.0)
	noise.emit(at, 120.0, by)
	for m in machines.duplicate():
		var hit: Dictionary = m.trace(at, m.centre())
		if not hit.is_empty() and hit.distance < BLAST_RADIUS * size:
			var out: Dictionary = m.strike(hit, BLAST_DAMAGE * size * (1.0 - hit.distance / (BLAST_RADIUS * size) * 0.7), 90.0, "burn", 25.0, by, (hit.at - at).normalized())
			if by != null:
				by.arms.struck.emit(hit.at, out.damage, false, out.killed)
	for p in hunters:
		if p.global_position.distance_to(at) < BLAST_RADIUS * size * 0.5:
			hurt(p, 16.0, at, 7.0)


## A machine's blow lands on a hunter.
func hurt(p: Player, amount: float, from: Vector3, push := 0.0) -> bool:
	if p.untouchable() or not p.vitals.alive or not authority:
		return false
	relayed.emit(["hurt", p, amount * pain, from, push], null)
	p.vitals.damage(amount * pain, "torso", from)
	var away := ((p.global_position - from) * Vector3(1, 0, 1)).normalized()
	if push > 0.0:
		p.knock(away * push + Vector3.UP * push * 0.45)
	cast("hit", [p.global_position + Vector3.UP, away, Color(1.0, 0.3, 0.2), "", false])
	say("hurt", p.global_position, 0.0)
	return true


## A glowing bolt from a machine's launchers. `drop` lets it lob.
func spit(at: Vector3, v: Vector3, amount: float, color: Color, drop := 0.0) -> void:
	_bolts.append({"at": at, "v": v, "damage": amount, "drop": drop, "life": 4.0, "color": color, "node": effects.bolt(color)})
	Sounds.play("spit", at, -1.0)
	if authority:
		relayed.emit(["spit", at, v, color, drop], null)


func _fly_bolt(b: Dictionary, delta: float) -> void:
	b.life -= delta
	b.v.y -= b.drop * delta
	var to: Vector3 = b.at + b.v * delta
	var wall := world_ray(b.at, to)
	var done: bool = b.life <= 0.0 or not wall.is_empty()
	if not wall.is_empty():
		to = wall.position
	for p in hunters:
		var chest := p.global_position + Vector3.UP * p.height() * 0.55
		if p.vitals.alive and Geometry3D.get_closest_point_to_segment(chest, b.at, to).distance_to(chest) < 0.75 \
				and (hurt(p, b.damage, b.at, 0.0) or (not authority and not p.untouchable())):
			done = true
	b.at = to
	b.node.global_position = to
	if done:
		effects.pop(to, b.color)
		Sounds.play("fizz", to, -3.0)
		if not wall.is_empty():
			for p in hunters:
				if p.global_position.distance_to(to) < 2.2:
					hurt(p, b.damage * 0.5, to, 0.0)
		b.node.queue_free()
		_bolts.erase(b)


## A ring racing outwards along the ground. Jump over it.
func quake(at: Vector3, reach: float, amount: float, color: Color) -> void:
	cast("ring", [at, color, reach, reach / 13.0])
	cast("kick", [at, 3.0])
	cast("shake", [at, 1.0])
	say("quake", at, 5.0)
	_quakes.append({"at": at, "r": 0.0, "reach": reach, "damage": amount, "hit": []})


func _spread(q: Dictionary, delta: float) -> void:
	q.r += 13.0 * delta
	for p in hunters:
		var d := Vector2(p.global_position.x - q.at.x, p.global_position.z - q.at.z).length()
		if not q.hit.has(p) and absf(d - q.r) < 0.9:
			var below := world_ray(p.global_position + Vector3.UP * 0.3, p.global_position + Vector3.DOWN * 0.55)
			if not below.is_empty() and hurt(p, q.damage, q.at, 8.0):
				q.hit.append(p)
	if q.r > q.reach:
		_quakes.erase(q)


func clear() -> void:
	for list in [_arrows, _bolts, _bombs]:
		for x in list:
			if is_instance_valid(x.node):
				x.node.queue_free()
		list.clear()
	_quakes.clear()
	for m in machines.duplicate():
		m.queue_free()
	machines.clear()
