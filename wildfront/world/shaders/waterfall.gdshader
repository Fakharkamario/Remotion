shader_type spatial;
render_mode blend_mix, cull_disabled, depth_draw_never, diffuse_lambert_wrap, specular_disabled;
#include "look.gdshaderinc"

uniform float speed = 1.0;
uniform float softness = 1.0;
float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
float vnoise(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void fragment() {
	float t = TIME * speed;
	// Water speeds up as it falls, so the pattern stretches with depth.
	float y = sqrt(UV.y + 0.02) * 9.0;
	float a = vnoise(vec2(UV.x * 26.0, y * 1.1 - t * 2.6)) * 0.55 + vnoise(vec2(UV.x * 61.0, y * 2.3 - t * 4.2)) * 0.30 + vnoise(vec2(UV.x * 9.0, y * 0.5 - t * 1.4)) * 0.35;
	float edge = smoothstep(0.0, 0.16, UV.x + (a - 0.6) * 0.10) * smoothstep(1.0, 0.84, UV.x - (a - 0.6) * 0.10);
	float body = smoothstep(0.30, 0.72, a + 0.18 * (1.0 - UV.y));
	ALBEDO = mix(vec3(0.42, 0.56, 0.58), vec3(0.95, 0.98, 1.0), smoothstep(0.45, 0.8, a));
	ALPHA = edge * mix(0.30, 0.95, body) * softness * smoothstep(1.0, 0.93, UV.y) ;
	BACKLIGHT = vec3(0.35);
	ROUGHNESS = 1.0;
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
