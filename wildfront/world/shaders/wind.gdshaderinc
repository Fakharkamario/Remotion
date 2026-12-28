global uniform vec4 wind; // xz direction * strength, w = gust speed
// COLOR: r flutter, g sway.
vec3 wind_offset(vec3 base, vec3 world, vec4 color, float t) {
	float gust = 0.5 + 0.5 * sin(t * wind.w + dot(base.xz, vec2(0.021, 0.017)));
	gust *= 0.7 + 0.3 * sin(t * wind.w * 2.7 + base.x * 0.13);
	vec3 o = wind.xyz * color.g * (0.35 + gust + 0.15 * sin(t * 1.9 + base.x + base.z));
	o += vec3(sin(t * 5.1 + world.x * 2.3), sin(t * 4.3 + world.z * 2.9), cos(t * 4.7 + world.y * 2.1)) * 0.028 * color.r * (0.4 + gust);
	return o;
}
