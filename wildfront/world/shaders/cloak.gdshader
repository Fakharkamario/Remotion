shader_type spatial;
render_mode unshaded, blend_mix, cull_back, shadows_disabled, depth_draw_never;
// A cloaked hunter: little more than a shimmer along the outline.
uniform float seen = 0.10; // higher on the wearer's own screen
void fragment() {
	float rim = pow(1.0 - clamp(dot(normalize(NORMAL), normalize(VIEW)), 0.0, 1.0), 3.0);
	float ripple = 0.5 + 0.5 * sin(VERTEX.y * 22.0 + VERTEX.x * 9.0 - TIME * 5.0);
	ALBEDO = mix(vec3(0.45, 0.62, 0.78), vec3(0.75, 0.93, 1.0), rim);
	ALPHA = clamp(rim * (0.10 + 0.16 * ripple) + seen * (0.25 + 0.25 * ripple), 0.0, 0.7);
}
