"""render.py <shot 1|2|3> <start> <end> [--scale 50] [--spp 64] [--step 1] [--out DIR] [--ui DIR]"""
import sys, argparse; sys.path.insert(0, __file__.rsplit('/', 1)[0])
a = argparse.ArgumentParser(); a.add_argument("shot", type=int); a.add_argument("s", type=int); a.add_argument("e", type=int)
a.add_argument("--scale", type=int, default=100); a.add_argument("--spp", type=int, default=64); a.add_argument("--step", type=int, default=1); a.add_argument("--out"); a.add_argument("--ui"); A = a.parse_args()
from lib import *; import scenes, time
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
LEN = {1: 42, 2: 60, 3: 88}
ctx = scenes.night(A.ui) if A.shot == 3 else scenes.day(A.shot, A.ui)
w = D.worlds.new("w"); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (*ctx["world"][:3], 1); bg.inputs[1].default_value = ctx["world"][3]
cam = link(D.objects.new("cam", D.cameras.new("cam"))); S.camera = cam; C = cam.data; C.sensor_width = 36; C.clip_start = .01; C.dof.use_dof = True
ease = lambda x: 1-(1-x)**3
lerp = lambda a, b, t: a+(b-a)*t
def pose(f):
    """Returns camera position, target, roll, lens, focus distance, fstop."""
    if A.shot == 1:    # overhead: creeping push that snaps into a dive
        u = f/41; k = .434+.105*u+.17*max(0, (f-31)/10)**2.6; d = 50/36*1.12/k; q = max(0, (f-31)/10)**2.4
        return Vector((.02+.05*u-.06*q, -.04+.05*u+.02*q, .74+d)), None, R(-.6*u+2.2*q), 50, d+.03*q-.5*q, 2.8 if f > 30 else 5.6
    if A.shot == 2:    # lands wide and soft, racks focus, glides, then launches at the screen
        k = .36+.225*(1-math.exp(-f/2.6))+.022*f/59; q = max(0, (f-49)/10)**2.5; k += .62*q
        d = .346/k*45/36; t = Vector((lerp(-.012, .004, f/59), .13, lerp(.872, .880, min(1, f/12))-.004*q)); e = math.exp(-f/3.2)
        return t+Vector((.05*e-.012+.02*f/59, -d, .055+.05*e-.01*q)), t, R(.8*e), 45, d+.045-.30*e, 2.8
    k = .285+.125*(1-math.exp(-f/5.5))+.055*f/87; x = min(1, max(0, (f-44)/32)); q = x*x*x*(x*(x*6-15)+10); k += .33*q
    d = .655/k*40/36; e = math.exp(-f/5.5)
    t = Vector((lerp(.075, -.02, q)+.0*e, .16, lerp(1.035, 1.132, q))); yaw = R(lerp(9, 2, q)+6*e-2.5*min(1, f/87))
    return t+Vector((math.sin(yaw)*d, -math.cos(yaw)*d, lerp(.10, .012, q)+.03*e)), t, R(-.9*e), 40, d-.3*e, lerp(2.2, 3.2, q)
for f in range(-1, LEN[A.shot]+2):
    p, t, roll, lens, foc, fs = pose(f) if f >= 0 else pose(0)
    if f < 0 or f >= LEN[A.shot]: p = p  # clamp ends; frame range never samples outside by more than half a shutter
    cam.location = p; cam.rotation_mode = 'QUATERNION'
    q = (t-p).to_track_quat('-Z', 'Y') if t else Euler((0, 0, 0)).to_quaternion()
    cam.rotation_quaternion = q@Euler((0, 0, roll)).to_quaternion(); C.lens = lens; C.dof.focus_distance = foc; C.dof.aperture_fstop = fs
    for o, k in ((cam, "location"), (cam, "rotation_quaternion"), (C.dof, "focus_distance"), (C.dof, "aperture_fstop")): (o if o is cam else C).keyframe_insert(k if o is cam else "dof."+k, frame=f)
    for (o, an, rz, f0, dr, i) in ctx.get("notes", []):
        o.location, qq = scenes.note_pose(an, rz, f0, dr, i, f, ctx["T"]); o.rotation_mode = 'QUATERNION'
        if f > -1 and qq.dot(o.get("_q") and __import__("mathutils").Quaternion(o["_q"]) or qq) < 0: qq.negate()
        o.rotation_quaternion = qq; o["_q"] = list(qq); o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_quaternion", frame=f)
S.render.engine = 'CYCLES'; c = S.cycles; c.samples = A.spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.adaptive_min_samples = 12
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'FAST'
c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 10; c.caustics_reflective = c.caustics_refractive = False
c.sample_clamp_indirect = 4; c.blur_glossy = 1; c.use_light_tree = True
S.render.use_persistent_data = True; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .5; S.render.threads_mode = 'AUTO'
S.render.resolution_x = 1920; S.render.resolution_y = 1080; S.render.resolution_percentage = A.scale; S.render.fps = 30
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = {1: .2, 2: .4, 3: 0}[A.shot]
os.makedirs(A.out, exist_ok=True); img = ctx["screen"].node_tree.nodes["IMG"].image
for f in range(A.s, A.e+1, A.step):
    o = f"{A.out}/s{A.shot}_{f:03d}.png"
    if os.path.exists(o): continue
    img.filepath = f"{A.ui}/{ctx['ui']}_{0 if A.shot == 1 else f:03d}.png"; img.reload()
    c.seed = f; S.frame_set(f); S.render.filepath = o; t0 = time.time(); bpy.ops.render.render(write_still=True); print("FRAME", A.shot, f, round(time.time()-t0, 1), flush=True)
