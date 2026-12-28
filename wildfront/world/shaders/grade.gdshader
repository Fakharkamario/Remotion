shader_type canvas_item;
render_mode unshaded, blend_mix;
// Lens layer: vignette and fine grain. Blending only, so no screen copy.
uniform float vignette = 0.42;
uniform float grain = 0.016;
float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
void fragment() {
	vec2 c = (UV - 0.5) * vec2(1.05, 0.95);
	float v = smoothstep(0.30, 0.85, length(c)) * vignette;
	float n = hash(FRAGCOORD.xy + fract(TIME * 7.13) * 311.0) - 0.5;
	float g = abs(n) * grain * 2.0;
	COLOR = vec4(vec3(step(0.0, n)) * (g / max(g + v, 1e-4)) + vec3(0.02, 0.03, 0.05) * (v / max(g + v, 1e-4)), g + v * (1.0 - g));
}
