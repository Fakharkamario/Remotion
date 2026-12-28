shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
#include "look.gdshaderinc"
// The snow map's ground: drifts, thawed golden patches, streaked grey cliffs, ice.
uniform sampler2D height_map : filter_nearest, repeat_disable;
uniform sampler2D normal_map : filter_linear_mipmap, repeat_disable; // xy normal, z cliff, w bare grass
uniform sampler2D cover_map : filter_linear_mipmap, repeat_disable;  // forest, trail, ice, occlusion
uniform sampler2D snow_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D thaw_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D grass_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D rock_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D snow_n : filter_linear_mipmap, repeat_enable;
uniform sampler2D thaw_n : filter_linear_mipmap, repeat_enable;
uniform sampler2D rock_n : filter_linear_mipmap, repeat_enable;
uniform bool detail = true;
uniform float shade = 1.0;
const float SIZE = 1024.0;
varying vec3 wpos;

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
	float near = 1.0 - smoothstep(12.0, 60.0, length(VERTEX));
	float n1 = mist_noise(wpos.xz * 0.9); float n2 = mist_noise(wpos.xz * 3.7 + 11.0); float n3 = mist_noise(wpos.xz * 0.11 + 4.0);

	// Snow: a bright blue-white, never pure white, greyer in hollows.
	float sc = dot(texture(snow_c, wpos.xz * 0.21).rgb, vec3(0.333)); float sc2 = dot(texture(snow_c, wpos.zx * 0.043 + 0.3).rgb, vec3(0.333));
	vec3 drift = vec3(0.640, 0.715, 0.810) * (0.86 + 0.45 * (sc - 0.33)) * (0.92 + 0.26 * (sc2 - 0.33)) * (0.94 + 0.10 * n3);
	// Thawed edge: scanned slush over earth, then bare golden turf.
	vec3 slush = texture(thaw_c, wpos.xz * 0.33).rgb; float white = smoothstep(0.32, 0.62, dot(slush, vec3(0.333)));
	vec3 turf = texture(grass_c, wpos.xz * 0.40).rgb; turf = mix(vec3(dot(turf, vec3(0.45))), turf, 0.4) * vec3(1.55, 0.98, 0.48) * (0.7 + 0.5 * n1);
	float bare = nm.w + (n1 - 0.5) * 0.35 + (n2 - 0.5) * 0.22;
	vec3 g = mix(mix(drift, mix(slush * vec3(1.0, 0.90, 0.76), drift, white), smoothstep(0.34, 0.52, bare)), mix(turf, drift, white * 0.55), smoothstep(0.55, 0.78, bare));
	// Trodden trail: packed grey snow with earth showing in the two ruts.
	float trail = (1.0 - cover.g) * 6.0 + (n1 - 0.5) * 1.1 + (n2 - 0.5) * 0.6;
	float pk = 1.0 - smoothstep(1.2, 2.6, trail);
	float rut = pk * (1.0 - smoothstep(0.10, 0.62, abs(trail - 0.85)));
	g = mix(g, mix(drift * 0.80, slush * vec3(0.92, 0.84, 0.74), 0.12 + 0.55 * rut), pk);
	g = mix(g, g * vec3(0.86, 0.88, 0.90) , smoothstep(0.35, 0.8, cover.r) * 0.6 * smoothstep(0.35, 0.7, n2)); // needles under the pines

	// Cliffs: grey stone streaked with orange mineral, snow on every ledge.
	vec2 side = abs(n.x) > abs(n.z) ? vec2(wpos.z, -wpos.y) : vec2(wpos.x, -wpos.y);
	float steep = step(0.22, 1.0 - n.y);
	vec2 ruv = mix(wpos.xz, side, steep);
	vec3 rk = texture(rock_c, ruv * 0.11).rgb; float rl = dot(rk, vec3(0.333)); float r2 = dot(texture(rock_c, ruv * 0.023 + 0.4).rgb, vec3(0.333));
	vec3 rock = vec3(0.90, 0.92, 0.98) * mix(rl, r2, 0.45) * (0.62 + 0.9 * r2);
	float streak = smoothstep(0.52, 0.78, mist_noise(vec2(side.x * 0.55, wpos.y * 0.045)) * 0.7 + mist_noise(vec2(side.x * 2.1, wpos.y * 0.10 + 7.0)) * 0.4 + (rl - 0.3) * 0.4);
	rock = mix(rock, vec3(0.52, 0.27, 0.10) * (0.45 + 1.6 * rl), streak * 0.62);
	rock *= 0.72 + 0.42 * smoothstep(0.30, 0.55, mist_noise(vec2(side.x * 0.10, wpos.y * 0.62))); // strata
	vec3 rn = texture(rock_n, ruv * 0.11).rgb;
	float ledge = smoothstep(0.42, 0.72, n.y + (rn.y - 0.5) * 1.5 + (n2 - 0.5) * 0.45 + (mist_noise(vec2(side.x * 0.35, wpos.y * 0.9)) - 0.5) * 0.55);
	float k = smoothstep(0.30, 0.55, nm.z + (rl - 0.32) * 0.6);
	vec3 col = mix(g, mix(rock, drift, ledge), k);
	float stone = k * (1.0 - ledge);

	float ice = smoothstep(0.42, 0.60, cover.b + (n1 - 0.5) * 0.22);
	float rough = 0.74; float spec = 0.36;
	if (detail) {
		vec3 sn = texture(snow_n, wpos.xz * 0.21).rgb; vec3 tn = texture(thaw_n, wpos.xz * 0.33).rgb;
		vec3 t = mix(mix(sn, tn, max(smoothstep(0.34, 0.55, bare), pk * 0.8)), rn, stone);
		vec2 d = (t.xy * 2.0 - 1.0) * mix(1.15, 1.35, stone);
		// Wind ripples combed across open drifts.
		float comb = sin(dot(wpos.xz, vec2(1.9, 1.1)) + mist_noise(wpos.xz * 0.35) * 7.0) * near * (1.0 - stone) * (1.0 - pk) * 0.075;
		d += vec2(0.86, 0.50) * comb;
		vec3 tx = abs(n.x) > abs(n.z) ? vec3(0, 0, 1) : vec3(1, 0, 0);
		n = normalize(n + mix(vec3(d.x, 0.0, -d.y), tx * d.x + vec3(0.0, d.y, 0.0), steep * stone) * (1.0 - ice * 0.9));
		rough = mix(0.70, clamp(rn.b, 0.5, 1.0), stone);
		// Crystals catching the sun as the eye moves.
		vec2 grit = floor(wpos.xz * 95.0); float spark = step(0.9965, mist_hash(grit + floor(dot(CAMERA_POSITION_WORLD, vec3(2.3, 1.7, 2.9)) * 0.9)));
		EMISSION = vec3(0.85, 0.93, 1.0) * spark * near * (1.0 - stone) * (1.0 - ice) * (1.0 - pk) * 0.55 * shade * smoothstep(14.0, 4.0, length(VERTEX));
	}
	if (ice > 0.01) { // swept lake ice: deep blue-green, white fractures, snow drifting over
		float c1 = smoothstep(0.035, 0.0, abs(mist_noise(wpos.xz * 0.22) - 0.5)) + smoothstep(0.022, 0.0, abs(mist_noise(wpos.xz * 0.61 + 9.0) - 0.5)) * 0.6;
		float veil = smoothstep(0.42, 0.72, mist_noise(wpos.xz * 0.085 + 3.0) * 0.7 + n1 * 0.3);
		vec3 deep = mix(vec3(0.055, 0.19, 0.25), vec3(0.16, 0.36, 0.42), n3) + vec3(0.42, 0.52, 0.55) * clamp(c1, 0.0, 1.0) * 0.55;
		float clearI = ice * (1.0 - veil);
		col = mix(col, deep, clearI); rough = mix(rough, 0.13, clearI); spec = mix(spec, 0.55, clearI);
	}
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	ALBEDO = col * mix(0.72, 1.0, cover.a);
	ROUGHNESS = rough; SPECULAR = spec;
	AO = cover.a * mix(1.0, 0.70, cover.r * shade); AO_LIGHT_AFFECT = 0.25;
	BACKLIGHT = vec3(0.10, 0.15, 0.21) * (1.0 - stone) * (1.0 - ice); // light carried through snow
	FOG = mist_at((INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xyz, CAMERA_POSITION_WORLD);
}
