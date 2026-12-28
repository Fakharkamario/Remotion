// Shared by every outdoor material: plain-colour stage, quality and mist.
global uniform float plain;     // 1 = flat colours (used to compare build stages)
global uniform float lean;      // 1 = fewer texture reads, for modest graphics chips
global uniform float snow;      // 1 on the snow map
global uniform vec4 mist;       // density, reference height, drift time, glow
global uniform vec4 mist_color : source_color;
global uniform vec4 mist_glow : source_color;
global uniform vec4 mist_dir;   // towards the brightest sky

float mist_hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y); }
float mist_noise(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(mist_hash(i), mist_hash(i + vec2(1, 0)), f.x), mix(mist_hash(i + vec2(0, 1)), mist_hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 mist_tint(vec3 dir) {
	float a = max(dot(normalize(dir + 1e-4), mist_dir.xyz), 0.0);
	return mix(mist_color.rgb, mist_glow.rgb, a * a * a * mist.w);
}
// Height fog integrated along the view ray, with drifting thick and thin banks.
vec4 mist_at(vec3 world, vec3 eye) {
	if (mist.x <= 0.0) { return vec4(0.0); }
	vec3 ray = world - eye;
	float dist = length(ray);
	float path = max(dist - 7.0, 0.0);
	const float K = 0.11;
	float a = clamp(eye.y - mist.y, -20.0, 60.0); float b = clamp(world.y - mist.y, -20.0, 60.0);
	float dy = b - a;
	float low = abs(dy) < 0.05 ? exp(-K * a) : (exp(-K * a) - exp(-K * b)) / (K * dy);
	vec2 drift = vec2(mist.z, mist.z * 0.35);
	vec2 mid = (eye.xz + ray.xz * 0.6);
	float bank = lean > 0.5 ? 0.5 : mist_noise(mid * 0.055 + drift) * 0.6 + mist_noise(world.xz * 0.13 + vec2(world.y * 0.10) + drift * 1.9) * 0.4;
	float amount = 1.0 - exp(-path * mist.x * (0.30 + 1.25 * min(low, 2.5) * mix(0.35, 1.65, bank)));
	return vec4(mist_tint(ray), min(amount, 0.985));
}

// How much snow lies on a surface: `up` is its world normal's height.
float snow_on(vec3 world, float up, float bias) {
	float n = mist_noise(world.xz * 1.7 + world.y * 1.3);
	if (lean < 0.5) { n = n * 0.6 + mist_noise(world.xz * 6.1 - world.y * 4.0) * 0.4; }
	return snow * smoothstep(0.34, 0.62, up + bias + (n - 0.5) * 0.75);
}
