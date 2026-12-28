shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"

// World-projected building material: grime runs down walls, moss sits on ledges.
uniform sampler2D color_map : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D detail_map : filter_linear_mipmap, repeat_enable;
uniform sampler2D moss_map : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D grime_map : source_color, filter_linear_mipmap, repeat_enable;
uniform vec3 tint : source_color = vec3(1.0);
uniform float tiling = 0.3;
uniform float moss = 0.6;
uniform float metal = 0.0;
varying vec3 wp;
varying vec3 wn;

void vertex() {
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	wn = normalize(mat3(MODEL_MATRIX) * NORMAL);
}

void fragment() {
	vec3 n = normalize(wn);
	vec3 a = abs(n);
	vec2 uv = a.y > max(a.x, a.z) ? wp.xz : (a.x > a.z ? vec2(wp.z, -wp.y) : vec2(wp.x, -wp.y));
	vec3 c = texture(color_map, uv * tiling).rgb * tint;
	vec3 d = texture(detail_map, uv * tiling).rgb;
	float wall = 1.0 - smoothstep(0.4, 0.8, a.y);
	float run = texture(grime_map, vec2(uv.x * 0.22, wp.y * 0.035)).r;
	c *= mix(1.0, 0.42 + 0.95 * run, wall * 0.85);
	float blot = texture(grime_map, wp.xz * 0.06 + wp.y * 0.05).g;
	float m = clamp(smoothstep(0.35, 0.8, n.y * 0.75 + blot * 0.8 - 0.1) + wall * smoothstep(0.50, 0.66, blot + run * 0.25) * 0.7, 0.0, 1.0) * moss;
	c = mix(c, texture(moss_map, uv * 0.42).rgb * vec3(0.46, 0.66, 0.26), m);
	vec3 tx = a.x > a.z ? vec3(0, 0, 1) : vec3(1, 0, 0);
	vec2 t = (d.xy * 2.0 - 1.0);
	vec3 bump = a.y > max(a.x, a.z) ? vec3(t.x, 0.0, -t.y) : tx * t.x + vec3(0.0, t.y, 0.0);
	NORMAL = normalize((VIEW_MATRIX * vec4(normalize(n + bump), 0.0)).xyz);
	ALBEDO = c * mix(1.0, 0.66, wet);
	ROUGHNESS = mix(d.b, 0.95, m) * mix(1.0, 0.6, wet);
	METALLIC = metal * (1.0 - m);
	SPECULAR = 0.35;
	float sn = snow_on(wp, wn.y, 0.05); ALBEDO = mix(ALBEDO, vec3(0.80, 0.85, 0.91), sn); METALLIC *= 1.0 - sn; ROUGHNESS = mix(ROUGHNESS, 0.72, sn);
	if (plain > 0.5) { ALBEDO = tint * vec3(0.42, 0.41, 0.39); NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz); ROUGHNESS = 0.95; METALLIC = 0.0; SPECULAR = 0.2; }
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
