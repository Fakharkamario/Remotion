shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled, fog_disabled;
// Sunbeam between crowns: cheap stand-in for volumetric light.
uniform vec3 sun_dir = vec3(0.4, 0.8, 0.2);
uniform vec3 beam_color : source_color = vec3(1.0, 0.85, 0.6);
uniform float strength = 0.0;
varying float fade;
void vertex() {
	vec3 base = MODEL_MATRIX[3].xyz;
	vec3 view = normalize(CAMERA_POSITION_WORLD - base);
	vec3 side = normalize(cross(sun_dir, view));
	float width = length(MODEL_MATRIX[0].xyz); float len = length(MODEL_MATRIX[1].xyz);
	vec3 w = base + side * VERTEX.x * width + sun_dir * (VERTEX.y + 0.5) * len;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(w, 1.0)).xyz;
	float d = distance(CAMERA_POSITION_WORLD, base);
	fade = smoothstep(5.0, 14.0, d) * (1.0 - smoothstep(60.0, 95.0, d)) * (0.75 + 0.25 * sin(TIME * 0.5 + base.x));
	fade *= 0.35 + 0.65 * pow(max(dot(-view, sun_dir) * 0.5 + 0.5, 0.0), 2.0) * 1.6;
}
void fragment() {
	float x = 1.0 - abs(UV.x * 2.0 - 1.0);
	ALBEDO = beam_color;
	ALPHA = x * x * smoothstep(0.0, 0.25, 1.0 - UV.y) * smoothstep(0.0, 0.5, UV.y) * fade * strength;
}
