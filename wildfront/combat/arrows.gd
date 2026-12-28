class_name Arrows
extends RefCounted
## Kinds of arrow. `tear` knocks parts loose; `build` fills an element's gauge.

const ORDER := ["hunter", "frost", "ember", "volt", "breaker"]
const LIST := {
	"hunter": {"name": "Hunter", "damage": 34.0, "tear": 26.0, "element": "", "build": 0.0, "max": 60, "color": Color(1.0, 0.86, 0.62), "craft": 0},
	"frost": {"name": "Frost", "damage": 16.0, "tear": 8.0, "element": "frost", "build": 34.0, "max": 24, "color": Color(0.35, 0.80, 1.0), "craft": 0},
	"ember": {"name": "Ember", "damage": 18.0, "tear": 10.0, "element": "burn", "build": 34.0, "max": 24, "color": Color(1.0, 0.42, 0.10), "craft": 0},
	"volt": {"name": "Volt", "damage": 14.0, "tear": 8.0, "element": "shock", "build": 32.0, "max": 24, "color": Color(0.62, 0.36, 1.0), "craft": 0},
	"breaker": {"name": "Breaker", "damage": 12.0, "tear": 150.0, "element": "", "build": 0.0, "max": 12, "color": Color(0.90, 1.0, 0.85), "craft": 0},
}
const SPEED := Vector2(34.0, 88.0) # weakest and fullest draw
const GRAVITY := 7.5
