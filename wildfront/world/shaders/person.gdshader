shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"
// Clothing: a scanned weave tinted per garment. COLOR r = crevices, g = wear.
uniform sampler2D color_map : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D detail_map : filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec3 tint : source_color = vec3(0.3);
uniform float mean = 0.2;
uniform float gloss = 0.0;
varying vec3 bind;
void vertex() { bind = VERTEX; }
void fragment() {
	vec3 t = texture(color_map, UV).rgb;
	vec3 d = texture(detail_map, UV).rgb;
	float weave = clamp(dot(t, vec3(0.333)) / mean, 0.35, 1.9);
	vec3 c = tint * mix(1.0, weave, 0.75);
	c *= mix(0.72, 1.18, COLOR.g);
	c = mix(c * vec3(0.42, 0.38, 0.34), c, smoothstep(0.35, 0.85, COLOR.r)); // dirt settles in creases
	c = mix(c * 0.5 + vec3(0.030, 0.022, 0.014), c, smoothstep(0.02, 0.50, bind.y + (COLOR.g - 0.5) * 0.35)); // mud climbs from the boots
	float rim = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0); // fibres catch light at the edge
	ALBEDO = min(c * 1.75 * mix(1.0, 0.80, wet) * (1.0 + rim * 1.6), vec3(0.75));
	NORMAL_MAP = vec3(d.xy, 1.0);
	NORMAL_MAP_DEPTH = 0.9;
	ROUGHNESS = clamp(d.b - gloss, 0.2, 1.0) * mix(1.0, 0.6, wet);
	SPECULAR = 0.5;
	AO = mix(0.6, 1.0, COLOR.r);
	if (plain > 0.5) { ALBEDO = tint; NORMAL_MAP_DEPTH = 0.0; ROUGHNESS = 0.95; }
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
