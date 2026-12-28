shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"

#include "wind.gdshaderinc"
uniform sampler2D color_map : source_color, filter_linear_mipmap, repeat_disable;
uniform vec3 tint : source_color = vec3(1.0);
uniform float gain = 1.6;
uniform float swing = 1.0;
uniform bool snowed = false; // the picture already shows its snow
varying float vary;
varying float occ;
varying vec3 spot;
varying vec3 wpos;
varying float top;

void vertex() {
	vec3 base = MODEL_MATRIX[3].xyz;
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec3 o = wind_offset(base, w, COLOR, TIME) * swing;
	VERTEX += (inverse(mat3(MODEL_MATRIX)) * o);
	vary = fract(sin(dot(base.xz, vec2(12.98, 78.23))) * 437.5);
	occ = COLOR.b;
	spot = VERTEX;
	wpos = w;
	top = normalize(mat3(MODEL_MATRIX) * NORMAL).y;
}

void fragment() {
	vec4 t = texture(color_map, UV);
	// Mips shrink alpha; widening it keeps distant crowns full.
	float lod = textureQueryLod(color_map, UV).x;
	// Break the smeared mips back up into leaf-sized flecks.
	vec2 leaf = UV * 512.0 / exp2(clamp(lod, 0.0, 3.2) + 1.6);
	float fleck = mist_noise(leaf + spot.xz * 3.0) * 0.6 + mist_noise(leaf * 2.3 + spot.zy * 5.0) * 0.4;
	float blur = clamp(lod * 0.40, 0.0, 1.0);
	ALPHA = clamp(t.a * (1.0 + max(lod, 0.0) * 0.16) - blur * (0.62 - fleck) * 0.95, 0.0, 1.0);
	ALPHA_SCISSOR_THRESHOLD = 0.42;
	t.rgb *= mix(1.0, 0.42 + 1.16 * fleck, blur); // lit and shaded leaves
	vec3 c = t.rgb * gain * tint * mix(vec3(0.86, 0.95, 0.82), vec3(1.08, 1.02, 0.86), vary);
	ALBEDO = c * mix(0.48, 1.0, occ) * mix(1.0, 0.82, wet);
	AO = mix(0.45, 1.0, occ);
	if (!FRONT_FACING) { NORMAL = -NORMAL; }
	ROUGHNESS = mix(0.62, 0.37, wet);
	SPECULAR = 0.18;
	BACKLIGHT = c * vec3(0.72, 0.95, 0.30) * occ * 0.55; // sun glowing through leaves
	if (snowed) { BACKLIGHT = vec3(0.02, 0.03, 0.04); }
	if (snow > 0.0 && !snowed) { // boughs carry clumps on top; needles stay dark beneath
		float clump = mist_noise(wpos.xz * 1.5 + wpos.y * 1.1) * 0.55 + mist_noise(wpos.xz * 4.3 + wpos.y * 3.1) * 0.45;
		float sn = snow * smoothstep(0.60, 0.78, clump + (abs(top) - 0.5) * 0.60 + (occ - 0.66) * 0.45);
		ALBEDO = mix(ALBEDO * vec3(0.50, 0.62, 0.66), vec3(0.66, 0.74, 0.85) * mix(0.55, 1.0, fleck), sn);
		BACKLIGHT *= 1.0 - sn * 0.85; ROUGHNESS = mix(ROUGHNESS, 0.75, sn);
	}
	if (plain > 0.5) { ALBEDO = vec3(0.13, 0.24, 0.08); BACKLIGHT = vec3(0.0); ROUGHNESS = 0.95; METALLIC = 0.0; SPECULAR = 0.2; }
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
