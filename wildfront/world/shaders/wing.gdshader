shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, shadows_disabled, depth_draw_never;
// The hunter's wing: a cap of light woven from hexagons, bright enough to read
// against snow and sky alike.
uniform float open = 1.0;
uniform vec3 tint : source_color = vec3(0.10, 0.46, 1.0);
float cell(vec2 p) { // 0 at a hexagon's centre, 1 on its edge
	vec2 s = vec2(1.0, 1.7320508); vec2 a = mod(p, s) - s * 0.5; vec2 b = mod(p - s * 0.5, s) - s * 0.5;
	vec2 g = abs(dot(a, a) < dot(b, b) ? a : b); return max(g.x, dot(g, s * 0.5)) * 2.0;
}
void fragment() {
	vec2 p = vec2(UV.x * 34.0, UV.y * 13.0);
	float line = smoothstep(0.80, 0.96, cell(p));
	float rim = smoothstep(0.86, 0.985, UV.y);
	float wave = pow(0.5 + 0.5 * sin(UV.y * 9.0 - TIME * 6.0), 3.0);
	float fres = pow(1.0 - abs(dot(NORMAL, VIEW)), 2.0);
	vec3 c = mix(tint, vec3(0.62, 0.92, 1.0), clamp(line * (0.35 + 0.65 * wave) + rim, 0.0, 1.0));
	ALBEDO = c * (1.15 + 1.5 * rim + 0.8 * line * wave);
	ALPHA = clamp(0.26 + 0.52 * line + 0.75 * rim + 0.30 * fres, 0.0, 0.94) * smoothstep(0.0, 0.45, open);
}
