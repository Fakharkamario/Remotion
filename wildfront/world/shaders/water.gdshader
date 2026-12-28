shader_type spatial;
render_mode blend_mix, cull_disabled, specular_schlick_ggx, diffuse_burley;
#include "look.gdshaderinc"

// Depth comes from the height map, so there is no scene depth read (costly on
// tiled mobile GPUs).
uniform sampler2D height_map : filter_nearest, repeat_disable;
uniform float level = 0.0;
uniform float foam_boost = 0.0;
uniform vec2 fall = vec2(0.0);
const float SIZE = 1024.0;
varying vec3 wp;

float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
float vnoise(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float ground(vec2 xz) {
	vec2 g = clamp((xz + SIZE * 0.5) * 0.5, vec2(0.0), vec2(511.0)); ivec2 i = ivec2(g); vec2 f = fract(g);
	return mix(mix(texelFetch(height_map, i, 0).r, texelFetch(height_map, i + ivec2(1, 0), 0).r, f.x),
		mix(texelFetch(height_map, i + ivec2(0, 1), 0).r, texelFetch(height_map, i + ivec2(1, 1), 0).r, f.x), f.y);
}
float waves(vec2 p) {
	return vnoise(p * 0.42 + TIME * vec2(0.10, 0.34)) * 0.5 + vnoise(p * 1.25 + TIME * vec2(-0.25, 0.5)) * 0.32
		+ vnoise(p * 3.4 + TIME * vec2(0.5, 0.75)) * 0.18;
}
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }

void fragment() {
	float depth = wp.y - ground(wp.xz);
	if (depth < -0.05 || (level > 10.0 && depth > 5.0)) { discard; }
	float far = 1.0 - smoothstep(40.0, 260.0, length(VERTEX));
	float e = 0.14;
	float h = waves(wp.xz);
	vec2 grad = vec2(h - waves(wp.xz + vec2(e, 0.0)), h - waves(wp.xz + vec2(0.0, e))) / e;
	vec3 n = normalize(vec3(grad.x, 1.0, grad.y) * vec3(0.075 * far + 0.012, 1.0, 0.075 * far + 0.012));
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	float fres = 0.03 + 0.97 * pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 5.0);
	float near_fall = 1.0 - smoothstep(6.0, 30.0, distance(wp.xz, fall + vec2(0.0, 6.0)));
	float streak = vnoise(vec2(wp.x * 1.9, wp.z * 0.7 - TIME * 0.9)) * 0.6 + vnoise(wp.xz * 4.1 - TIME * vec2(0.2, 0.8)) * 0.4;
	float foam = smoothstep(0.55, 0.0, depth + (h - 0.5) * 0.5) * smoothstep(0.38, 0.62, streak);
	foam = clamp(foam + smoothstep(0.62 - near_fall * 0.5, 0.95 - near_fall * 0.35, streak) * near_fall + foam_boost * smoothstep(0.4, 0.7, streak), 0.0, 1.0);
	vec3 shallow = vec3(0.10, 0.25, 0.20); vec3 deep = vec3(0.008, 0.055, 0.065);
	ALBEDO = mix(mix(shallow, deep, smoothstep(0.1, 3.2, depth)), vec3(0.82, 0.87, 0.88), foam * 0.85);
	ALPHA = clamp(mix(0.18 + smoothstep(0.0, 2.4, depth) * 0.76, 1.0, fres) + foam * 0.6, 0.0, 1.0) * smoothstep(-0.02, 0.10, depth);
	ROUGHNESS = mix(0.06, 0.7, foam);
	SPECULAR = 0.55;
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
