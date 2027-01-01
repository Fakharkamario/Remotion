"""render.py <shot 1|2|3> <start> <end> [--scale 50] [--spp 64] [--step 1] --out DIR --ui DIR"""
import sys, argparse, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
a = argparse.ArgumentParser(); a.add_argument("shot", type=int); a.add_argument("s", type=int); a.add_argument("e", type=int)
a.add_argument("--scale", type=int, default=100); a.add_argument("--spp", type=int, default=40); a.add_argument("--step", type=int, default=1); a.add_argument("--out"); a.add_argument("--ui"); A = a.parse_args()
import garden; from garden import *
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; LEN = {1: 42, 2: 72, 3: 78}
ctx = garden.build(A.shot, A.ui); cam = link(D.objects.new("cam", D.cameras.new("cam"))); S.camera = cam; C = cam.data; C.sensor_width = 36; C.clip_start = .01; C.dof.use_dof = True
lerp = lambda a, b, t: a+(b-a)*t; io = lambda x: (lambda x: x*x*x*(x*(x*6-15)+10))(min(1, max(0, x)))
def pose(f):
    if A.shot == 1:   # overhead drift, then the dive
        u = f/41; k = .425+.105*u+.17*max(0, (f-31)/10)**2.6; d = 50/36*1.16/k; q = max(0, (f-31)/10)**2.4
        return Vector((.06-.05*u+.04*q, -.10+.06*u+.06*q, T+d)), None, R(.8*u-2.2*q), 50, d+.03*q-.5*q, 2.8 if f > 30 else 5.6
    if A.shot == 2:   # lands wide, long glide, launches at the screen
        e = math.exp(-f/5.5); k = .150+.085*(1-e)+.050*f/71; q = max(0, (f-58)/13)**2.4; k += .50*q; k = min(k, .9); d = .346/k*42/36; c = min(1, q*1.3)
        t = Vector((lerp(.02, 0, c), .16, lerp(.90, .868, c))); yaw = R(lerp(-15, 0, c)+6*e+5*min(1, f/71)*(1-c)); return t+Vector((math.sin(yaw)*d, -math.cos(yaw)*d, lerp(.20, .04, c)+.05*e)), t, R(.9*e), 42, d-.3*e, 1.8
    e = math.exp(-f/3.0); q = io((f-34)/36)   # soft landing, rack focus, glide, final push
    k = .38+.17*(1-math.exp(-f/2.6))+.02*f/77+.115*q; d = .346/k*45/36; t = Vector((lerp(.012, .004, q), .15, lerp(.882, .894, q))); yaw = R(lerp(6, 0, q)-5*e)
    return t+Vector((math.sin(yaw)*d, -math.cos(yaw)*d, lerp(.055, .030, q)+.05*e)), t, R(-.9*e), 45, d+.03-.30*e, 2.4
for f in range(-1, LEN[A.shot]+2):
    p, t, roll, lens, foc, fs = pose(max(0, f)); cam.rotation_mode = 'QUATERNION'; cam.location = p
    cam.rotation_quaternion = ((t-p).to_track_quat('-Z', 'Y') if t else Euler((0, 0, 0)).to_quaternion())@Euler((0, 0, roll)).to_quaternion(); C.lens = lens; C.dof.focus_distance = foc; C.dof.aperture_fstop = fs
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_quaternion", frame=f); C.keyframe_insert("dof.focus_distance", frame=f); C.keyframe_insert("dof.aperture_fstop", frame=f)
    for o in garden.animate(ctx, A.shot, f): o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f)
S.render.engine = 'CYCLES'; c = S.cycles; c.samples = A.spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.adaptive_min_samples = 12
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'FAST'
c.max_bounces = 6; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 6; c.transparent_max_bounces = 8 if A.shot == 1 else 12; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 20; c.blur_glossy = 1
S.render.use_persistent_data = True; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .5
S.render.resolution_x = 1920; S.render.resolution_y = 1080; S.render.resolution_percentage = A.scale; S.render.fps = 30
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = {1: 0, 2: 0, 3: 0}[A.shot]
os.makedirs(A.out, exist_ok=True); img = ctx["screen"].node_tree.nodes["IMG"].image
for f in range(A.s, A.e+1, A.step):
    o = f"{A.out}/s{A.shot}_{f:03d}.png"
    if os.path.exists(o): continue
    img.filepath = f"{A.ui}/sales_{min(149, {1: 0, 2: f, 3: 72+f}[A.shot]):03d}.png"; img.reload()
    c.seed = f; S.frame_set(f); S.render.filepath = o; t0 = time.time(); bpy.ops.render.render(write_still=True); print("FRAME", A.shot, f, round(time.time()-t0, 1), flush=True)
