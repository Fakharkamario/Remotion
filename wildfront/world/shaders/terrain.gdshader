shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

uniform sampler2D ground_albedo : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D ground_normal : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D rock_albedo : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D rock_normal : hint_normal, filter_linear_mipmap, repeat_enable;
uniform float water_level = 0.0;
uniform bool detail = true;

varying vec3 wpos;
varying vec3 wnormal;

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	wnormal = NORMAL;
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

void fragment() {
	vec3 n = normalize(wnormal);
	float macro = vnoise(wpos.xz * 0.045) * 0.6 + vnoise(wpos.xz * 0.17) * 0.4;
	float slope = 1.0 - n.y;

	// Two scales break up the visible tiling of the ground.
	vec4 g = texture(ground_albedo, wpos.xz * 0.23);
	vec3 far_g = texture(ground_albedo, wpos.xz * 0.047 + 0.37).rgb;
	vec3 grass = mix(g.rgb, far_g, 0.35) * mix(vec3(0.40, 0.56, 0.27), vec3(0.78, 0.80, 0.46), macro);
	vec4 gn = texture(ground_normal, wpos.xz * 0.23);

	// Rock is projected from the side it faces, so cliffs do not stretch.
	vec2 side = abs(n.x) > abs(n.z) ? wpos.zy : wpos.xy;
	vec2 ruv = mix(wpos.xz, side, step(0.32, slope)) * 0.11;
	vec4 r = texture(rock_albedo, ruv);
	vec3 rock = r.rgb * mix(vec3(0.72, 0.72, 0.70), vec3(1.05, 0.98, 0.88), macro);
	vec4 rn = texture(rock_normal, ruv);

	float k = smoothstep(0.16, 0.34, slope + (r.a - g.a) * 0.12 + (macro - 0.5) * 0.12);
	k = max(k, smoothstep(44.0, 60.0, wpos.y + macro * 14.0) * 0.8);
	vec3 col = mix(grass, rock, k);
	float rough = mix(gn.a, rn.a, k);

	// Damp, darker sand around the waterline.
	float shore = 1.0 - smoothstep(0.3, 2.0, wpos.y - water_level + (macro - 0.5) * 1.2);
	vec3 sand = mix(rock, far_g, 0.3) * vec3(1.05, 0.96, 0.80);
	col = mix(col, sand, shore * 0.85);
	float wet = 1.0 - smoothstep(0.0, 0.5, wpos.y - water_level);
	col *= mix(1.0, 0.5, wet);
	rough = mix(rough, 0.28, wet * 0.8);

	if (detail) {
		vec3 t = mix(gn.rgb, rn.rgb, k) * 2.0 - 1.0;
		vec3 wn = normalize(n + vec3(t.x, 0.0, -t.y) * 0.8);
		NORMAL = normalize((VIEW_MATRIX * vec4(wn, 0.0)).xyz);
	}
	ALBEDO = col;
	ROUGHNESS = clamp(rough, 0.2, 1.0);
	SPECULAR = 0.35;
	AO = mix(0.65, 1.0, mix(g.a, r.a, k));
}
