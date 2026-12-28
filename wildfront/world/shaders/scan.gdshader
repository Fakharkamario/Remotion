shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"

// Photoscanned surface with optional moss on faces that look up.
uniform sampler2D color_map : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D detail_map : filter_linear_mipmap, repeat_enable; // normal xy, roughness
uniform sampler2D moss_map : source_color, filter_linear_mipmap, repeat_enable;
uniform vec3 tint : source_color = vec3(1.0);
uniform float moss = 0.0;
uniform float metal = 0.0;
uniform vec2 tiling = vec2(1.0);
varying vec3 wp;
varying vec3 wn;

void vertex() {
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	wn = normalize(mat3(MODEL_MATRIX) * NORMAL);
}

void fragment() {
	vec4 c = texture(color_map, UV * tiling);
	c.rgb *= 0.78 + 0.44 * mist_noise(wp.xz * 0.8 + wp.y * 0.6); // uneven dirt
	vec3 d = texture(detail_map, UV * tiling).rgb;
	float m = smoothstep(0.45, 0.8, wn.y + (0.45 - c.g) * 0.5) * moss;
	vec3 mc = texture(moss_map, wp.xz * 0.45).rgb * vec3(0.55, 0.78, 0.32);
	ALBEDO = mix(c.rgb * tint, mc, m) * mix(1.0, 0.68, wet);
	NORMAL_MAP = vec3(d.xy, 1.0);
	NORMAL_MAP_DEPTH = 1.0;
	ROUGHNESS = mix(d.b, 0.95, m) * mix(1.0, 0.6, wet);
	METALLIC = metal * (1.0 - d.b) * (1.0 - m);
	SPECULAR = 0.4;
	float sn = snow_on(wp, wn.y, 0.0);
	ALBEDO = mix(ALBEDO, vec3(0.80, 0.85, 0.91), sn); METALLIC *= 1.0 - sn; ROUGHNESS = mix(ROUGHNESS, 0.72, sn); NORMAL_MAP_DEPTH = mix(1.0, 0.35, sn);
	if (plain > 0.5) { ALBEDO = tint * vec3(0.34, 0.33, 0.31); NORMAL_MAP_DEPTH = 0.0; ROUGHNESS = 0.95; METALLIC = 0.0; SPECULAR = 0.2; }
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
