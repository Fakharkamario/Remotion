class_name Vitals
extends RefCounted
## Health and armor of one fighter.

signal hurt(amount: float, part: String, from: Vector3, by: Object)
signal died(by: Player, part: String)
signal healed

const MAX := 100.0
const ARMOR_SHARE := 0.55 # what armor soaks up while it lasts

var health := MAX
var armor := 0.0
var alive := true
var last_hurt := 99.0 # seconds ago


func tick(delta: float) -> void:
	last_hurt += delta


func damage(amount: float, part := "torso", from := Vector3.INF, by: Object = null) -> void:
	if not alive or amount <= 0.0:
		return
	var soaked := minf(armor, amount * ARMOR_SHARE)
	armor -= soaked
	health = maxf(health - (amount - soaked), 0.0)
	last_hurt = 0.0
	hurt.emit(amount, part, from, by)
	if health <= 0.0:
		alive = false
		died.emit(by, part)


func heal(amount: float) -> void:
	if alive:
		health = minf(health + amount, MAX)
		healed.emit()


func revive() -> void:
	health = MAX
	alive = true
	last_hurt = 99.0
