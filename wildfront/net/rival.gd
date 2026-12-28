class_name Rival
extends RefCounted
## A computer hunter. It plays through the same commands as a person, sees only
## what a person could see, reacts late and aims with a wavering hand.

var me: Player
var arena: Arena
var skill := 0.5 # 0 gentle, 1 sharp

var _rng := RandomNumberGenerator.new()
var _tick := 0
var _time := 0.0
var _target: Player
var _seen := Vector3.INF # where the target was last seen
var _lost := 99.0 # seconds since
var _noticed := 0.0 # seconds the target has been in sight
var _look_in := 0.0
var _goal := Vector3.INF
var _goal_in := 0.0
var _yaw := 0.0
var _pitch := 0.0
var _waver := Vector2.ZERO
var _waver_to := Vector2.ZERO
var _waver_in := 0.0
var _side := 1.0
var _side_in := 0.0
var _swerve := 0.0 # going round something
var _swerve_in := 0.0
var _feel_in := 0.0
var _was := Vector3.ZERO
var _stuck := 0.0
var _hold := 0.0
var _next := {} # button -> not again before
var _cheer := 0.0


func _init(body: Player, where: Arena, sharp: float, seed_: int) -> void:
	me = body
	arena = where
	skill = sharp
	_rng.seed = hash([seed_, where.session.trip])
	_yaw = body.facing
	body.arms.struck.connect(func(_at: Vector3, _amount: float, _critical: bool, killed: bool) -> void:
		if killed and _rng.randf() < 0.5:
			_cheer = 2.4)


func _press(c: PlayerCommand, button: int, wait := 1.0) -> bool:
	if _next.get(button, 0.0) > _time:
		return false
	_next[button] = _time + wait
	c.buttons |= button
	return true


func think(delta: float) -> PlayerCommand:
	var c := PlayerCommand.new()
	_tick += 1
	_time += delta
	c.tick = _tick
	if not me.vitals.alive:
		_target = null
		c.yaw = _yaw
		return c
	_watch(delta)
	var away := arena.outside(me.global_position)
	if _cheer > 0.0:
		_cheer -= delta
		if _target == null and away <= 0.0 and me.state in [Player.State.GROUND, Player.State.EMOTE]:
			if me.state == Player.State.GROUND:
				c.slot = PlayerCommand.EMOTES + 1 + 2 * (_rng.randi() % 2)
			c.yaw = _yaw
			return c
	if _target and _lost < 0.3 and away < 12.0:
		_fight(c, delta)
	else:
		_travel(c, delta, away)
	c.yaw = _yaw
	c.pitch = _pitch
	return c


func _watch(delta: float) -> void:
	_lost += delta
	_look_in -= delta
	if _target and (not is_instance_valid(_target) or not _target.vitals.alive):
		_target = null
		_seen = Vector3.INF
	if _look_in > 0.0:
		return
	_look_in = 0.18
	var best: Player
	var near := lerpf(52.0, 78.0, skill)
	var combat := arena.session.main.combat
	for p in combat.hunters:
		if p == me or not p.vitals.alive or (p.team and p.team == me.team):
			continue
		var d := p.global_position.distance_to(me.global_position)
		var reach := near * (0.45 if p.crouching else 1.0)
		if p.cloak > 0.0:
			reach = 5.0
		var ahead := (p.global_position - me.global_position).normalized().dot(Basis(Vector3.UP, _yaw) * Vector3.FORWARD)
		if ahead < -0.1 and d > 16.0 and p != _target:
			continue # behind its back
		if d < reach and combat.world_ray(me.eye(), p.global_position + Vector3.UP * p.height() * 0.8).is_empty():
			near = d if p != _target else d * 0.7
			best = p
	if best:
		_noticed = _noticed + 0.18 if best == _target else 0.0
		_target = best
		_seen = best.global_position
		_lost = 0.0


func _face(at: Vector3, rate: float, delta: float) -> float:
	var to := at - me.eye()
	var yaw := atan2(-to.x, -to.z)
	var pitch := clampf(atan2(to.y, Vector2(to.x, to.z).length()), -1.2, 1.2)
	var k := 1.0 - exp(-rate * delta)
	_yaw = lerp_angle(_yaw, yaw, k)
	_pitch = lerpf(_pitch, pitch, k)
	return absf(wrapf(yaw - _yaw, -PI, PI)) + absf(pitch - _pitch)


func _fight(c: PlayerCommand, delta: float) -> void:
	var d := _target.global_position.distance_to(me.global_position)
	var health := me.vitals.health
	_waver_in -= delta
	if _waver_in <= 0.0:
		_waver_in = _rng.randf_range(0.35, 0.9)
		_waver_to = Vector2(_rng.randfn(), _rng.randfn()) * lerpf(0.055, 0.016, skill)
	_waver = _waver.lerp(_waver_to, 1.0 - exp(-4.0 * delta))
	var lead: Vector3 = _target.velocity * d / 52.0 * lerpf(0.5, 1.0, skill)
	var at := _target.global_position + Vector3.UP * _target.height() * 0.68 + lead
	at += (Basis(Vector3.UP, _yaw) * Vector3.RIGHT * _waver.x + Vector3.UP * _waver.y) * d
	var off := _face(at, lerpf(4.5, 11.0, skill), delta)
	_side_in -= delta
	if _side_in <= 0.0:
		_side_in = _rng.randf_range(0.5, 1.5)
		_side = -_side if _rng.randf() < 0.75 else _side
	if health < 38.0 and d > 7.0 and me.arms.medkits > 0 and me.arms.action == "" and _press(c, PlayerCommand.HEAL, 3.0):
		return
	if health < 34.0 and _rng.randf() < 0.02 * (0.5 + skill):
		_press(c, PlayerCommand.FOCUS, 20.0) # slip away unseen
	if me.state == Player.State.RIDE:
		if d < 9.0:
			_press(c, PlayerCommand.RIDE, 1.0)
	if d < 4.6: # spear
		c.move = Vector2(_side * 0.25, 1.0 if d > 1.5 else 0.0)
		if _noticed > lerpf(0.45, 0.12, skill):
			_press(c, PlayerCommand.MELEE, lerpf(0.75, 0.33, skill))
		if _target.arms.action == "swing" and _target.arms.progress() < 0.3 and _rng.randf() < 0.06 * skill:
			c.move = Vector2(_side, -0.4)
			_press(c, PlayerCommand.DODGE, 1.3)
		return
	c.move = Vector2(_side, 0.9 if d > 24.0 else (0.2 if d > 9.0 else (0.8 if skill > 0.4 else -0.5)))
	if _target.arms.draw > 0.85 and _rng.randf() < 0.045 * (0.3 + skill): # sees the arrow coming
		_press(c, PlayerCommand.DODGE if d < 25.0 else PlayerCommand.JUMP, 1.4)
		return
	if _rng.randf() < 0.0035:
		_press(c, PlayerCommand.JUMP, 2.0)
	if _rng.randf() < 0.0016 and me.wing > 0.6:
		_press(c, PlayerCommand.FLY, 9.0)
	if d < 17.0 and d > 7.0 and me.arms.bombs > 0 and _rng.randf() < 0.004:
		_press(c, PlayerCommand.BOMB, 6.0)
	if me.arms.count() == 0 or _rng.randf() < 0.0015:
		c.slot = 1 + _rng.randi() % Arrows.ORDER.size()
	# Draw, settle, loose.
	if _noticed > lerpf(0.7, 0.22, skill) and me.arms.action == "":
		if me.arms.draw < 1.0 or off > lerpf(0.10, 0.045, skill) or _hold > 0.0:
			c.buttons |= PlayerCommand.FIRE | (PlayerCommand.AIM if d > 22.0 else 0)
			if me.arms.draw >= 1.0:
				_hold -= delta
		else:
			_hold = _rng.randf_range(0.0, lerpf(0.6, 0.15, skill))


func _choose_goal() -> Vector3:
	var s := arena.session
	if _seen != Vector3.INF and _lost < 7.0:
		return _seen
	if arena.crown.has("node") and arena.crown.holder != s._id_of(me):
		var holder: Player = s.everyone().get(arena.crown.holder) if arena.crown.holder else null
		return holder.global_position if holder else arena.crown.at
	if arena.drop.has("at") and arena.drop.at.distance_to(me.global_position) < 160.0:
		return arena.drop.at
	var best := Vector3.INF
	var near := 60.0
	for x in arena.orbs:
		if x.wait <= 0.0 and arena.outside(x.at) <= 0.0 and x.at.distance_to(me.global_position) < near:
			near = x.at.distance_to(me.global_position)
			best = x.at
	if best != Vector3.INF and _rng.randf() < 0.6:
		return best
	near = INF # otherwise towards the nearest fight, roughly
	for p in s.main.combat.hunters:
		if p != me and p.vitals.alive and not (p.team and p.team == me.team) and p.cloak <= 0.0:
			var d := p.global_position.distance_to(me.global_position)
			if d < near:
				near = d
				best = p.global_position + Vector3(_rng.randf_range(-14, 14), 0, _rng.randf_range(-14, 14))
	if best != Vector3.INF and arena.outside(best) <= 0.0:
		return best
	var z := arena.zone()
	return s.main.world.field.ground(arena.free_spot(z.to, maxf(z.to_r * 0.8, 3.0) if z.r > 0.0 else 150.0, _rng))


func _travel(c: PlayerCommand, delta: float, away: float) -> void:
	_goal_in -= delta
	var z := arena.zone()
	var here := Vector2(me.global_position.x, me.global_position.z)
	if away > 0.0 or (z.closing and here.distance_to(z.to) > z.to_r):
		if _goal_in <= 0.0 or _goal == Vector3.INF or Vector2(_goal.x, _goal.z).distance_to(z.to) > z.to_r:
			_goal = arena.session.main.world.field.ground(arena.free_spot(z.to, z.to_r * 0.7, _rng))
			_goal_in = 6.0
	elif _goal_in <= 0.0 or _goal == Vector3.INF or me.global_position.distance_to(_goal) < 3.0:
		_goal = _choose_goal()
		_goal_in = _rng.randf_range(2.5, 5.0)
	if me.vitals.health < 60.0 and me.arms.medkits > 0 and _lost > 3.0 and away <= 0.0:
		_press(c, PlayerCommand.HEAL, 2.5)
	var to := _goal - me.global_position
	var flat := Vector2(to.x, to.z).length()
	_feel(delta)
	var want := atan2(-to.x, -to.z) + _swerve
	_yaw = lerp_angle(_yaw, want, 1.0 - exp(-6.0 * delta))
	_pitch = lerpf(_pitch, 0.0, 1.0 - exp(-3.0 * delta))
	c.move = Vector2(0, 1.0 if flat > 1.0 else 0.0)
	if me.arms.action == "":
		c.buttons |= PlayerCommand.SPRINT
	var S := Player.State
	if flat > 70.0 and me.state == S.GROUND and _swerve == 0.0:
		_press(c, PlayerCommand.RIDE, 7.0)
	elif me.state == S.RIDE and flat < 12.0:
		_press(c, PlayerCommand.RIDE, 1.0)
	elif me.state in [S.AIR, S.FLIP] and me.velocity.y < -7.0:
		_press(c, PlayerCommand.FLY, 1.5)
	elif me.state == S.GLIDE and _stuck > 0.0:
		c.buttons |= PlayerCommand.FLY
	# Not getting anywhere: over the top.
	if me.global_position.distance_to(_was) > 1.6:
		_was = me.global_position
		_stuck = maxf(_stuck - 0.4, 0.0)
	elif flat > 2.0:
		_stuck += delta
		if _stuck > 0.9:
			_press(c, PlayerCommand.JUMP, 0.7)
		if _stuck > 1.7:
			_press(c, PlayerCommand.FLY, 1.6)
		if _stuck > 5.0:
			_goal_in = 0.0
			_stuck = 1.0


## Two feelers: turn aside for whatever stands in the way.
func _feel(delta: float) -> void:
	_feel_in -= delta
	_swerve_in -= delta
	if _feel_in > 0.0:
		return
	_feel_in = 0.12
	var to := _goal - me.global_position
	var straight := atan2(-to.x, -to.z)
	var reach := 6.0 if me.state == Player.State.RIDE else 3.2
	var from := me.global_position + Vector3.UP * 1.0
	var combat := arena.session.main.combat
	for turn: float in [0.0, 0.5, -0.5, 1.0, -1.0, 1.7, -1.7]:
		if turn != 0.0 and _swerve_in > 0.0 and signf(turn) != signf(_swerve):
			continue
		var dir := Basis(Vector3.UP, straight + turn) * Vector3.FORWARD
		if combat.world_ray(from, from + dir * reach + Vector3.UP * 0.5).is_empty():
			if turn != 0.0 and _swerve_in <= 0.0:
				_swerve_in = 1.0
			if turn != 0.0 or _swerve_in <= 0.0:
				_swerve = turn
			return
