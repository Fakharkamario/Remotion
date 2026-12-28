shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"

#include "wind.gdshaderinc"
// One grid of tufts follows the camera. Each tuft snaps to a world cell and
// reads the terrain maps here, so the CPU never places grass.
uniform sampler2D height_map : filter_nearest, repeat_disable;
uniform sampler2D normal_map : filter_linear, repeat_disable;
uniform sampler2D cover_map : filter_linear, repeat_disable;
uniform sampler2D color_map : source_color, filter_linear_mipmap, repeat_disable;
uniform float spacing = 0.6;
uniform float inner = 0.0;
uniform float outer = 20.0;
uniform float density = 1.0;
uniform bool card = false;
uniform vec3 player_position;
const float SIZE = 1024.0;
varying float up;
varying vec3 tone;

float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
float ground(vec2 xz) {
	vec2 g = (xz + SIZE * 0.5) * 0.5; ivec2 i = ivec2(floor(g)); vec2 f = fract(g);
	float a = texelFetch(height_map, i, 0).r; float b = texelFetch(height_map, i + ivec2(1, 0), 0).r;
	float c = texelFetch(height_map, i + ivec2(0, 1), 0).r; float d = texelFetch(height_map, i + ivec2(1, 1), 0).r;
	return f.x + f.y <= 1.0 ? a + (b - a) * f.x + (c - a) * f.y : d + (c - d) * (1.0 - f.x) + (b - d) * (1.0 - f.y);
}

void vertex() {
	vec2 slot = MODEL_MATRIX[3].xz;
	vec2 id = round(slot / spacing);
	float r1 = hash(id); float r2 = hash(id + 71.7); float r3 = hash(id + 19.1);
	vec2 at = (id + vec2(r1, r2) - 0.5) * spacing;
	vec2 uv = at / SIZE + 0.5;
	vec4 nm = textureLod(normal_map, uv, 0.0);
	vec4 cover = textureLod(cover_map, uv, 0.0);
	float y = ground(at);
	float d = distance(at, CAMERA_POSITION_WORLD.xz);
	float patchy = textureLod(cover_map, uv * 9.0, 0.0).a;
	float keep = step(r3, density * mix(1.0, 0.42 + 0.5 * smoothstep(0.1, 0.5, cover.g), smoothstep(0.3, 0.8, cover.r)));
	keep *= smoothstep(1.7, 2.7, (1.0 - cover.g) * 6.0 + r2 * 0.7) * step(nm.z, 0.4) * smoothstep(0.7, 1.5, y);
	keep *= 1.0 - smoothstep(outer * 0.78, outer, d + r1 * 3.0);
	keep *= smoothstep(inner - 3.0, inner, d + r2 * 3.0 + step(inner, 0.1) * 10.0);
	keep *= mix(1.0, step(r2 * 0.75 + 0.28 + 0.3 * step(0.93, r1), nm.w), snow); // only where the wind has bared the ground
	float size = keep * mix(0.75, 1.45, hash(id + 5.3)) * mix(0.7, 1.15, nm.w) * mix(1.0, 1.35, snow) * mix(0.85, 1.1, patchy);
	up = card ? 1.0 - UV.y : UV.y;
	float s = sin(r1 * 6.283); float c = cos(r1 * 6.283);
	vec3 v = vec3(c * VERTEX.x - s * VERTEX.z, VERTEX.y, s * VERTEX.x + c * VERTEX.z) * size;
	vec3 base = vec3(at.x, y - 0.03, at.y);
	vec2 sl = (nm.xy * 2.0 - 1.0); v.y -= dot(v.xz, sl) ;
	vec3 o = wind_offset(base, base + v, vec4(up * 0.8, up * up * 0.30, 0.0, 0.0), TIME) * size;
	vec3 away = base - player_position; away.y = 0.0;
	o += vec3(normalize(away.xz + 0.001) * 0.40, 0.0).xzy * up * (1.0 - smoothstep(0.25, 1.0, length(away))) * size;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(base + v + o, 1.0)).xyz;
	NORMAL = normalize(vec3(sl.x, 1.0, sl.y) + 0.25 * vec3(c, 0.0, s));
	vec3 dry = vec3(1.35, 1.12, 0.62); vec3 lush = vec3(0.80, 1.05, 0.50);
	dry = mix(dry, vec3(1.55, 0.80, 0.46), snow); lush = mix(lush, vec3(1.95, 1.08, 0.74), snow);
	tone = mix(dry, lush, smoothstep(0.25, 0.8, nm.w + (r2 - 0.5) * 0.35)) * mix(0.8, 1.15, r3 / max(density, 0.05)) * mix(0.6, 1.0, cover.a);
}

void fragment() {
	vec3 c;
	if (card) {
		vec4 t = texture(color_map, UV);
		ALPHA = t.a * (1.0 + 0.22 * max(textureQueryLod(color_map, UV).x, 0.0)); ALPHA_SCISSOR_THRESHOLD = 0.38;
		c = clamp(t.rgb * tone * 3.0, vec3(0.035, 0.050, 0.015), mix(vec3(0.5), vec3(0.42, 0.29, 0.14), snow));
	} else {
		c = mix(vec3(0.105, 0.150, 0.045), vec3(0.200, 0.190, 0.085), UV.x * UV.x) * tone * mix(0.75, 1.25, UV.y);
	}
	ALBEDO = c * mix(0.34, 1.05, up) * mix(1.0, 0.82, wet);
	ALBEDO = mix(ALBEDO, vec3(0.80, 0.84, 0.90), snow * smoothstep(0.10, 0.0, up - 0.06 * tone.r) * 0.9);
	AO = mix(0.5, 1.0, up);
	if (!FRONT_FACING) { NORMAL = -NORMAL; } // undo the engine flip: both sides catch the sky
	ROUGHNESS = mix(0.68, 0.42, wet);
	SPECULAR = 0.16;
	BACKLIGHT = c * vec3(0.9, 0.95, 0.35) * up * 0.9;
	if (plain > 0.5) { ALBEDO = vec3(0.20, 0.32, 0.10); BACKLIGHT = vec3(0.0); ROUGHNESS = 0.95; METALLIC = 0.0; SPECULAR = 0.2; }
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
