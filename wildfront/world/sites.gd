class_name Sites
extends Node3D
## Builds the landmarks and reports where loot and enemies belong.

var field: TerrainField
var loot: Array[Vector3] = []
var camps: Array[Dictionary] = [] # {at, radius, name}
var concrete := Scans.surface("ground/concrete", 0.28, 0.85, Color(0.80, 0.79, 0.74))
var cracked := Scans.surface("ground/cracked", 0.22, 1.0, Color(0.92, 0.90, 0.84))
var brick := Scans.surface("ground/blocks", 0.30, 0.8, Color(0.95, 0.88, 0.78))
var rust := Scans.surface("ground/rust", 0.5, 0.15, Color(0.62, 0.55, 0.50), 0.3)
var iron := Scans.surface("ground/corrugated", 0.5, 0.25, Color(0.55, 0.62, 0.60), 0.2)
var panel := Scans.surface("ground/greenmetal", 0.35, 0.3, Color(0.75, 0.8, 0.75), 0.25)
var asphalt := Scans.surface("ground/asphalt", 0.25, 0.75, Color(0.75, 0.75, 0.73))
var hull := Scans.surface("ground/plate", 0.4, 0.45, Color(1.25, 1.25, 1.18), 0.35)
var glow := StandardMaterial3D.new()


func build(source: TerrainField) -> void:
	field = source
	glow.albedo_color = Color(0.2, 0.7, 0.8)
	glow.emission_enabled = true
	glow.emission = Color(0.25, 0.85, 1.0)
	glow.emission_energy_multiplier = 3.0
	_city()
	_outpost()
	_lab()
	_temple()
	_camp()
	_overlook()
	for id in field.places:
		camps.append({"at": field.places[id].at, "radius": field.places[id].radius, "name": id})


func _place(kit: Kit, at: Vector3) -> void:
	var node := kit.finish()
	node.position = at
	add_child(node)


func _loot(origin: Vector3, local: Vector3) -> void:
	loot.append(origin + local)


func _city() -> void:
	var c: Vector3 = field.places.city.at
	var rng := RandomNumberGenerator.new()
	rng.seed = 31
	var n := 0
	for gx in range(-2, 3):
		for gz in range(-2, 3):
			if gx == 0 or gz == 0: # two avenues cross at the plaza
				continue
			var at := c + Vector3(gx * 33.0 - signf(gx) * 9.0, 0, gz * 32.0 - signf(gz) * 9.0)
			at += Vector3(rng.randf_range(-3, 3), 0, rng.randf_range(-3, 3))
			at.y = field.height(at.x, at.z) - 0.2
			var floors := rng.randi_range(2, 4) if absi(gx) + absi(gz) > 3 else rng.randi_range(4, 7)
			_building(at, 100 + n, rng.randi_range(3, 4), rng.randi_range(2, 3), floors, rng.randf_range(0.25, 0.6))
			n += 1
	var kit := Kit.new(9)
	for i in 26: # broken road slabs along the avenues
		var t := -84.0 + i * 6.6
		for lane in [Vector3(t, 0, 0), Vector3(0, 0, t)]:
			var p: Vector3 = c + lane + Vector3(rng.randf_range(-0.4, 0.4), 0, rng.randf_range(-0.4, 0.4))
			if rng.randf() < 0.82:
				var y := field.height(p.x, p.z) - c.y - 0.05
				kit.block(asphalt, Vector3(p.x - c.x, y, p.z - c.z), Vector3(6.4, 0.3, 6.4), Vector3(rng.randfn() * 0.015, 0, rng.randfn() * 0.015))
	for i in 15:
		var along := rng.randf_range(-78, 78)
		var side := rng.randf_range(-4.2, 4.2)
		var p := Vector3(along, 0, side) if i % 2 else Vector3(side, 0, along)
		p.y = field.height(c.x + p.x, c.z + p.z) - c.y + 0.1
		if i < 9:
			kit.scan("props/car", p, rng.randf() * TAU, 1.05, 0.9)
		else:
			kit.scan("props/barrier", p, rng.randf() * TAU, 1.25, 0.5)
	for i in 8:
		var p := Vector3(rng.randf_range(-60, 60), 0, rng.randf_range(-60, 60))
		p.y = field.height(c.x + p.x, c.z + p.z) - c.y
		kit.scan("rocks/roots", p, rng.randf() * TAU, 1.4, 0.8, "", Vector3.ZERO, false)
	_place(kit, c)


## A concrete frame whose upper floors have partly fallen in.
func _building(at: Vector3, seed_value: int, bays: int, deep: int, floors: int, damage: float) -> void:
	var kit := Kit.new(seed_value)
	var rng := kit.rng
	var bay := 4.6
	var tall := 3.5
	var w := bays * bay
	var d := deep * bay
	var skin: Material = brick if seed_value % 3 == 0 else concrete
	var corner := Vector2(rng.randf_range(0, w), rng.randf_range(0, d)) # collapse spreads from here
	var alive := func(x: float, z: float, f: float) -> bool:
		var reach := Vector2(x, z).distance_to(corner) / Vector2(w, d).length()
		return f / floors < 1.25 - damage * 1.7 + reach * 1.5
	kit.block(cracked, Vector3(w / 2, -0.6, d / 2), Vector3(w + 1.6, 1.8, d + 1.6))
	for f in floors:
		var y := 0.3 + f * tall
		for i in bays + 1:
			for j in deep + 1:
				if alive.call(i * bay, j * bay, f + 0.4):
					kit.block(concrete, Vector3(i * bay, y + tall / 2, j * bay), Vector3(0.55, tall, 0.55))
				elif alive.call(i * bay, j * bay, f - 0.3):
					var stub := rng.randf_range(0.6, 2.4)
					kit.block(concrete, Vector3(i * bay, y + stub / 2, j * bay), Vector3(0.55, stub, 0.55))
					for r in 3:
						kit.block(rust, Vector3(i * bay + rng.randf_range(-0.2, 0.2), y + stub + 0.35, j * bay + rng.randf_range(-0.2, 0.2)), Vector3(0.035, 0.9, 0.035), Vector3(rng.randfn() * 0.25, 0, rng.randfn() * 0.25), false)
		for i in bays:
			for j in deep:
				var mid := Vector3((i + 0.5) * bay, y + tall, (j + 0.5) * bay)
				var stairwell := i == 0 and j == 0
				if alive.call(mid.x, mid.z, f + 0.7):
					if not stairwell:
						kit.block(cracked, mid, Vector3(bay + 0.02, 0.32, bay + 0.02))
				elif alive.call(mid.x, mid.z, f + 0.1) and not stairwell:
					kit.block(cracked, mid + Vector3(0, -1.1, 0), Vector3(bay * 0.9, 0.3, bay * 0.9), Vector3(rng.randf_range(-0.45, 0.45), 0, rng.randf_range(-0.45, 0.45)))
				if stairwell and alive.call(mid.x, mid.z, f + 0.7) and f < floors - 1:
					kit.block(cracked, Vector3(mid.x, y + tall / 2, mid.z), Vector3(1.8, 0.25, 5.6), Vector3(-0.66 if f % 2 else 0.66, 0, 0))
		for side in 4:
			var count := bays if side < 2 else deep
			for i in count:
				var along := (i + 0.5) * bay
				var pos := Vector3(along, 0, 0.0 if side == 0 else d) if side < 2 else Vector3(0.0 if side == 2 else w, 0, along)
				if not alive.call(pos.x, pos.z, f + 0.8) or rng.randf() < 0.14 or (f == 0 and i == count / 2 and side < 2):
					continue
				var flat := side < 2
				var span := bay - 0.55
				var size := func(l: float, h: float) -> Vector3: return Vector3(l, h, 0.28) if flat else Vector3(0.28, h, l)
				var shift := func(l: float) -> Vector3: return Vector3(l, 0, 0) if flat else Vector3(0, 0, l)
				kit.block(skin, pos + Vector3(0, y + 0.5, 0), size.call(span, 1.0)) # sill, vaultable
				kit.block(skin, pos + Vector3(0, y + tall - 0.35, 0), size.call(span, 0.7))
				kit.block(skin, pos + shift.call(-span / 2 + 0.4) + Vector3(0, y + 1.9, 0), size.call(0.8, 1.9))
				if rng.randf() < 0.8:
					kit.block(skin, pos + shift.call(span / 2 - 0.4) + Vector3(0, y + 1.9, 0), size.call(0.8, 1.9))
				if rng.randf() < 0.35:
					kit.block(rust, pos + Vector3(0, y + 1.9, 0), size.call(0.06, 1.8), Vector3.ZERO, false)
				if f > 0 and rng.randf() < 0.62:
					var out := Vector3(0, 0, -1 if side == 0 else 1) if flat else Vector3(-1 if side == 2 else 1, 0, 0)
					var half: Vector3 = shift.call(bay / 2)
					kit.vines(pos + out * 0.16 - half + Vector3(0, y + 1.0, 0), pos + out * 0.16 + half + Vector3(0, y + 1.0, 0), out, rng.randf_range(2.0, 6.5), 1.1)
	for i in 7 + int(damage * 8): # rubble gathers under the collapsed corner
		var a := rng.randf() * TAU
		var p := Vector3(corner.x, 0.2, corner.y) + Vector3(cos(a), 0, sin(a)) * rng.randf_range(0.5, 5.0)
		if i % 3 == 0:
			kit.scan("rocks/mossy", p, a, rng.randf_range(0.4, 0.9), 0.7, "P%d" % (i % 6))
		else:
			kit.block(cracked, p, Vector3(rng.randf_range(0.5, 1.9), rng.randf_range(0.25, 0.6), rng.randf_range(0.4, 1.4)), Vector3(rng.randfn() * 0.4, a, rng.randfn() * 0.4))
	_place(kit, at - Vector3(w / 2, 0, d / 2))
	_loot(at - Vector3(w / 2, 0, d / 2), Vector3(bay * 1.5, 0.45, bay * 1.4))
	if floors > 2 and alive.call(bay * 1.5, bay * 0.5, 1.8):
		_loot(at - Vector3(w / 2, 0, d / 2), Vector3(bay * 1.5, 0.3 + tall + 0.25, bay * 0.6))


func _outpost() -> void:
	var c: Vector3 = field.places.outpost.at
	var kit := Kit.new(44)
	var rng := kit.rng
	var ground := func(x: float, z: float) -> float: return field.height(c.x + x, c.z + z) - c.y
	for i in 22: # perimeter of barriers with two gates
		var a := i * TAU / 22.0
		if i % 11 > 1:
			var p := Vector3(cos(a), 0, sin(a)) * 33.0
			p.y = ground.call(p.x, p.z)
			for k in [-1, 0, 1]:
				kit.scan("props/barrier", p + Vector3(-sin(a), 0, cos(a)) * 2.0 * k, -a + PI / 2, 1.3, 0.25)
	for s in [[-14, -8, 0.2, iron], [-9, -16, 1.4, rust], [15, 8, -0.3, panel], [12, -14, 0.9, iron], [-15, 13, 1.7, panel]]:
		var y: float = ground.call(s[0], s[1])
		_container(kit, Vector3(s[0], y, s[1]), s[2], s[3])
		_loot(c, Vector3(s[0], y + 0.15, s[1]))
	for s in [Vector2(-24, 2), Vector2(22, -12)]: # watchtowers
		var y: float = ground.call(s.x, s.y)
		for q in [Vector2(-1.5, -1.5), Vector2(1.5, -1.5), Vector2(1.5, 1.5), Vector2(-1.5, 1.5)]:
			kit.block(rust, Vector3(s.x + q.x, y + 3.2, s.y + q.y), Vector3(0.2, 6.6, 0.2))
		kit.block(iron, Vector3(s.x, y + 6.4, s.y), Vector3(4.2, 0.18, 4.2))
		kit.block(iron, Vector3(s.x, y + 9.2, s.y), Vector3(4.8, 0.12, 4.8), Vector3(0.08, 0, 0))
		for q in [Vector2(-1.9, -1.9), Vector2(1.9, -1.9), Vector2(1.9, 1.9), Vector2(-1.9, 1.9)]:
			kit.block(rust, Vector3(s.x + q.x, y + 7.8, s.y + q.y), Vector3(0.1, 2.8, 0.1), Vector3.ZERO, false)
		for e in [[0, -2.05, 4.2, 0.08], [0, 2.05, 4.2, 0.08], [-2.05, 0, 0.08, 4.2]]:
			kit.block(panel, Vector3(s.x + e[0], y + 7.0, s.y + e[1]), Vector3(e[2], 1.05, e[3]))
		kit.block(rust, Vector3(s.x + 4.6, y + 3.1, s.y), Vector3(8.6, 0.16, 1.2), Vector3(0, 0, -0.83))
		_loot(c, Vector3(s.x - 1, y + 6.55, s.y))
	for i in 9:
		var p := Vector3(rng.randf_range(-20, 20), 0, rng.randf_range(-20, 20))
		p.y = ground.call(p.x, p.z)
		kit.scan(["props/crate", "props/generator", "props/barrel"][i % 3], p, rng.randf() * TAU, [1.3, 1.6, 1.0][i % 3], 0.1)
	_place(kit, c)


func _container(kit: Kit, at: Vector3, yaw: float, skin: Material) -> void:
	var b := Basis(Vector3.UP, yaw)
	for part in [[Vector3(0, 0.08, 0), Vector3(6.0, 0.16, 2.4)], [Vector3(0, 2.5, 0), Vector3(6.0, 0.1, 2.4)],
			[Vector3(0, 1.3, -1.17), Vector3(6.0, 2.4, 0.07)], [Vector3(0, 1.3, 1.17), Vector3(6.0, 2.4, 0.07)], [Vector3(-2.97, 1.3, 0), Vector3(0.07, 2.4, 2.4)]]:
		kit.block(skin, at + b * part[0], part[1], Vector3(0, yaw, 0))
	for x in [-2.95, 2.95]:
		for z in [-1.15, 1.15]:
			kit.block(rust, at + b * Vector3(x, 1.3, z), Vector3(0.16, 2.56, 0.16), Vector3(0, yaw, 0), false)
	kit.block(skin, at + b * Vector3(3.5, 1.3, 1.45), Vector3(1.2, 2.4, 0.07), Vector3(0, yaw + 0.5, 0))


func _lab() -> void:
	var c: Vector3 = field.places.lab.at
	var kit := Kit.new(71)
	kit.block(cracked, Vector3(0, -0.5, 0), Vector3(46, 1.3, 30))
	# A great broken ring: the array that once listened to the sky.
	for i in 34:
		var a := -0.35 + i * (PI + 0.35) / 33.0
		if i in [21, 22, 23]:
			continue
		var r := 19.0
		var p := Vector3(cos(a) * r, 2.0 + sin(a) * r, -6)
		kit.block(hull, p, Vector3(2.2, 1.95, 3.2), Vector3(0, 0, a))
		kit.block(panel, p - Vector3(cos(a), sin(a), 0) * 1.25, Vector3(0.5, 1.7, 1.6), Vector3(0, 0, a), false)
		if i % 2 == 0 and i < 20:
			kit.block(glow, p + Vector3(0, 0, 1.63) , Vector3(0.12, 1.2, 0.06), Vector3(0, 0, a), false)
		if i in [6, 8, 12, 15, 26, 28]:
			kit.vines(p + Vector3(-1.4, -0.9, 1.65), p + Vector3(1.4, -0.9, 1.65), Vector3.BACK, 6.0, 1.3)
	for x in [-19.0, 19.0]:
		kit.block(concrete, Vector3(x, 1.2, -6), Vector3(5.5, 4.0, 7.0))
	# Low control wing, half open to the weather.
	for i in 5:
		var x := -13.0 + i * 6.5
		kit.block(hull, Vector3(x, 1.8, 10), Vector3(0.6, 3.6, 0.8))
		kit.block(hull, Vector3(x, 1.8, 3), Vector3(0.6, 3.6, 0.8))
		if i < 4:
			if i != 2:
				kit.block(hull, Vector3(x + 3.25, 3.75, 6.5), Vector3(6.6, 0.35, 8.0))
				kit.vines(Vector3(x, 3.9, 10.55), Vector3(x + 6.5, 3.9, 10.55), Vector3.BACK, 2.6, 1.4)
			else:
				kit.block(hull, Vector3(x + 3.25, 1.9, 6.0), Vector3(6.4, 0.35, 7.6), Vector3(0.42, 0, 0.1))
			if i % 2 == 0:
				kit.block(hull, Vector3(x + 3.25, 0.75, 10), Vector3(5.9, 1.2, 0.3))
			kit.block(hull, Vector3(x + 3.25, 1.8, 3), Vector3(5.9, 3.5, 0.25))
			kit.block(glow, Vector3(x + 3.25, 2.6, 3.16), Vector3(4.0, 0.05, 0.05), Vector3.ZERO, false)
	for i in 5:
		kit.block(hull, Vector3(-9.0 + i * 4.4, 0.75, 6.6), Vector3(1.1, 1.3, 2.0))
		_loot(c, Vector3(-9.0 + i * 4.4 + 1.6, 0.25, 6.0))
	for i in 7:
		var a := kit.rng.randf() * TAU
		kit.scan("rocks/mossy", Vector3(12 + cos(a) * 6, 0.1, -3 + sin(a) * 4), a, 0.6, 0.9, "P%d" % (i % 6))
	_place(kit, c)


func _temple() -> void:
	var c: Vector3 = field.places.temple.at
	var kit := Kit.new(55)
	var rng := kit.rng
	var stone := Scans.surface("ground/blocks", 0.36, 1.0, Color(0.95, 0.84, 0.70))
	for s in 4:
		kit.block(stone, Vector3(0, -0.6 + s * 0.42, 0), Vector3(30 - s * 2.4, 0.9, 40 - s * 2.4))
	for i in 7:
		for x in [-9.0, 9.0]:
			var h: float = [6.4, 6.4, 2.2, 6.4, 4.1, 6.4, 1.2][(i * 3 + int(x > 0) * 2) % 7]
			for seg in ceili(h / 1.3):
				kit.block(stone, Vector3(x + rng.randf_range(-0.05, 0.05), 1.1 + seg * 1.3 + 0.65, -15 + i * 5.0), Vector3(1.35, 1.28, 1.35), Vector3(0, rng.randf_range(-0.05, 0.05), 0))
			if h > 6 and i in [0, 4]:
				kit.block(stone, Vector3(x, 8.0, -15 + i * 5.0 + 2.5), Vector3(1.7, 1.0, 6.6))
				kit.vines(Vector3(x + signf(x) * 0.9, 8.3, -15 + i * 5.0 - 0.7), Vector3(x + signf(x) * 0.9, 8.3, -9.5 + i * 5.0), Vector3(signf(x), 0, 0), 5.0, 1.4)
	kit.block(stone, Vector3(0, 2.9, -16.5), Vector3(9.0, 3.6, 2.0))
	kit.block(stone, Vector3(0, 1.6, -11.5), Vector3(3.4, 1.1, 1.8))
	_loot(c, Vector3(0, 2.2, -11.5))
	_loot(c, Vector3(5, 1.2, 8))
	for i in 9:
		kit.block(stone, Vector3(rng.randf_range(-13, 13), 1.3, rng.randf_range(-12, 17)), Vector3(1.3, 1.2, rng.randf_range(1.2, 2.6)), Vector3(rng.randfn() * 0.3, rng.randf() * TAU, rng.randfn() * 0.3))
	_place(kit, c)


func _camp() -> void:
	var c: Vector3 = field.places.camp.at
	var kit := Kit.new(12)
	for i in 6:
		var a := i * 1.05 + 0.3
		var p := Vector3(cos(a) * 9, 0, sin(a) * 9)
		p.y = field.height(c.x + p.x, c.z + p.z) - c.y
		kit.scan(["props/crate", "props/barrier", "rocks/boulder_a"][i % 3], p, -a, [1.2, 1.3, 1.1][i % 3], 0.4)
	_container(kit, Vector3(-3, 0, -5), 0.4, rust)
	_loot(c, Vector3(-3, 0.2, -5))
	_loot(c, Vector3(5, 0.3, 4))
	_place(kit, c)


## A fallen relay by the starting glade: first cover, first loot, first view.
func _overlook() -> void:
	var c := field.ground(field.spawn + Vector2(17, 9))
	var kit := Kit.new(3)
	kit.block(hull, Vector3(0, 1.2, 0), Vector3(2.4, 2.4, 9.0), Vector3(0.12, 0.5, 0.22))
	kit.block(panel, Vector3(1.8, 0.9, -4.6), Vector3(3.2, 1.9, 0.5), Vector3(0.3, 0.9, 0.1))
	kit.vines(Vector3(-1.9, 2.4, -3.4), Vector3(1.6, 2.5, 3.6), Vector3(-0.85, 0, 0.45), 2.2, 1.6)
	kit.scan("rocks/roots", Vector3(-1.5, -0.2, 2.6), 0.6, 1.0, 0.9, "", Vector3.ZERO, false)
	_place(kit, c)
	loot.append(field.ground(field.spawn + Vector2(8, -3)))
	loot.append(field.ground(field.spawn + Vector2(13, 12)))
