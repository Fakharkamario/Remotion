class_name Arms
extends RefCounted
## The hunter's bow, spear and pouch. Driven only by commands, so a host and a
## predicting client reach the same result.

signal loosed(kind: String, power: float)
signal swung(step: int)
signal struck(at: Vector3, amount: float, critical: bool, killed: bool)
signal changed

const DRAW_TIME := 0.72
const NOCK_TIME := 0.34
const SWINGS := [0.46, 0.44, 0.74] # light, light, heavy finisher
const SWING_HIT := [0.42, 0.42, 0.50]
const SWING_DAMAGE := [34.0, 38.0, 82.0]
const HEAL_TIME := 1.7
const HEAL_AMOUNT := 55.0
const THROW_TIME := 0.7

var owner: Player
var combat: Combat
var kind := "hunter"
var quiver := {"hunter": 60, "frost": 18, "ember": 18, "volt": 18, "breaker": 6}
var medkits := 3
var bombs := 3

var draw := 0.0 # 0..1 while the string is back
var drawing := false
var action := "" # "swing", "heal", "throw"
var action_time := 0.0
var action_length := 1.0
var step := 0 # which swing of the chain
var raised := 0.0 # keeps the bow up briefly after a shot

var _wait := 0.0
var _done := false
var _chain := 0.0
var _queued := false


func progress() -> float:
	return clampf(action_time / action_length, 0.0, 1.0) if action != "" else 0.0


## Things that cannot be done while sprinting.
func busy() -> bool:
	return action != "" or (drawing and draw > 0.05)


func count() -> int:
	return quiver[kind]


func spread() -> float: # degrees
	var s := lerpf(3.4, 0.10, smoothstep(0.0, 1.0, draw))
	return s * (0.6 if owner.aiming else 1.35)


func reset() -> void:
	quiver = {"hunter": 60, "frost": 18, "ember": 18, "volt": 18, "breaker": 6}
	medkits = 3
	bombs = 3
	action = ""
	draw = 0.0
	drawing = false
	changed.emit()


func refill(amount := 0.5) -> void:
	for k in quiver:
		quiver[k] = mini(quiver[k] + ceili(Arrows.LIST[k].max * amount), Arrows.LIST[k].max)
	medkits = mini(medkits + 1, 5)
	bombs = mini(bombs + 1, 5)
	changed.emit()


func tick(cmd: PlayerCommand, pressed: int, delta: float) -> void:
	_wait = maxf(_wait - delta, 0.0)
	raised = maxf(raised - delta, 0.0)
	_chain = maxf(_chain - delta, 0.0)
	var S := Player.State
	var loose: bool = owner.state in [S.GROUND, S.AIR, S.SLIDE, S.GLIDE, S.FLIP, S.RIDE]
	if not loose:
		drawing = false
		draw = 0.0
		if owner.state != S.PLUNGE:
			action = ""
		return
	if cmd.slot > 0 and cmd.slot <= Arrows.ORDER.size() and kind != Arrows.ORDER[cmd.slot - 1]:
		kind = Arrows.ORDER[cmd.slot - 1]
		draw = 0.0
		_wait = maxf(_wait, 0.2)
		changed.emit()
	if action != "":
		_advance(cmd, pressed, delta)
		if action != "":
			return
	if pressed & PlayerCommand.MELEE and owner.state == S.GROUND:
		_swing(0)
	elif pressed & PlayerCommand.BOMB and bombs > 0:
		_start("throw", THROW_TIME)
	elif pressed & PlayerCommand.HEAL and medkits > 0 and owner.vitals.health < Vitals.MAX:
		_start("heal", HEAL_TIME)
	else:
		_bow(cmd, delta)


func _start(what: String, length: float) -> void:
	action = what
	action_time = 0.0
	action_length = length
	drawing = false
	draw = 0.0
	_done = false


func _swing(n: int) -> void:
	step = n
	owner.unveil(true)
	_queued = false
	_start("swing", SWINGS[n])
	swung.emit(n)


func _advance(cmd: PlayerCommand, pressed: int, delta: float) -> void:
	action_time += delta
	var t := progress()
	match action:
		"swing":
			if pressed & PlayerCommand.MELEE and t > 0.25:
				_queued = true
			if not _done and t >= SWING_HIT[step]:
				_done = true
				combat.melee(owner, SWING_DAMAGE[step], step == 2)
			if _queued and t > 0.78 and step < 2:
				_swing(step + 1)
				return
		"throw":
			if not _done and t > 0.45:
				_done = true
				bombs -= 1
				owner.unveil(true)
				combat.throw(owner, Basis.from_euler(Vector3(cmd.pitch + 0.16, cmd.yaw, 0)) * Vector3.FORWARD * 18.0 + owner.velocity * 0.5)
				changed.emit()
		"heal":
			if not _done and t > 0.7:
				_done = true
				medkits -= 1
				owner.vitals.heal(HEAL_AMOUNT)
				changed.emit()
	if t >= 1.0:
		action = ""


func _bow(cmd: PlayerCommand, delta: float) -> void:
	var hold := cmd.has(PlayerCommand.FIRE)
	if hold and _wait <= 0.0 and count() > 0:
		drawing = true
		raised = 0.7
		draw = minf(draw + delta / DRAW_TIME, 1.0)
	elif drawing and not hold:
		drawing = false
		if draw > 0.16:
			var power := smoothstep(0.0, 1.0, draw)
			quiver[kind] -= 1
			owner.unveil(true)
			raised = 0.9
			_wait = NOCK_TIME
			var rng := RandomNumberGenerator.new()
			rng.seed = hash(cmd.tick * 7919 + quiver[kind])
			var turn := rng.randf() * TAU
			var off := sqrt(rng.randf()) * deg_to_rad(spread())
			var dir := (Basis.from_euler(Vector3(cmd.pitch, cmd.yaw, 0)) * Vector3(cos(turn) * tan(off), sin(turn) * tan(off), -1.0)).normalized()
			combat.loose(owner, kind, power, owner.eye(), dir)
			loosed.emit(kind, power)
			changed.emit()
		draw = 0.0


func slam(force: float) -> void:
	owner.unveil(true)
	combat.slam(owner, force)
