shader_type spatial;
#include "look.gdshaderinc"

// Machine hull. COLOR: r material (0 frame, .25 cable, .5 shell, .75 steel, 1 accent),
// g edge wear, b lamp. Elements and damage are states of the same surface.
uniform sampler2D grime_map : filter_linear_mipmap, repeat_enable; // normal xy, roughness
uniform sampler2D rust_map : filter_linear_mipmap, repeat_enable;
uniform vec3 shell : source_color = vec3(0.68, 0.68, 0.655);
uniform vec3 accent : source_color = vec3(0.50, 0.13, 0.045);
uniform vec3 frame : source_color = vec3(0.075, 0.078, 0.085);
uniform vec3 lamp : source_color = vec3(1.0, 0.42, 0.10);
uniform float lamp_power = 5.0;
uniform float grain = 1.0;
instance uniform float frost = 0.0;
instance uniform float burn = 0.0;
instance uniform float shock = 0.0;
instance uniform float flash = 0.0; // just struck
instance uniform float mark = 0.0;  // highlighted by the scanner
instance uniform float dead = 0.0;
instance uniform float power = 1.0; // lamp level
varying vec3 op;
varying vec3 on;
varying vec3 wn;

void vertex() { op = VERTEX * grain; on = NORMAL; wn = normalize(mat3(MODEL_MATRIX) * NORMAL); }

void fragment() {
	vec3 w = pow(abs(on), vec3(4.0)); w /= w.x + w.y + w.z;
	vec3 g = texture(grime_map, op.zy * 0.9).rgb * w.x + texture(grime_map, op.xz * 0.9).rgb * w.y + texture(grime_map, op.xy * 0.9).rgb * w.z;
	float r2 = (texture(rust_map, op.zy * 0.37).b * w.x + texture(rust_map, op.xz * 0.37).b * w.y + texture(rust_map, op.xy * 0.37).b * w.z);
	float m = COLOR.r;
	float is_cable = step(0.12, m) * step(m, 0.37); float is_shell = step(0.37, m) * step(m, 0.62);
	float is_steel = step(0.62, m) * step(m, 0.87); float is_accent = step(0.87, m);
	float painted = is_shell + is_accent;
	// Panel seams scored into the big plates.
	vec2 q = (w.x > 0.5 ? op.zy : (w.y > 0.5 ? op.xz : op.xy)) * 2.1;
	vec2 cell = floor(q); vec2 f = fract(q); float off = mist_hash(cell);
	vec2 seam2 = abs(f - vec2(0.25 + 0.5 * off, 0.3 + 0.4 * fract(off * 7.3))); float along = step(0.45, fract(off * 13.7));
	float fw = max(fwidth(q.x) + fwidth(q.y), 0.0005);
	float seam = (1.0 - smoothstep(0.012, 0.012 + fw * 1.5, mix(seam2.x, seam2.y, along))) * painted * clamp(1.0 - fw * 14.0, 0.0, 1.0);
	float chip = COLOR.g * painted * smoothstep(0.30, 0.62, g.b + (r2 - 0.5) * 0.5);
	chip = max(chip, painted * smoothstep(0.80, 0.86, r2 + g.b * 0.18));
	vec3 c = frame * (1.0 - is_cable - painted - is_steel) + vec3(0.055, 0.05, 0.048) * is_cable + shell * is_shell + accent * is_accent + vec3(0.33, 0.325, 0.32) * is_steel;
	c = mix(c, vec3(0.17, 0.155, 0.145), chip);
	c *= mix(0.55, 1.08, smoothstep(0.2, 0.8, g.b)) * mix(1.0, 0.86, step(0.5, off) * is_shell);
	c = mix(c, c * vec3(0.45, 0.40, 0.36), smoothstep(0.25, -0.6, wn.y) * 0.45 * painted); // grime below
	c *= 1.0 - 0.75 * seam;
	float metal = clamp(is_steel + chip * 0.8 + (1.0 - painted - is_cable - is_steel) * 0.55, 0.0, 1.0);
	float rough = mix(mix(0.46, 0.34, is_steel), 0.62, is_cable) * mix(0.72, 1.35, g.b);
	float pulse = 0.82 + 0.18 * sin(TIME * 5.0 + op.x * 3.0);
	vec3 glow = lamp * COLOR.b * lamp_power * pulse * power * (1.0 - dead);

	// Frost creeps from the top down; fire chars and glows in cracks; shock crawls.
	float n1 = mist_noise(op.xz * 3.1 + op.y * 2.3) * 0.6 + mist_noise(op.zy * 7.7) * 0.4;
	float ice = smoothstep(1.0 - frost * 1.15, 1.18 - frost * 1.15, n1 * 0.7 + (wn.y * 0.5 + 0.5) * 0.45);
	float crystal = smoothstep(0.45, 0.9, mist_noise(op.xy * 19.0 + op.z * 11.0));
	c = mix(c, mix(vec3(0.16, 0.40, 0.50), vec3(0.62, 0.86, 0.94), crystal), ice * 0.92);
	rough = mix(rough, 0.16 + 0.3 * crystal, ice); metal *= 1.0 - ice;
	glow += vec3(0.05, 0.22, 0.34) * ice * (0.5 + crystal);
	float ember = mist_noise(op.xz * 2.1 + vec2(op.y * 1.7, -TIME * 0.7)) * 0.6 + mist_noise(op.zy * 6.3 - vec2(0.0, TIME * 1.3)) * 0.4;
	float hot = burn * smoothstep(0.52, 0.80, ember);
	c = mix(c, c * vec3(0.34, 0.27, 0.24), burn * 0.75); // scorched, with embers glowing through
	glow += mix(vec3(0.9, 0.10, 0.01), vec3(1.0, 0.48, 0.10), smoothstep(0.65, 0.95, ember)) * hot * 2.6;
	float arc = smoothstep(0.045, 0.0, abs(mist_noise(op.xy * 2.7 + op.z * 2.0 + vec2(floor(TIME * 17.0) * 3.7, 0.0)) - 0.5));
	glow += vec3(0.50, 0.24, 1.0) * shock * (arc * 9.0 + 0.10);
	float rim = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.2);
	glow += vec3(1.0, 0.16, 0.08) * flash * (0.5 + rim * 2.0) + vec3(0.42, 0.20, 1.0) * mark * (rim * 2.6 + 0.12);
	ALBEDO = c * mix(1.0, 0.78, wet) * mix(1.0, 0.42, dead * 0.6);
	METALLIC = metal; ROUGHNESS = clamp(rough * mix(1.0, 0.7, wet), 0.05, 1.0); SPECULAR = 0.5;
	EMISSION = glow;
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
