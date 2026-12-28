shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"

#include "wind.gdshaderinc"
// Scanned undergrowth: opaque geometry, so it costs no alpha overdraw.
uniform sampler2D color_map : source_color, filter_linear_mipmap, repeat_enable;
uniform vec3 tint : source_color = vec3(1.0);
uniform float tall = 0.4;
uniform float range_end = 45.0;
uniform vec3 player_position;
varying float up;
varying float vary;

void vertex() {
	vec3 base = MODEL_MATRIX[3].xyz;
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	up = clamp(VERTEX.y / tall, 0.0, 1.0);
	vec3 o = wind_offset(base, w, vec4(up, up * up * 0.22, 0.0, 0.0), TIME);
	vec3 away = w - player_position; away.y = 0.0;
	o += normalize(away + 0.001) * 0.35 * up * (1.0 - smoothstep(0.2, 0.9, length(away)));
	VERTEX *= 1.0 - smoothstep(range_end * 0.75, range_end, distance(base, CAMERA_POSITION_WORLD));
	VERTEX += inverse(mat3(MODEL_MATRIX)) * o;
	NORMAL = normalize(mix(NORMAL, vec3(0.0, 1.0, 0.0), 0.45));
	vary = fract(sin(dot(base.xz, vec2(41.3, 17.9))) * 951.1);
}

void fragment() {
	vec3 raw = texture(color_map, UV).rgb;
	if (max(raw.r, raw.g) < 0.006) { discard; } // black marks empty texture
	vec3 c = raw * tint * mix(vec3(0.85, 0.95, 0.8), vec3(1.15, 1.08, 0.9), vary);
	ALBEDO = c * mix(0.38, 1.0, up) * mix(1.0, 0.82, wet);
	ALBEDO = mix(ALBEDO, c * vec3(1.9, 0.42, 0.30) * mix(0.45, 1.0, up), snow * 0.85); // winter red
	ALBEDO = mix(ALBEDO, vec3(0.80, 0.85, 0.92), snow * smoothstep(0.62, 0.85, vary * 0.35 + up * 0.62 + (raw.g - 0.2) * 0.5));
	AO = mix(0.5, 1.0, up);
	if (!FRONT_FACING) { NORMAL = -NORMAL; }
	ROUGHNESS = mix(0.7, 0.42, wet);
	SPECULAR = 0.2;
	BACKLIGHT = c * vec3(0.8, 0.9, 0.3) * up * 0.8;
	if (plain > 0.5) { ALBEDO = vec3(0.16, 0.29, 0.09); BACKLIGHT = vec3(0.0); ROUGHNESS = 0.95; METALLIC = 0.0; SPECULAR = 0.2; }
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
