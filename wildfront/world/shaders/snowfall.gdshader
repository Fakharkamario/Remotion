shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, depth_draw_never, shadows_disabled;
#include "look.gdshaderinc"
// Flakes wrap in a box round the camera, like the rain, but wander as they fall.
uniform vec3 box = vec3(26.0, 14.0, 26.0);
uniform vec3 hero;
uniform float strength = 1.0;
varying float a;
void vertex() {
	vec3 seed = INSTANCE_CUSTOM.xyz; vec3 eye = CAMERA_POSITION_WORLD; float t = mist_dir.w;
	vec3 v = vec3(1.5, -1.0 - 0.6 * INSTANCE_CUSTOM.w, 0.7);
	vec3 p = eye + mod(seed * box + v * t + vec3(sin(t * 0.9 + seed.y * 40.0), 0.0, cos(t * 0.7 + seed.x * 40.0)) * 0.6 - eye, box) - box * 0.5;
	float d = distance(p, eye); float r = mix(0.007, 0.018, INSTANCE_CUSTOM.w * INSTANCE_CUSTOM.w) + d * 0.0006;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(p + (INV_VIEW_MATRIX[0].xyz * VERTEX.x + INV_VIEW_MATRIX[1].xyz * VERTEX.y) * 2.0 * r, 1.0)).xyz;
	a = step(seed.z, strength) * smoothstep(0.6, 1.8, d) * (1.0 - smoothstep(box.x * 0.36, box.x * 0.5, d)) * 0.85;
}
void fragment() {
	ALBEDO = mix(vec3(0.92, 0.95, 1.0), mist_glow.rgb, 0.25);
	ALPHA = a * smoothstep(0.5, 0.12, length(UV - 0.5));
}
