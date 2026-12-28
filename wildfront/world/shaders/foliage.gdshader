shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_disabled;
// Vertex colour: r = wind flutter, g = trunk sway, b = baked occlusion.
uniform sampler2D albedo_map : source_color, filter_linear_mipmap, repeat_disable;
uniform float sway = 0.35;
uniform vec3 tone = vec3(1.0);
varying float tint;

void vertex() {
	vec3 base = MODEL_MATRIX[3].xyz;
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float gust = sin(TIME * 0.7 + base.x * 0.045 + base.z * 0.03) * 0.5 + 0.5;
	float phase = TIME * 1.6 + dot(base.xz, vec2(0.7, 0.9));
	vec3 off = vec3(sin(phase), 0.0, cos(phase * 0.8)) * COLOR.g * sway * (0.3 + gust);
	off += vec3(sin(TIME * 5.0 + w.x * 3.0), cos(TIME * 4.3 + w.z * 3.0), sin(TIME * 4.7 + w.y * 3.0)) * 0.035 * COLOR.r * (0.4 + gust);
	VERTEX += (inverse(mat3(MODEL_MATRIX)) * off);
	tint = fract(sin(dot(base.xz, vec2(12.98, 78.23))) * 437.5);
}

void fragment() {
	vec4 t = texture(albedo_map, UV);
	ALPHA = t.a;
	ALPHA_SCISSOR_THRESHOLD = 0.42;
	ALBEDO = t.rgb * tone * mix(vec3(0.78, 0.95, 0.70), vec3(1.22, 1.10, 0.72), tint) * mix(0.35, 1.0, COLOR.b);
	if (!FRONT_FACING) { NORMAL = -NORMAL; }
	ROUGHNESS = 0.85;
	BACKLIGHT = vec3(0.20, 0.26, 0.06) * COLOR.b;
}
