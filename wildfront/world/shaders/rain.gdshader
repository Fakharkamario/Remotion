shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled;
#include "look.gdshaderinc"
// Streaks wrap inside a box around the camera. Position is a pure function of
// time, so there is nothing to simulate; the depth test hides drops behind
// objects.
uniform vec3 box = vec3(22.0, 13.0, 22.0);
uniform vec3 fall = vec3(1.9, -9.0, 0.9);
uniform vec3 hero;
uniform float strength = 1.0;
varying float a;
void vertex() {
	vec3 seed = INSTANCE_CUSTOM.xyz;
	vec3 eye = CAMERA_POSITION_WORLD;
	float speed = 0.88 + 0.24 * INSTANCE_CUSTOM.w;
	vec3 p = eye + mod(seed * box + fall * speed * mist_dir.w - eye, box) - box * 0.5;
	float gust = 0.55 + 0.9 * mist_noise(p.xz * 0.16 + mist_dir.w * 0.35);
	vec3 dir = normalize(vec3(fall.x * gust, fall.y, fall.z * gust) + (seed - 0.5) * 0.9);
	vec3 side = normalize(cross(dir, p - eye));
	float d = distance(p, eye);
	float thick = 0.0045 + d * 0.0011; // about a pixel wide at any distance
	vec3 w = p + side * VERTEX.x * thick - dir * (VERTEX.y + 0.5) * mix(0.20, 0.55, seed.y * seed.z + 0.25);
	VERTEX = (inverse(MODEL_MATRIX) * vec4(w, 1.0)).xyz;
	// Keep a clear column in front of the character.
	float reach = distance(hero, eye);
	vec3 to = (hero - eye) / max(reach, 0.01);
	float off = length((p - eye) - to * dot(p - eye, to)) / max(dot(p - eye, to), 0.1) * reach;
	float cover = d < reach ? smoothstep(0.5, 1.5, off) : 1.0;
	a = strength * mix(0.12, 1.0, cover) * smoothstep(0.7, 2.0, d) * (1.0 - smoothstep(box.x * 0.36, box.x * 0.5, d)) * mix(0.66, 0.36, clamp(d / 10.0, 0.0, 1.0)) * mix(0.35, 1.15, INSTANCE_CUSTOM.w * INSTANCE_CUSTOM.w);
}
void fragment() {
	float x = 1.0 - abs(UV.x * 2.0 - 1.0);
	ALBEDO = mix(vec3(0.74, 0.80, 0.86), mist_glow.rgb * 1.6 + 0.25, 0.45);
	ALPHA = a * x * smoothstep(0.0, 0.3, UV.y) * smoothstep(1.0, 0.6, UV.y);
}
