extends Node
## Friends on one network, as separate programs on this machine.
##   godot --headless res://tests/lan.tscn -- host PORT GUESTS HUNT
##   godot --headless res://tests/lan.tscn -- guest PORT|find NAME [leave]
## Runs in real time. tests/lan.sh starts the whole party.

const LIMIT := 170.0

var main: Main
var s: Session
var p: Player
var failures := 0
var checks := 0
var args: PackedStringArray
var _tick := 0
var _travel := []
var _end := {}


func _ready() -> void:
	args = OS.get_cmdline_user_args()
	Settings.path = "user://test_lan_%d.json" % OS.get_process_id()
	Settings.reload()
	main = Main.new()
	main.hunts = Hunts.new("user://test_lan_record_%d.json" % OS.get_process_id())
	main.paced = true # the loading path phones use
	add_child(main)
	while main.world == null or main._loading.visible:
		await get_tree().process_frame
	s = main.session
	Settings.set_value("hunter_name", args[2] if args[0] == "guest" else "Host")
	main.hunts.finished.connect(func(won: bool, reward: Dictionary) -> void: _end = {"won": won, "reward": reward})
	if args[0] == "host":
		await _host()
	else:
		await _guest()
	for f in [Settings.path, main.hunts._path]:
		for x in ["", ".bak"]:
			DirAccess.remove_absolute(f + x)
	print("%s: %d checks, %d failed" % [Session.my_name(), checks, failures])
	get_tree().quit(1 if failures else 0)


func check(ok: bool, what: String) -> void:
	checks += 1
	failures += 0 if ok else 1
	print(("  ok   " if ok else "  FAIL ") + Session.my_name() + ": " + what)


func wait(seconds: float) -> void:
	await get_tree().create_timer(seconds).timeout


func until(test: Callable, seconds: float) -> bool:
	var end := Time.get_ticks_msec() + int(seconds * 1000)
	while Time.get_ticks_msec() < end:
		if test.call():
			return true
		await get_tree().process_frame
	return false


func step(move := Vector2.ZERO, buttons := 0, yaw := 0.0, pitch := 0.0, slot := 0) -> void:
	await get_tree().physics_frame
	if not is_instance_valid(p):
		return
	var c := PlayerCommand.new()
	InputHub._tick += 1 # one count, as in the game: the host ignores numbers it has passed
	_tick = InputHub._tick
	c.tick = _tick
	c.move = move
	c.buttons = buttons
	c.yaw = wrapf(yaw, -PI, PI)
	c.pitch = pitch
	c.slot = slot
	p.simulate(PlayerCommand.decode(c.encode()), 1.0 / 60.0)


## Fights whatever is nearest until the hunt ends.
func _fight(seconds: float) -> void:
	var clock := 0
	var stuck := 0
	var begun := Time.get_ticks_msec()
	if s.dueling():
		await _brawl(seconds)
		return
	while _end.is_empty() and s.on() and Time.get_ticks_msec() - begun < seconds * 1000.0:
		clock += 1
		var m: Machine = main.hunts.nearest(p.position) if p.vitals.alive else null
		if m == null:
			await step()
			continue
		var to := m.centre() - p.eye()
		var d := Vector2(to.x, to.z).length()
		var yaw := atan2(-to.x, -to.z)
		var move := Vector2(0, 1)
		var buttons := PlayerCommand.SPRINT
		if m.state == Machine.State.ATTACK and d < 14.0 and clock % 40 < 2:
			move = Vector2(1, 0)
			buttons = PlayerCommand.DODGE
		elif m.stunned() and d < 5.0:
			buttons = PlayerCommand.MELEE if clock % 14 < 2 else 0
		elif d < 34.0:
			move = Vector2(sin(clock * 0.012), -0.6 if d < 9.0 else 0.0)
			buttons = PlayerCommand.AIM | (0 if p.arms.draw >= 1.0 or p.arms._wait > 0.0 else PlayerCommand.FIRE)
		stuck = stuck + 1 if move.y > 0.5 and Vector2(p.velocity.x, p.velocity.z).length() < 1.5 else maxi(stuck - 1, 0)
		if stuck > 30:
			yaw += 1.4 * (1 if (clock / 240) % 2 == 0 else -1)
		await step(move, buttons, yaw, atan2(to.y, d), (1 + randi() % 5) if p.arms.count() == 0 else 0)


func _host() -> void:
	var guests := int(args[2])
	check(s.host("Test room", 4, int(args[1])) == OK, "opens a room")
	check(await until(func() -> bool: return s.roster.values().filter(func(r: Dictionary) -> bool: return not r.get("bot", false)).size() == guests + 1, 25.0), "%d friends arrive" % guests)
	s.arena.adopt({"mode": OS.get_environment("DUEL_MODE") if OS.has_environment("DUEL_MODE") else "free", "goal": 3, "minutes": 2, "zone": "fast", "bots": 1})
	s.arena.seat_bots()
	if args[3] == "duel":
		main.hunt("duel", OS.get_environment("DUEL_MAP") if OS.has_environment("DUEL_MAP") else "summit")
	else:
		main.hunt(args[3])
	await get_tree().process_frame
	await get_tree().process_frame
	await until(func() -> bool: return main.world.map in [Hunts.LIST[args[3]].map, OS.get_environment("DUEL_MAP") if OS.has_environment("DUEL_MAP") else "summit"] and main.hunts.running, 20.0)
	p = main.player
	p.controlled = false
	check(await until(func() -> bool: return s.bodies.values().filter(func(b: Player) -> bool: return not s.arena.bots.values().any(func(r: Rival) -> bool: return r.me == b)).size() == guests, 25.0), "their hunters stand in the world")
	for i in 600: # let them run, slide, jump and glide undisturbed
		for b: Player in s.bodies.values():
			b.ward = maxf(b.ward, 3.0)
		await step()
	check(s.bodies.values().any(func(b: Player) -> bool: return b.position.distance_to(p.position) > 12.0), "the host sees a friend move")
	await _fight(LIMIT)
	if args[3] == "duel":
		_check_duel()
	else:
		check(_end.get("won", false), "the hunt is won together: %d felled in %.0f s" % [main.hunts.kills, main.hunts.elapsed])
		check(s.score.values().filter(func(x: Dictionary) -> bool: return x.damage > 30.0).size() >= 2, "more than one hunter's arrows counted")
	print("  table ", s.table())
	await wait(4.0)
	s.close()
	await wait(0.5)


func _guest() -> void:
	var port := int(args[1])
	var address := "127.0.0.1"
	if args[1] == "find":
		s.lan.search(true)
		check(await until(func() -> bool: return s.lan.rooms.size() > 0, 12.0), "finds the room by itself")
		if s.lan.rooms.is_empty():
			return
		var r: Dictionary = s.lan.rooms.values()[0]
		check(r.name == "Test room" and r.host == "Host" and r.max == 4, "and reads its name, host and size (%s, %d ms)" % [r.address, r.ping])
		address = r.address
		port = r.port
		s.lan.search(false)
	else:
		await wait(2.0)
	check(s.join(address, port) == OK and await until(func() -> bool: return s.me > 1, 10.0), "joins as hunter %d" % s.me)
	check(await until(func() -> bool: return s.hunt != "" and main.world.map == s.map and main.hunts.running, 45.0), "is taken to the hunt")
	p = main.player
	p.controlled = false
	check(await until(func() -> bool: return s.bodies.size() >= 1 and (s.dueling() or main.combat.machines.size() > 0), 10.0), "sees %d friends and %d machines" % [s.bodies.size(), main.combat.machines.size()])
	# Every way of moving, while measuring how far the host disagrees.
	s.snaps = 0
	s.compared = 0
	var worst := 0.0
	var sum := 0.0
	var yaw := main.spawn_yaw()
	var walked := 0.0
	var last := p.position
	for i in 480:
		var b := 0
		if i < 200:
			b = PlayerCommand.SPRINT
		if i in [120, 121]:
			b |= PlayerCommand.CROUCH
		if i in [215, 216, 232, 233]:
			b |= PlayerCommand.JUMP
		if i in [430, 431]:
			b |= PlayerCommand.DODGE
		await step(Vector2(0, 1), b, yaw + sin(i * 0.02) * 0.4)
		walked += p.position.distance_to(last) if p.position.distance_to(last) < 2.0 else 0.0 # a jump by correction is not walking
		last = p.position
		worst = maxf(worst, s.correction)
		sum += s.correction
	check(walked > 35.0, "runs, slides, leaps and glides %.0f m" % walked)
	check(s.compared > 120 and sum / 480.0 < 0.12 and s.snaps <= 1, "over %d comparisons the host agrees to within %.3f m on average, %.2f m at worst, %d jumps, ping %d ms" % [s.compared, sum / 480.0, worst, s.snaps, s.lan.ping()])
	if args.size() > 3 and args[3] == "drop": # pull the plug without a goodbye
		var pulled := Time.get_ticks_msec()
		var log := func(what: String) -> void: print("    %.1f s after the cut: %s" % [(Time.get_ticks_msec() - pulled) / 1000.0, what])
		s.lan.connected.connect(log.bind("connected"))
		s.lan.failed.connect(log.bind("failed"))
		s.wavering.connect(func(on: bool) -> void: log.call("wavering" if on else "welcome"))
		s.lan.close()
		s._on_failed()
		s._reports.clear() # only fresh ones count
		check(await until(func() -> bool: return s.lan.active and s._reports.size() >= 2 and main.hunts.running and s.bodies.size() >= 1, 20.0), "comes back after losing the connection")
		log.call("playing: reports %d running %s bodies %d trip %d hunt %s offset %.1f clock %.1f pos %s" % [s._reports.size(), main.hunts.running, s.bodies.size(), s.trip, s.hunt, s._offset, s._clock, main.player.position])
		p = main.player
		p.controlled = false
	await _fight(LIMIT)
	if s.dueling():
		_check_duel()
	else:
		check(not _end.is_empty() and _end.won, "hears that the hunt is won (%d felled)" % main.hunts.kills)
	check(main._table.size() >= 2, "and sees everyone's result")
	check(main.hunts.record.xp > 0, "keeps the experience (%d)" % main.hunts.record.xp)
	check(await until(func() -> bool: return not s.on(), 15.0), "is told when the host closes the game")


var _found := 0


func _check_duel() -> void:
	check(not _end.is_empty(), "the duel ends after %.0f s" % main.hunts.elapsed)
	check(main.combat.machines.is_empty() and main.combat.born == 0, "no machine ever appeared")
	check(main._table.size() >= 2 and (main._table[0][6] >= s.arena.rules.goal or s.arena.team_points(main._table[0][5]) >= s.arena.rules.goal or main.hunts.elapsed >= 118.0), "the winner is %s with %d" % [main._table[0][0], main._table[0][2]] if main._table.size() else "no table")
	check(_end.get("won", false) == (main._table.size() > 0 and (main._table[0][4] == s.me or (s.arena.mode() == "teams" and main._table[0][5] == s.sides.get(s.me, 0)))), "this hunter %s" % ("won" if _end.get("won", false) else "did not win"))
	check(main.hunts.record.duels == 1, "the duel is on record")
	print("  %s cloaks %d scans %d caches %d" % [Session.my_name(), Sounds.played.get("focus", 0), main.hud.revealed.size(), _found])


## Seeks the nearest rival, using everything a person would.
func _brawl(seconds: float) -> void:
	var clock := 0
	var stuck := 0
	var begun := Time.get_ticks_msec()
	var full := 0
	while _end.is_empty() and s.on() and Time.get_ticks_msec() - begun < seconds * 1000.0:
		clock += 1
		var foe: Player
		for b: Player in s.bodies.values():
			if b.vitals.alive and b.ward <= 0.0 and (foe == null or b.position.distance_to(p.position) < foe.position.distance_to(p.position)):
				foe = b
		if foe == null or not p.vitals.alive:
			await step()
			continue
		var to := foe.global_position + Vector3.UP * 1.1 + foe.velocity * clampf(foe.position.distance_to(p.position) / 70.0, 0.0, 0.5) - p.eye()
		var d := Vector2(to.x, to.z).length()
		var yaw := atan2(-to.x, -to.z)
		var move := Vector2(0, 1)
		var buttons := PlayerCommand.SPRINT
		if clock % 700 == 100:
			buttons |= PlayerCommand.FOCUS
		elif clock % 500 == 300:
			buttons |= PlayerCommand.INTERACT
		if d < 2.6:
			buttons = PlayerCommand.MELEE if clock % 14 < 2 else 0
		elif d < 32.0:
			move = Vector2(sin(clock * 0.02), 0.3)
			full = full + 1 if p.arms.draw >= 1.0 else 0
			buttons = PlayerCommand.AIM | (0 if full > 8 or p.arms._wait > 0.0 else PlayerCommand.FIRE)
			if clock % 240 < 2:
				buttons = PlayerCommand.DODGE
		stuck = stuck + 1 if move.y > 0.5 and Vector2(p.velocity.x, p.velocity.z).length() < 1.5 else maxi(stuck - 1, 0)
		if stuck > 30:
			yaw += 1.4 * (1 if (clock / 240) % 2 == 0 else -1)
		var had := p.power
		await step(move, buttons, yaw, atan2(to.y, d), 1 + randi() % 5 if clock % 400 == 0 or p.arms.count() == 0 else 0)
		_found += int(p.power > had + 0.2)
