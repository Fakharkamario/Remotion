shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"
// COLOR r = crevices, g = brows, b = lips, a = 1 - stubble.
uniform vec3 tone : source_color = vec3(0.62, 0.45, 0.35);
uniform vec3 hair : source_color = vec3(0.09, 0.06, 0.05);
uniform bool eye = false;
varying vec3 bind;
void vertex() { bind = VERTEX; }
void fragment() {
	float pore = mist_noise(bind.xy * 420.0 + bind.z * 300.0) - 0.5;
	float blotch = mist_noise(bind.xy * 38.0 + bind.z * 25.0) - 0.5;
	vec3 c = tone * (1.0 + pore * 0.10) * mix(vec3(1.0), vec3(1.05, 0.95, 0.93), blotch + 0.5);
	c = mix(c, vec3(0.50, 0.23, 0.20), COLOR.b * 0.6);
	c = mix(c, hair, clamp(COLOR.g * (0.85 + pore), 0.0, 0.9));
	c = mix(c, c * 0.45 + hair * 0.4, (1.0 - COLOR.a) * (0.65 + pore));
	c *= mix(0.55, 1.0, smoothstep(0.3, 0.8, COLOR.r));
	if (eye) { c = vec3(0.62, 0.58, 0.55); }
	ALBEDO = plain > 0.5 ? tone : c;
	ROUGHNESS = eye ? 0.12 : mix(0.52 + pore * 0.2, 0.30, wet);
	SPECULAR = 0.45;
	BACKLIGHT = eye ? vec3(0.0) : vec3(0.05, 0.015, 0.01);
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
