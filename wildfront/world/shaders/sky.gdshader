shader_type sky;
#include "look.gdshaderinc"
uniform bool empty_sky = false; // build stages before the sky step
uniform sampler2D storm_map : filter_linear, repeat_enable; // sqrt-coded, 4x range
uniform float storm = 0.0;
uniform float storm_u = 0.0; // turns the best clouds to face the trail
uniform float storm_light = 1.0;
uniform float lift = 1.0; // keeps the visible sky bright when exposure is held down
uniform float photo_sun = 0.0; // the photo is a clear day: show the moving sun through it
// Gradient atmosphere plus photographed clouds re-lit for the time of day.
uniform sampler2D clouds : filter_linear, repeat_enable;
uniform vec3 zenith : source_color;
uniform vec3 horizon : source_color;
uniform vec3 cloud_light : source_color;
uniform vec3 cloud_shade : source_color;
uniform vec3 sun_dir;
uniform vec3 sun_color : source_color;
uniform float night = 0.0;
uniform float overcast = 0.0;
uniform float drift = 0.0;

float hash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }

void sky() {
	vec3 d = EYEDIR;
	float y = max(d.y, 0.0);
	vec3 c = mix(horizon, zenith, pow(smoothstep(0.0, 0.75, y), 0.62));
	float s = max(dot(d, sun_dir), 0.0);
	c += sun_color * (pow(s, 7.0) * 0.20 + pow(s, 90.0) * 0.45) * (1.0 - overcast * 0.8);
	if (night > 0.05 && !AT_CUBEMAP_PASS) {
		vec3 g = floor(d * 190.0); float h = hash(g);
		c += vec3(0.8, 0.88, 1.0) * step(0.9972, h) * smoothstep(0.05, 0.4, y) * night * (0.4 + 0.6 * hash(g + 9.0)) * smoothstep(0.75, 0.2, length(fract(d * 190.0) - 0.5));
	}
	vec2 uv = vec2(atan(d.x, -d.z) / TAU + 0.5 + drift, 1.0 - 2.0 * asin(clamp(d.y, 0.0, 1.0)) / PI);
	vec2 t = textureLod(clouds, uv, 0.0).rg;
	float cover = clamp(t.r * (1.0 + overcast) + overcast * 0.75, 0.0, 1.0) * smoothstep(0.0, 0.07, d.y);
	vec3 cl = mix(cloud_shade, cloud_light, smoothstep(0.35, 0.95, t.g) * (1.0 - overcast * 0.7));
	cl += sun_color * pow(s, 10.0) * 0.5 * (1.0 - t.r * 0.6);
	c = mix(c, cl, cover * 0.94);
	if (!AT_CUBEMAP_PASS) { c += sun_color * smoothstep(0.99965, 0.99985, s) * 9.0 * (1.0 - cover); }
	c = mix(c, horizon * 0.8, smoothstep(0.02, -0.12, d.y));
	if (storm > 0.0) {
		vec2 suv = vec2(atan(d.x, -d.z) / TAU + storm_u + TIME * 0.0002, 1.0 - 2.0 * asin(clamp(d.y, 0.0, 1.0)) / PI);
		suv.y = min(suv.y, 0.995);
		vec3 s = textureLod(storm_map, suv, 0.0).rgb; s = s * s * 4.0;
		s = mix(s, s * vec3(0.30, 0.29, 0.26), smoothstep(0.0, -0.3, d.y)); // dark ground bounce
		// The visible sky sits below the light it gives, so clouds keep their shape.
		if (!AT_CUBEMAP_PASS) { s = pow(s, vec3(1.18)) * 0.70; }
		s += sun_color * photo_sun * (pow(max(dot(d, sun_dir), 0.0), 60.0) * 0.35 + (AT_CUBEMAP_PASS ? 0.0 : smoothstep(0.99965, 0.99985, dot(d, sun_dir)) * 12.0));
		if (photo_sun > 0.5) { s = mix(s, vec3(0.55, 0.62, 0.72), smoothstep(0.02, -0.25, d.y)); } // snow throws light back
		c = mix(c, s * storm_light, storm);
	}
	if (!AT_CUBEMAP_PASS && mist.x > 0.0) { c = mix(c, mist_tint(vec3(d.x, 0.0, d.z)), clamp(mist.x * 45.0, 0.0, 1.0) * smoothstep(0.30, -0.02, d.y)); }
	if (empty_sky) { c = vec3(0.42, 0.55, 0.68); }
	COLOR = AT_CUBEMAP_PASS ? c : c * lift;
}
