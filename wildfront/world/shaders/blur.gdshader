shader_type canvas_item;
render_mode unshaded;
// Directional blur while the camera swings; the character's column stays sharp.
uniform sampler2D screen : hint_screen_texture, filter_linear, repeat_disable;
uniform vec2 swing = vec2(0.0);
void fragment() {
	float keep = smoothstep(0.10, 0.30, length((SCREEN_UV - vec2(0.5, 0.58)) * vec2(1.7, 0.9)));
	vec2 s = swing * keep; vec3 c = vec3(0.0);
	for (int i = 0; i < 6; i++) { c += texture(screen, SCREEN_UV + s * (float(i) / 5.0 - 0.5)).rgb; }
	COLOR = vec4(c / 6.0, 1.0);
}
