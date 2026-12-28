shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, shadows_disabled, depth_draw_never;
uniform vec4 tint : source_color = vec4(1.0);
uniform float fade = 1.0;
void fragment() {
	float n = 0.55 + 0.45 * sin(UV.x * 190.0 + sin(UV.x * 47.0) * 6.0 + TIME * 22.0);
	ALBEDO = tint.rgb * 2.2;
	float v = clamp(UV.y * 2.0, 0.0, 1.0); // 0 at the crest, 1 at the foot
	ALPHA = pow(v, 1.6) * smoothstep(1.0, 0.72, v) * mix(0.35, 1.0, n) * fade;
}
