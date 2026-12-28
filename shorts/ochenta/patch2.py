p='kit/studio/studio.js';s=open(p).read()
a="S.hemi.color.set(M.sky);";assert s.count(a)==1
s=s.replace(a,"if(S.b.tick)S.b.tick(abs,t);"+a)   # sets may move with time (train window)
open(p,'w').write(s)
