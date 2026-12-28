class_name PlayerCommand
extends RefCounted
## One tick of player intent. The motor consumes only this, so the same code can
## later run from local input, on the LAN host, or during prediction replay.

enum { JUMP = 1, CROUCH = 2, SPRINT = 4, DODGE = 8, AIM = 16, FIRE = 32, FOCUS = 64, HEAL = 128,
		BOMB = 256, MELEE = 512, INTERACT = 1024, FLY = 2048, RIDE = 4096 }
const SIZE := 13
const EMOTES := 11 # slots from here on are emotes, not arrows

var tick := 0
var move := Vector2.ZERO # x = right, y = forward
var yaw := 0.0
var pitch := 0.0
var buttons := 0
var slot := 0 # 0 = keep, 1.. = nock that kind of arrow


func has(button: int) -> bool:
	return buttons & button != 0


func encode() -> PackedByteArray:
	var b := PackedByteArray()
	b.resize(SIZE)
	b.encode_u32(0, tick)
	b.encode_s8(4, roundi(clampf(move.x, -1, 1) * 127))
	b.encode_s8(5, roundi(clampf(move.y, -1, 1) * 127))
	b.encode_u16(6, roundi(fposmod(yaw, TAU) / TAU * 65535.0))
	b.encode_s16(8, roundi(clampf(pitch, -PI / 2, PI / 2) / (PI / 2) * 32767.0))
	b.encode_u16(10, buttons)
	b.encode_u8(12, slot)
	return b


## Returns null for malformed packets; peers are not trusted.
static func decode(b: PackedByteArray) -> PlayerCommand:
	if b.size() != SIZE:
		return null
	var c := PlayerCommand.new()
	c.tick = b.decode_u32(0)
	c.move = (Vector2(b.decode_s8(4), b.decode_s8(5)) / 127.0).limit_length(1.0)
	c.yaw = b.decode_u16(6) / 65535.0 * TAU
	c.pitch = b.decode_s16(8) / 32767.0 * PI / 2
	c.buttons = b.decode_u16(10)
	c.slot = b.decode_u8(12)
	return c
