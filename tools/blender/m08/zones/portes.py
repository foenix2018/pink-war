# grandes portes du complexe : vantaux mobiles et seuils, éclairés des deux côtés
from zones.n8 import *
CENTRE=(0.,2.,0.);DMAX=100;SALE=.9;MOUILLE=0;EXPO=2.6;COUPE=1.;POSE=0;KVU=1
P=[('portique','z',-5,60,6,5,'vols','ledm',(WA,FR)),('sas','z',-5,20,6,5,'laqg','ledm',(WA,MA)),('securite','z',-5,-10,6,5,'laqg','ledr',(RO,MA)),('archives','x',-40,-70,6,5,'laqg','ledm',(FR,FR)),('galerie','z',-35,-48,6,5,'laqg','ledm',(FR,FR)),('toit','z',75,-70,6,5,'riv','ledr',(FR,CY)),('ascenseur','x',-1.25,88,4,4,'riv','ledm',(WA,FR))]
def geometrie():
    k=debut()
    for n,ax,f,c,w,h,m,led,_ in P:
        porte8(k,n,ax,f,c,w,h,m,None,led,.17);a,b=((c-w/2,.012,f-.36),(c+w/2,.012,f+.36)) if ax=='x' else ((f-.36,.012,c-w/2),(f+.36,.012,c+w/2));k.entre('larm',(a[0],-.02,a[2]),(b[0],.014,b[2]),.004)
        for q in(-.05,.05): k.boite('noir',*((c,.015,f+q) if ax=='x' else (f+q,.015,c)),*((w,.004,.03) if ax=='x' else (.03,.004,w)),0)
    for n,ax,f,c,w,h,m,led,L in P:
        for s,t in((-1,L[0]),(1,L[1])):
            for u in(-1.6,1.6): p=(c+u,4.6,f+s*3.) if ax=='x' else (f+s*3.,4.6,c+u);lum(p,70,FR if t in(MA,RO) else t);
            if t in(MA,RO): p=(c,2.6,f+s*2.4) if ax=='x' else (f+s*2.4,2.6,c);lum(p,26,t)
    # portillons des deux tours de guet : un seul vantail, qui coulisse vers le sud
    for i,(x,z) in enumerate(((96.06,54.70),(96.10,87.97))):
        q=f'quai-guet-{i}-porte';piece(k,('laqg','graph','galva','caout','ledm','acier'),q);m=lambda n:n+'@'+q;X,Z=x-1.54,z-.76
        k.boite(m('laqg'),X,1.12,Z,.07,2.22,1.55,.004)
        for s in(-1,1):
            for u in(-.68,.68): k.boite(m('graph'),X+s*.045,1.12,Z+u,.03,2.2,.15,.006)
            for y in(.12,.86,1.56,2.13): k.boite(m('graph'),X+s*.045,y,Z,.03,.16,1.24,.006)
            for j in range(5): k.boite(m('galva'),X+s*.040,.36+j*.075,Z,.02,.03,1.0,.004)
            k.boite(m('ledm'),X+s*.062,1.21,Z+.68,.006,.5,.02,.001);k.cyl(m('acier'),(X+s*.10,.98,Z-.5),(X+s*.10,1.42,Z-.5),.014,n=8);[k.boite(m('acier'),X+s*.075,y,Z-.5,.05,.03,.03,.004) for y in(1.0,1.40)]
        lum((X-1.4,2.5,Z),20,WA);lum((X+1.3,2.2,Z),10,WA)
    geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [((c+u,1.7,f+s*d) if ax=='x' else (f+s*d,1.7,c+u)) for n,ax,f,c,w,h,m,l,L in P for s in(-1,1) for d in(1.2,4.) for u in(-1.8,1.8)]+[(x+d,1.6,z) for x,z in((94.5,53.9),(94.55,87.2)) for d in(-1.5,.9)]
def lumieres(g): nuit8(g,.03);lampes8(g,geometrie.lum)
