shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"


uniform sampler2D height_map : filter_nearest, repeat_disable;
uniform sampler2D normal_map : filter_linear_mipmap, repeat_disable; // xy normal, z cliff, w moisture
uniform sampler2D cover_map : filter_linear_mipmap, repeat_disable; // forest, path, red rock, occlusion
uniform sampler2D grass_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D forest_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D mud_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D strata_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D rock_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D mud_n : filter_linear_mipmap, repeat_enable;
uniform sampler2D grass_n : filter_linear_mipmap, repeat_enable;
uniform sampler2D forest_n : filter_linear_mipmap, repeat_enable;
uniform sampler2D strata_n : filter_linear_mipmap, repeat_enable;
uniform sampler2D rock_n : filter_linear_mipmap, repeat_enable;
uniform bool detail = true;
uniform float shade = 1.0;
const float SIZE = 1024.0;
varying vec3 wpos;

// Rings spreading from raindrops, one drop per cell and beat.
vec2 ripples(vec2 p) {
	vec2 sum = vec2(0.0);
	for (int i = 0; i < 2; i++) {
		vec2 q = p * (i == 0 ? 3.1 : 4.7) + float(i) * 13.7;
		vec2 c = floor(q); float t = TIME * 1.4 + mist_hash(c) * 7.0;
		vec2 o = fract(q) - 0.5 - (vec2(mist_hash(c + floor(t)), mist_hash(c + floor(t) + 5.0)) - 0.5) * 0.4;
		float d = length(o); float age = fract(t);
		float ring = sin((d - age * 0.45) * 42.0) * smoothstep(0.09, 0.0, abs(d - age * 0.45)) * (1.0 - age);
		sum += o / max(d, 0.02) * ring * 0.22;
	}
	return sum + (vec2(mist_noise(p * 5.0 + TIME * 0.6), mist_noise(p * 5.0 - TIME * 0.5 + 9.0)) - 0.5) * 0.02;
}

void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	ivec2 cell = ivec2(round((w.xz + SIZE * 0.5) * 0.5));
	VERTEX.y = texelFetch(height_map, clamp(cell, ivec2(0), ivec2(512)), 0).r - UV2.x * 4.0;
	wpos = vec3(w.x, VERTEX.y, w.z);
	NORMAL = vec3(0.0, 1.0, 0.0);
}

void fragment() {
	vec2 uv = wpos.xz / SIZE + 0.5;
	vec4 nm = texture(normal_map, uv);
	vec4 cover = texture(cover_map, uv);
	vec3 n = vec3(nm.x * 2.0 - 1.0, 0.0, nm.y * 2.0 - 1.0);
	n.y = sqrt(max(0.02, 1.0 - dot(n.xz, n.xz)));
	n = normalize(n);
	vec3 n0 = n;
	float macro = texture(grass_c, wpos.xz * 0.0071).g + texture(forest_c, wpos.xz * 0.019).r;

	// Ground: meadow, forest floor, worn trail, damp shore.
	vec3 g = texture(grass_c, wpos.xz * 0.40).rgb; // 2.5 m per repeat
	g = mix(g, texture(grass_c, wpos.xz * 0.043).rgb, 0.4);
	g *= mix(vec3(1.02, 0.92, 0.58), vec3(0.60, 0.86, 0.40), smoothstep(0.35, 0.8, nm.w)) * (0.62 + 0.42 * macro);
	vec3 f = texture(forest_c, wpos.xz * 0.36).rgb * mix(vec3(1.25, 1.12, 0.85), vec3(1.0, 1.2, 0.8), nm.w);
	float fk = smoothstep(0.25, 0.65, cover.r + (macro - 0.8) * 0.5);
	vec3 ground = mix(g, f, fk);
	f = mix(f, f * vec3(0.62, 0.55, 0.46), smoothstep(0.45, 0.75, mist_noise(wpos.xz * 0.35))); // damp dirt patches
	vec3 mud = texture(mud_c, wpos.xz * 0.42).rgb;
	vec3 mud2 = texture(mud_c, wpos.zx * 0.13 + 0.37).rgb; // second scale hides the repeat
	float height = dot(mud, vec3(0.7)) * 0.65 + dot(mud2, vec3(0.7)) * 0.35;
	vec3 p = mix(mud, mud2, 0.3) * vec3(1.02, 0.84, 0.64) * (0.75 + 0.5 * mist_noise(wpos.xz * 0.21 + 7.0));
	float trail = (1.0 - cover.g) * 6.0; // metres from the trail's centre line
	float rag = (mist_noise(wpos.xz * 0.9) - 0.5) * 1.3 + (mist_noise(wpos.xz * 3.7) - 0.5) * 0.7;
	float pk = 1.0 - smoothstep(1.35, 2.35, trail + rag);
	float rut = pk * (1.0 - smoothstep(0.12, 0.40, abs(trail - 0.82 + rag * 0.30 + (mist_noise(wpos.xz * 0.45 + 21.0) - 0.5) * 0.5)));
	p *= 1.0 - 0.28 * rut;
	ground = mix(ground, p, pk);
	float up = wpos.y + (macro - 0.8) * 1.4;
	vec3 s = mud * 1.15;
	ground = mix(ground, s * vec3(1.05, 0.96, 0.84), 1.0 - smoothstep(0.5, 1.7, up));

	// Rock is projected from the side it faces, so cliffs never stretch.
	vec2 side = abs(n.x) > abs(n.z) ? vec2(wpos.z, -wpos.y) : vec2(wpos.x, -wpos.y);
	float steep = step(0.24, 1.0 - n.y);
	vec2 ruv = mix(wpos.xz, side, steep);
	vec3 grey = texture(rock_c, ruv * 0.12).rgb; grey = mix(vec3(dot(grey, vec3(0.33))), grey, 0.35) * vec3(1.05, 1.02, 0.98);
	vec3 red = mix(texture(strata_c, ruv * vec2(0.075, 0.09)).rgb, texture(strata_c, ruv * vec2(0.019, 0.026)).rgb, 0.45) * 1.08;
	vec3 rock = mix(grey, red, cover.b);
	rock *= 0.72 + 0.4 * texture(rock_c, ruv * 0.021).g * 1.6;
	float k = smoothstep(0.25, 0.62, nm.z + (rock.r - 0.35) * 0.5);
	vec3 col = mix(ground, rock, k);
	// Moss creeps over damp grey ledges.
	col = mix(col, g * vec3(0.7, 0.85, 0.5), k * (1.0 - cover.b) * smoothstep(0.55, 0.8, n.y) * nm.w * 0.75);

	float rough = 0.9;
	if (detail) {
		vec3 gn = mix(texture(grass_n, wpos.xz * 0.40).rgb, texture(forest_n, wpos.xz * 0.36).rgb, fk);
		gn = mix(gn, texture(mud_n, wpos.xz * 0.42).rgb, pk);
		vec3 rn = mix(texture(rock_n, ruv * 0.12).rgb, texture(strata_n, ruv * vec2(0.075, 0.09)).rgb, cover.b);
		vec3 t = mix(gn, rn, k);
		rough = clamp(t.b, 0.45, 1.0);
		vec2 d = (t.xy * 2.0 - 1.0) * mix(0.9 + 0.5 * pk, 1.25, k);
		vec3 tx = abs(n.x) > abs(n.z) ? vec3(0, 0, 1) : vec3(1, 0, 0);
		vec3 flat_n = vec3(d.x, 0.0, -d.y);
		vec3 wall_n = tx * d.x + vec3(0.0, d.y, 0.0);
		n = normalize(n + mix(flat_n, wall_n, steep * k));
	}
	float shore = 1.0 - smoothstep(0.05, 0.55, wpos.y);
	float soak = max(shore, wet);
	col *= mix(1.0, 0.58, soak);
	rough *= mix(1.0, 0.6, soak);
	// Puddles fill wheel ruts and hollows first, following the mud's own relief.
	float low = smoothstep(0.94, 0.72, cover.a) * 0.25;
	float pool = smoothstep(0.42, 0.72, mist_noise(wpos.xz * 0.30 + 3.1)); // where water gathers at all
	float fill = pool * (0.30 + 0.38 * rut) + mist_noise(wpos.xz * 1.7) * 0.16 + low * pool - height * 1.1;
	float puddle = smoothstep(0.17, 0.25, fill) * wet * (1.0 - k) * smoothstep(0.955, 0.985, n0.y) * smoothstep(0.05, 0.35, max(pk, low * 2.5));
	float damp = pk * wet * (1.0 - puddle) * smoothstep(-0.10, 0.20, fill); // dark wet rim
	col *= 1.0 - 0.35 * damp;
	rough *= 1.0 - 0.45 * damp;
	if (puddle > 0.01) {
		col = mix(col, col * 0.22, puddle);
		rough = mix(rough, 0.03, puddle);
		vec2 r = ripples(wpos.xz) * (1.0 - smoothstep(10.0, 28.0, length(VERTEX)));
		n = normalize(mix(n, normalize(vec3(r.x, 1.0, r.y)), puddle));
	}
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	ALBEDO = col * mix(0.55, 1.0, cover.a);
	ROUGHNESS = rough;
	SPECULAR = mix(0.32, 0.55, puddle);
	AO = cover.a * mix(1.0, 0.55, cover.r * shade); // sky light is blocked under the crowns
	AO_LIGHT_AFFECT = 0.35;
	if (plain > 0.5) {
		ALBEDO = mix(mix(mix(vec3(0.24, 0.34, 0.12), vec3(0.15, 0.23, 0.09), step(0.45, cover.r)), vec3(0.34, 0.24, 0.15), step(0.70, cover.g)), vec3(0.36, 0.35, 0.33), step(0.5, nm.z));
		NORMAL = normalize((VIEW_MATRIX * vec4(n0, 0.0)).xyz); ROUGHNESS = 0.95; SPECULAR = 0.2; AO = 1.0;
	}
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
