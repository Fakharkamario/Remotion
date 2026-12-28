shader_type spatial;
render_mode unshaded, blend_mix, cull_disabled, shadows_disabled, depth_draw_never;
// An upright curtain of light: the edge of the zone, launch pads, supply drops.
uniform vec3 tint : source_color = vec3(0.12, 0.50, 1.0);
uniform float strength = 1.0;
uniform float cell_size = 3.0; // metres
uniform float rise = 0.6; // how fast light climbs
uniform float near_only = 0.0; // metres; 0 = seen from anywhere
varying vec3 at;
float cell(vec2 p) {
	vec2 s = vec2(1.0, 1.7320508); vec2 a = mod(p, s) - s * 0.5; vec2 b = mod(p - s * 0.5, s) - s * 0.5;
	vec2 g = abs(dot(a, a) < dot(b, b) ? a : b); return max(g.x, dot(g, s * 0.5)) * 2.0;
}
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec3 hub = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	float around = atan(at.x - hub.x, at.z - hub.z) * length(at.xz - hub.xz);
	float far = length(at - CAMERA_POSITION_WORLD);
	vec2 p = vec2(around, at.y - TIME * rise) / cell_size;
	float detail = 1.0 - smoothstep(60.0, 190.0, far * 3.0 / cell_size);
	float line = smoothstep(0.93, 0.99, cell(p)) * detail;
	float wave = pow(0.5 + 0.5 * sin(at.y * 0.55 / max(cell_size * 0.4, 0.2) - TIME * 2.4 * rise), 4.0);
	float up = clamp(UV.y * 2.0, 0.0, 1.0); // a cylinder's side fills the upper half of its map
	float base = pow(up, 1.6);
	float close = near_only > 0.0 ? 1.0 - smoothstep(near_only * 0.4, near_only, far) : 1.0;
	ALBEDO = tint * (1.1 + 1.6 * line + 0.7 * wave) + vec3(0.25) * line;
	ALPHA = clamp((0.16 + 0.55 * line + 0.18 * wave) * base * strength, 0.0, 0.9) * mix(0.35, 1.0, close) * smoothstep(0.6, 3.0, far);
}
