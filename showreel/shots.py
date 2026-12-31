# Shot choreography (exec'd inside scene.py). 30 fps, 120 bpm -> one beat = 15 frames.
CLK_Z = 15.
def shot_ab():
    """0-101: T-minus clock in the clouds, whip down to the logo, rocket blasts out of it."""
    cam.dof.use_dof=True; cam.dof.aperture_fstop=.35
    ck, dg = clock(); order=[('03',-9),('02',15),('01',30),('00',45)]
    inst('slab', BLACK); rk, fl = rocket()
    softbox((0,0,CLK_Z),(5,2.5),(-4,-5,5),420); softbox((0,0,CLK_Z),(1.2,5),(6,-4,1),160)
    softbox((0,0,0),(4,3),(-5,-5,5),420); softbox((0,0,0),(1.2,6),(6,-4,1),200)
    slot = Vector(((768-633)/100, 0, (502-401)/100)) - AXV*.79
    dist = lambda f: 0 if f < 84 else .036*(f-84)**2.05
    rp = lambda f: slot + AXV*dist(f) + Vector((0,-.02,0))
    for f in FR:
        # clock: drops in, takes a hit on each digit, then is sucked upward
        z = CLK_Z + 7*(1-spring(f+7, .30, .17)) + 12*max(0, (f-49)/10)**2.2; h = sum(hit(f-t) for t in (15,30,45)); b = max([math.exp(-.3*(f-t)) for t in (15,30,45) if f >= t] or [0])
        key(ck, f, loc=(0,0,z), rot=(-6+4*math.sin(f*.09)+3*h, 5*math.sin(f*.07+1)*1. + 4*h, 24*(1-spring(f, .22, .09))-10+5*math.sin(f*.06)), scale=1+.13*b)
        cur=[k for k, t in order if f >= t][-1]
        for k, o in dg.items(): key(o, f, scale=1. if k == cur else 0)
        # rocket: seated in the logo, trembles, leaves
        q = ss(68, 84, f); j = q*(1-ss(84, 90, f)); sh = Vector((math.sin(f*7.1), 0, math.cos(f*8.3)))*.018*j
        key(rk, f, loc=rp(f)+sh-AXV*.07*ss(74,83,f)*(1-ss(83,86,f)), q=Q_LOGO @ Quaternion((0,0,1), .05*j*math.sin(f*5)), scale=1)
        flame_key(fl, f, .75*ss(68, 80, f)+.55*ss(83, 88, f))
        # camera
        w = sss(46, 63, f); cz = mix(CLK_Z, .0, w); push = -.35*sum(math.exp(-.22*(f-t)) for t in (15,30,45) if f >= t)
        fo = ss(82.5, 94, f)*.95; tg = Vector((0,0,cz)) + (rp(f)-slot)*fo + sh*1.5
        look(f, tg+Vector((.15*math.sin(f*.05)-.5*(1-w), -mix(11.0, 10.4, w)-push*-1+1.9*ss(60,86,f)-1.1*w, .1)), tg, roll=-3*(1-ss(0,14,f))+2.5*ss(84,100,f), lens=50)
    for sgn in range(2):   # exhaust: down the swoosh of the logo
        rng=np.random.default_rng(5+sgn)
        for i, te in enumerate(np.arange(70, 96, .55)):
            o=inst('puff', PUFF); o.rotation_euler=Euler(rng.uniform(0,6.28,3)); s=rng.uniform(.3,.6)*(.75+.7*ss(78,86,te)); vel=-AXV*rng.uniform(.10,.17)+Vector(rng.normal(size=3))*.022
            p0=slot-AXV*.95
            for f in FR:
                t=f-te
                if t < -1.5: continue
                tt=max(t,0); a=1-math.exp(-.12*tt); swoosh=Vector((-.35,-.05*sgn,-1.1))*a**2
                key(o, f, loc=p0+vel*a/.12+swoosh+Vector((0,0,.006*tt)), scale=s*(1-math.exp(-.16*tt)))
    trail(lambda t: rp(t)-AXV*1.0, (85, 101), life=40, size=.62, spread=.10, rate=2.4)
    spec=[('c0',(-4.6,5,CLK_Z-2.8),1.7,10),('c1',(4.6,7,CLK_Z-1.6),1.5,0),('c3',(-3.4,9,CLK_Z+2.6),1.6,40),('c2',(5.2,12,CLK_Z+3.2),1.7,0),('c4',(-7,16,CLK_Z+.2),1.8,0),('c3',(2.6,14,CLK_Z-3.6),1.5,0),
          ('c0',(4.5,-3.6,CLK_Z-3.0),.75,60),('c1',(-3.4,-4.2,CLK_Z-6.),.8,0),('c2',(3.6,2,CLK_Z-6.5),1.4,20),('c4',(-4,8,8),1.6,0),('c0',(5,8,6.2),1.8,0),('c2',(-5.2,4,4.6),1.3,0),('c3',(3.9,6,3.6),1.4,0),
          ('c0',(-4.7,2.4,-2.6),1.6,0),('c2',(4.4,2.6,-2.5),1.35,30),('c4',(0,5,-3.1),1.7,0),('c1',(-1.6,1.6,-2.75),.95,0),('c1',(2.0,1.2,-2.7),.8,80),('c2',(-7,9,-1.8),1.7,0),('c0',(7.6,9,-1.6),1.9,0),('c3',(-2.6,-2.6,-2.6),1.0,0),('c3',(2.9,-2.7,-2.55),.9,70),
          ('c3',(-3.6,8,2.0),1.0,0),('c1',(8,7,4.8),1.4,0),('c2',(10,5,7.6),1.6,0),('c0',(4.2,7,9.8),1.7,0),('c4',(13,8,11),1.6,0),('c2',(8.5,3,11.5),1.3,0),('c0',(1.5,16,6.5),2.0,0),
          ('c4',(-1,20,-1.2),2.4,0),('c1',(-8,20,3.5),1.8,0)]
    for ob in clouds(spec):          # the upper cloud field streams past while we count down
        z0=ob.location.z; k=ss(8,12,z0)*(1.0 if ob.location.y < 9 else .55)
        if k:
            for f in FR: key(ob, f, loc=(ob.location.x, ob.location.y, z0+k*(3.4-.17*min(f,58))))

def shot_c():
    """102-131: chase. The rocket rolls toward us, clouds rush by, it blows past the lens."""
    cam.dof.use_dof=True; cam.dof.aperture_fstop=.4
    rk, fl = rocket(); D=Vector((.50,-.72,.36)).normalized(); f0=102
    softbox((0,0,0),(5,3),(-5,-6,5),500); softbox((0,0,0),(1.5,6),(6,-3,1),220)
    cp=Vector((0,-7.2,.35)); mid=lambda f: Vector((.25*math.sin(f*.22), 0, .22*math.sin(f*.3+1)))
    def pos(f):
        a=ss(102,109,f); b=max(0,(f-120)/11)
        return Vector((-1.9,2.5,-1.6))*(1-a)+mid(f)+Vector((1.5,-9.8,1.25))*b**2.2
    for f in FR:
        p=pos(f); v=D*1.0+(pos(f+.5)-pos(f-.5))*.8
        key(rk, f, loc=p, q=heading(v, mix(-.5, 2*math.pi-.45, sss(103,121,f))), scale=1.25); flame_key(fl, f, 1.35)
        look(f, cp+Vector((math.sin(f*2.3)*.02,0,math.cos(f*2.9)*.02)), (p*.35 if f < 122 else pos(122)*.35), roll=mix(-9, 7, ss(102,131,f)), lens=42, focus=max(1.5, (cp-p).length))
    V=.80
    rng=np.random.default_rng(3)
    for te in np.arange(88, 131.5, .42):          # smoke left behind, sweeps backwards relative to the rocket
        o=inst('puff',PUFF); o.rotation_euler=Euler(rng.uniform(0,6.28,3)); s=rng.uniform(.5,.95); j=Vector(rng.normal(size=3))*.10
        for f in FR:
            t=f-te
            if t < -1.5: continue
            tt=max(t,0); key(o, f, loc=pos(max(te,102))-D*1.35+j*(1+tt*.12)-D*V*.55*tt, scale=s*(1-math.exp(-.3*tt))*(1+.05*tt)*(1+1.6*ss(121,131,te)))
    names=['c0','c1','c2','c3','c4']; rng=np.random.default_rng(12); n=0
    while n < 40:
        th=rng.uniform(0,2*math.pi); r=rng.uniform(4.2,13); s=rng.uniform(-22,24)
        u=D.cross(Vector((0,0,1))).normalized(); w=u.cross(D); p=u*math.cos(th)*r*1.3+w*math.sin(th)*r+D*s
        # keep the camera's own corridor clear
        if min((p-D*V*(f-f0)*1.0-cp).length for f in FR) < 3.4: continue
        k=names[rng.integers(5)]; sc=rng.uniform(.9,1.7); o=inst(k,CLOUD,None,rot=(0,0,rng.uniform(-30,30)),scale=sc); n+=1
        for f in FR: key(o, f, loc=p-D*V*(f-f0))

def shot_d():
    """132-299: rocket sweeps across, SHOWREEL 2026 inflates in its wake, props pop on the eighths, loop and park."""
    cam.dof.use_dof=True; cam.dof.aperture_fstop=.55
    softbox((0,0,1),(9,3),(-6,-7,8),1500); softbox((0,0,1),(1.6,8),(11,-5,1),600); softbox((0,0,0),(10,1.2),(0,-9,-4),260)
    rk, fl = rocket(); RS=1.25; PARK=Vector((6.1,-.5,3.25))
    K=[(128,-10,-3,-8),(134,-7.8,-2.6,-2.9),(140,-5.0,-2.4,.2),(147,-1.6,-2.4,1.15),(154,2.3,-2.2,.9),(161,5.9,-1.4,1.0),(167,7.25,-.9,2.25),(173,6.5,-.5,3.45),(179,4.95,-.4,3.4),(186,4.45,-.4,2.6),(196,5.35,-.5,2.75),(206,*PARK),(330,*PARK)]
    fs=[k[0] for k in K]; cs=[CubicSpline(fs[:-1],[k[i] for k in K[:-1]],bc_type=('not-a-knot','clamped')) for i in (1,2,3)]
    pos=lambda f: Vector([float(c(min(f,206))) for c in cs])
    for f in FR:
        p=pos(f); v=pos(f+.4)-pos(f-.4); w=ss(188,205,f); q=heading(v if v.length>1e-3 else AXV, 2*math.pi*sss(136,162,f)*1.)
        q=q.slerp(Q_LOGO @ Quaternion((0,0,1), math.radians(-18)), w); bob=ss(204,216,f)
        key(rk, f, loc=p+Vector((0,0,.10*math.sin((f-206)*.105)))*bob, q=Quaternion((0,1,0), .05*math.sin(f*.08)*bob) @ q, scale=RS); flame_key(fl, f, mix(1.25,.62,w))
    trail(lambda t: pos(t)-(pos(t+.4)-pos(t-.4)).normalized()*1.35, (132, 200), life=20, size=.40, spread=.06, rate=2.2)
    # --- letters
    def word(s, cap, z, ytilt, lift, starts, m, gap, y=0):
        ws=[]; 
        for ch in s: v=np.load(f'{A.cache}/L_{ch}.npz')['v'][:,0]; ws.append((v.min()*cap, v.max()*cap))
        W=sum(b-a for a,b in ws)+gap*(len(s)-1); x=-W/2
        for i,ch in enumerate(s):
            me=load('L_'+ch); 
            if m is CHROME and ch not in '26' + '0': pass
            if not me.materials: me.materials.append(m)
            h=empty('h'+ch); o=link(bpy.data.objects.new(ch, me), h); a,b=ws[i]; cx=x-a; x+=b-a+gap
            u=2*(cx/W); base=Vector((cx, y+ (.0 if i%2 else -.12), z+lift[i])); T=starts[i]
            for f in FR:
                t=f-T; sp=spring(t,.40,.15); th=spring(t-2,.46,.13); spin=(1-(1-cl(t/15))**3); idle=ss(T+18,T+40,f)
                imp=hit(f-165,.14,.75)*.05
                key(h, f, loc=base+Vector((0,-.9*math.sin(math.pi*cl(t/12)),.045*idle*math.sin(f*.085+i*.8))), rot=(2.5*idle*math.sin(f*.07+i), ytilt[i]+1.6*idle*math.sin(f*.06+i*1.3), -360*(1-spin)+7*idle*math.sin(f*.055+i*.7)), scale=1)
                key(o, f, scale=(cap*sp*(1+imp), cap*max(.0,mix(.22*min(1,sp*2),1,th)), cap*(sp+.10*(sp-th))*(1-imp)))
        return W
    word('SHOWREEL',2.02,.95,[-7,3,-3,2,-2,4,-3,7],[-.14,.14,-.02,.12,.0,.1,-.06,-.1],[139,141,143.5,146,148.5,151,153.5,156],BLACK,-.09)
    word('2026',1.7,-1.25,[-5,2,-3,5],[-.02,.05,-.03,.04],[152,154.5,157,159.5],CHROME,-.02,y=-.25)
    # --- props: one per eighth note from the drop
    cp_, arm = clapper(); ck, dg = clock(); 
    P=[(cp_,(-4.95,-.9,-1.55),(4,-10,14),.92,165),(playkey(),(4.75,-.4,-1.35),(-8,12,-24),.82,172.5),(cine(),(-5.3,.3,2.95),(6,-8,20),.84,180),(ck,(3.3,-1.1,-2.85),(-14,5,-16),.66,187.5),
       (phones(),(-.1,.9,2.95),(-14,6,-20),.92,195),(coin(),(-2.75,-.9,-2.85),(6,0,16),.68,202.5),(curs(),(6.55,-1.0,-.35),(0,-6,-14),.62,210),(mega(),(-6.85,.1,.75),(38,-62,0),.74,217.5)]
    for i,(o,l,r,s,T) in enumerate(P):
        for f in FR:
            t=f-T; sp=spring(t,.42,.17); idle=ss(T+10,T+35,f)
            key(o, f, loc=Vector(l)*mix(.72,1,cl(sp,0,1.2))+Vector((0,0,.09*idle*math.sin(f*.075+i*1.7))), rot=(r[0]+4*idle*math.sin(f*.05+i), r[1]+4*idle*math.sin(f*.063+i*2), r[2]+130*(1-spring(t,.25,.17))+7*idle*math.sin(f*.045+i*1.1)), scale=s*sp)
    for f in FR:
        a=20*(1-sss(218,225,f))+15*sss(236,262,f)+hit(f-225,.35,1.2)*4*(f>=225); key(arm, f, rot=(0,-max(a,0),0))
    for f in FR:
        for k,o in dg.items(): key(o, f, scale=1. if k == '00' else 0)
    rng=np.random.default_rng(8)
    for i,(x,z,s) in enumerate([(-4.3,3.75,.26),(-7.35,-.75,.2),(2.55,3.35,.2),(7.35,-2.5,.28),(-1.3,-3.15,.2),(3.0,-1.05,.24),(-3.35,-1.25,.22),(7.6,1.7,.2),(-7.7,2.2,.22),(1.5,-3.0,.16)]):
        o=diamond(1.); T=165+i*2.2; y=rng.uniform(-1,.8)
        for f in FR: key(o, f, loc=(x,y,z+.1*math.sin(f*.07+i*2)), rot=(0,0,f*3.2+i*40), scale=s*spring(f-T,.45,.16))
    # --- camera: rise with the rocket, settle on the drop, slow push
    for f in FR:
        a=ss(130,158,f); d=mix(22.5,20.6,a)-1.0*ss(160,300,f)-.0*f; k=hit(f-165,.16,1.1)*.10; dx=-1.6*(1-a)
        tg=Vector((dx,0,mix(-1.2,.12,a)+k)); look(f, (dx*1.5+.9*math.sin((f-165)*.012)*ss(160,200,f), -d+abs(k)*2, mix(-1.4,.35,a)+k), tg, roll=mix(-5,0,a)+k*2, lens=43)
    spec=[('c4',(-6.5,3,-5.1),2.1,0),('c0',(-2.2,2.2,-5.2),1.9,20),('c2',(2.4,2.6,-5.35),1.9,0),('c4',(6.8,3.2,-5.2),2.0,180),('c0',(-9.6,1.4,-5.0),2.0,60),('c0',(9.8,1.6,-4.9),2.1,-30),('c1',(-4.8,-.8,-5.5),1.4,0),('c1',(.4,-1.2,-5.7),1.4,0),('c1',(5.2,-1.,-5.6),1.5,0),
          ('c2',(-6,8,-4.6),2.6,0),('c0',(1,9,-4.8),2.8,0),('c2',(8,9,-4.3),2.7,40),('c4',(-13,10,-4),2.6,0),('c4',(14,11,-4),2.6,0),('c2',(-1,16,-5.2),3.4,90),
          ('c0',(11.6,7.5,.3),1.6,0),('c1',(-11.2,7,.3),1.55,0),('c3',(-6.6,11,5.6),1.6,0),('c3',(12.2,10,.0),1.2,0),('c3',(3.2,13,6.6),1.2,40),('c1',(-13.5,14,5.2),1.6,0)]
    names=clouds(spec)
