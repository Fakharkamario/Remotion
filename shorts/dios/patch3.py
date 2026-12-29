p='kit/studio/studio.js';s=open(p).read()
a="if(l.who===a.id&&";assert s.count(a)==1
s=s.replace(a,"if(l.who===(this.s.cast[a.id].voz||a.id)&&")   # one voice may belong to several costumes
open(p,'w').write(s)
