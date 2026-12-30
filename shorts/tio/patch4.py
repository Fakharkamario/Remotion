p='kit/studio/rig.js';s=open(p).read()
def r(a,b):
    global s;assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r("import {drawAnimal,bomberBack,","import {chanclaP,floresT,drawAnimal,bomberBack,")
r("if(c.sneakers)sneaker(g,d,dir);","if(c.sneakers)sneaker(g,d,dir);if(c.chanclas)chanclaP(g,d,dir);")
r("    if(c.top==='dungarees'){","    if(c.flores)floresT(g,x,top,bot,bodyW,c);\n    if(c.top==='dungarees'){")
# whole puppet lying on the floor (echado: 1 or -1) or turning in the air (gira: degrees)
r("g.save();g.scale(1/Math.sqrt(sq),sq);","g.save();if(p.echado){g.translate(0,-13);g.rotate(p.echado*Math.PI/2);g.translate(0,50);}if(p.gira){g.translate(0,-50);g.rotate(p.gira*Math.PI/180);g.translate(0,50);}g.scale(1/Math.sqrt(sq),sq);")
open(p,'w').write(s)
