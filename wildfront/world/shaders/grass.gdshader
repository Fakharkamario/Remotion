shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_disabled;
uniform float fade_end = 60.0;
uniform vec3 player_position;
varying float up;
varying vec3 tone;

void vertex() {
	vec3 base = MODEL_MATRIX[3].xyz;
	up = UV.y;
	float gust = sin(TIME * 1.1 + base.x * 0.13 + base.z * 0.09) * 0.5 + 0.5;
	vec3 off = vec3(sin(TIME * 2.3 + base.x), 0.0, cos(TIME * 1.9 + base.z)) * (0.05 + 0.14 * gust);
	vec3 away = base - player_position; away.y = 0.0;
	off += normalize(away + 0.001) * 0.45 * (1.0 - smoothstep(0.3, 1.1, length(away)));
	float d = distance(base, CAMERA_POSITION_WORLD);
	float shrink = 1.0 - smoothstep(fade_end * 0.65, fade_end, d);
	VERTEX *= mix(0.0, 1.0, shrink);
	VERTEX += inverse(mat3(MODEL_MATRIX)) * (off * up * up);
	NORMAL = normalize(inverse(mat3(MODEL_MATRIX)) * vec3(0.0, 1.0, 0.0) + NORMAL * 0.35);
	float dry = fract(sin(dot(floor(base.xz * 0.12), vec2(41.3, 17.9))) * 951.1);
	tone = mix(vec3(0.085, 0.155, 0.035), vec3(0.235, 0.245, 0.075), dry * 0.7 + 0.3 * fract(base.x * 7.3));
}

void fragment() {
	ALBEDO = tone * mix(0.32, 1.15, up);
	ROUGHNESS = 0.9;
	if (!FRONT_FACING) { NORMAL = -NORMAL; }
	BACKLIGHT = tone * 0.6 * up;
}
