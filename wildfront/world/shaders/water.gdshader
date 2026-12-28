shader_type spatial;
render_mode blend_mix, cull_disabled, specular_schlick_ggx;
// Depth comes from the terrain heightmap, so no scene depth read is needed;
// that read is costly on tile-based mobile GPUs.
uniform sampler2D height_map : filter_linear, repeat_disable;
uniform float world_size = 512.0;
varying vec3 wp;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float waves(vec2 p) {
	return vnoise(p * 0.55 + TIME * vec2(0.22, 0.31)) * 0.5 + vnoise(p * 1.5 - TIME * vec2(0.35, 0.2)) * 0.3
		+ vnoise(p * 3.7 + TIME * vec2(0.5, -0.4)) * 0.2;
}
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }

void fragment() {
	float depth = wp.y - texture(height_map, wp.xz / world_size + 0.5).r;
	float e = 0.12;
	float h = waves(wp.xz);
	float s = 0.055 * (1.0 - smoothstep(60.0, 260.0, length(VERTEX)));
	vec3 n = normalize(vec3((h - waves(wp.xz + vec2(e, 0.0))) / e * s, 1.0, (h - waves(wp.xz + vec2(0.0, e))) / e * s));
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 4.0);
	float foam = smoothstep(0.35, 0.0, depth + (h - 0.5) * 0.35) * smoothstep(0.42, 0.6, vnoise(wp.xz * 2.4 + TIME * 0.4));
	ALBEDO = mix(mix(vec3(0.07, 0.17, 0.15), vec3(0.012, 0.05, 0.06), smoothstep(0.2, 4.0, depth)), vec3(0.75), foam * 0.7);
	ALPHA = clamp(mix(smoothstep(0.0, 2.2, depth) * 0.86 + 0.12, 1.0, fres) + foam * 0.5, 0.0, 1.0) * smoothstep(0.0, 0.08, depth);
	ROUGHNESS = mix(0.07, 0.6, foam);
	SPECULAR = 0.6;
}
