shader_type spatial;
// World-projected rock/concrete with moss gathering on upward faces.
uniform sampler2D albedo_map : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D normal_map : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D moss_map : source_color, filter_linear_mipmap, repeat_enable;
uniform vec3 tint : source_color = vec3(1.0);
uniform float saturation = 1.0;
uniform float tiling = 0.3;
uniform float moss = 0.6;
varying vec3 wp;
varying vec3 wn;

void vertex() {
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	wn = normalize(mat3(MODEL_MATRIX) * NORMAL);
}

void fragment() {
	vec3 n = normalize(wn);
	vec3 w = pow(abs(n), vec3(5.0)); w /= w.x + w.y + w.z;
	vec4 a = texture(albedo_map, wp.zy * tiling) * w.x + texture(albedo_map, wp.xz * tiling) * w.y + texture(albedo_map, wp.xy * tiling) * w.z;
	vec4 nr = texture(normal_map, wp.zy * tiling) * w.x + texture(normal_map, wp.xz * tiling) * w.y + texture(normal_map, wp.xy * tiling) * w.z;
	vec3 col = mix(vec3(dot(a.rgb, vec3(0.3, 0.6, 0.1))), a.rgb, saturation) * tint;
	float streak = texture(albedo_map, vec2((wp.x + wp.z) * 0.35, wp.y * 0.03)).a;
	col *= mix(1.0, 0.55 + 0.6 * streak, 1.0 - w.y);
	float m = smoothstep(0.35, 0.75, n.y * 0.7 + (1.0 - a.a) * 0.35 + streak * 0.25) * moss;
	col = mix(col, texture(moss_map, wp.xz * 0.35).rgb * vec3(0.55, 0.72, 0.34), m);
	vec3 t = nr.rgb * 2.0 - 1.0;
	NORMAL = normalize((VIEW_MATRIX * vec4(normalize(n + (vec3(t.x, t.y, t.x)) * 0.45), 0.0)).xyz);
	ALBEDO = col;
	ROUGHNESS = mix(clamp(nr.a, 0.45, 1.0), 0.95, m);
	SPECULAR = 0.3;
	AO = mix(0.6, 1.0, a.a);
}
