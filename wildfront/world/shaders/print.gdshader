shader_type spatial;
render_mode blend_mix, depth_draw_never, shadows_disabled, cull_disabled;
#include "look.gdshaderinc"
// A pressed print: shaded hollow with a lit rim. INSTANCE_CUSTOM.x = time made.
varying float age;
void vertex() { age = mist_dir.w - INSTANCE_CUSTOM.x; }
void fragment() {
	vec2 p = (UV - 0.5) * 2.0; float d = length(p);
	float n = mist_noise(UV * 7.0) * 0.25;
	float hollow = 1.0 - smoothstep(0.50, 0.68, d + n); float rim = smoothstep(0.55, 0.72, d + n) * (1.0 - smoothstep(0.80, 0.98, d + n));
	ALBEDO = mix(vec3(0.33, 0.42, 0.55), vec3(0.86, 0.90, 0.95), rim);
	ALPHA = (hollow * 0.62 + rim * 0.42) * (1.0 - smoothstep(30.0, 50.0, age));
	ROUGHNESS = 0.8; NORMAL = normalize((VIEW_MATRIX * vec4(normalize(vec3(p.x * hollow * 0.8, 1.0, p.y * hollow * 0.8)), 0.0)).xyz);
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
