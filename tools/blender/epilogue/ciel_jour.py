# ciel du marché (neuf heures moins vingt) : mêmes nuages, éclaircis ; bleu pâle en haut, voile chaud côté soleil
import os
exec(open(os.path.dirname(os.path.abspath(__file__))+'/ciel_ep.py').read().split('def film')[0].replace("ecrit(S+'aube.hdr'","0 and ecrit(S+'aube.hdr'"))
def film(x): x=np.clip(x,0,None);return np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)
def srgb(x): return np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
def grain(x): return x+np.random.default_rng(3).normal(0,.004,x.shape[:2])[...,None]
lum=b.mean(2,keepdims=True);bas=gf(gf(lum,w*.02,axis=1,mode='wrap'),h*.03,axis=0);nuage=np.clip(lum/np.maximum(bas,1e-6),.45,2.2)
e=np.clip(el/90,0,1);azur=np.array([.30,.50,.92])*(1-e)**2.2*0+np.array([.34,.53,.90])*(.55+.45*(1-e)**3)+np.array([.62,.55,.42])*np.exp(-np.maximum(el,0)/9.)
d=np.exp(-((np.arange(w)/w-(.5+np.arctan2(-.905,-.13)/(2*np.pi))+.5)%1-.5)**2/(2*.10**2))[None,:,None];azur=azur+d*np.exp(-np.abs(el-23.6)/20.)*np.array([1.5,1.22,.86])*1.05
j=azur*(.40+.60*nuage)+np.clip(nuage-1.02,0,1.2)*np.array([.62,.56,.52])*.9
k_=np.clip(-el/8,0,1);sol=np.array([.40,.38,.40]);j=j*(1-k_)+(gf(j[int(h*.47):int(h*.49)].mean(0,keepdims=True),w*.06,axis=1,mode='wrap')*.45+sol*.40)*k_
ecrit(S+'jour.hdr',j[::2,::2]);print('moy jour',j[:h//2].mean((0,1)))
c=film(j*np.array([.46,.50,.58]));im=Image.fromarray((np.clip(grain(srgb(c)),0,1)*255).astype('u1'));im.save(D+'ciel-j.webp',quality=86,method=6);im.resize((2048,1024),Image.LANCZOS).save(D+'ciel-j-m.webp',quality=86,method=6);im.resize((1600,800)).save(S+'ciel3.jpg',quality=86)
