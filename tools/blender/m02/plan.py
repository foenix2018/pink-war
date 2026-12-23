import json,numpy as np;from PIL import Image,ImageDraw
M=json.load(open('src/meta.json'));s=11;X0,X1,Z0,Z1=-22,132,-104,30
im=Image.new('RGB',(int((X1-X0)*s),int((Z1-Z0)*s)),'white');d=ImageDraw.Draw(im)
col={'AEGIS':'#0050c0','Quartier':'#c04000','Annexe':'#008060','Boutique':'#a000a0','Carrefour':'#806000','Terrasse':'#ff0060','Archives':'#208000','Grande':'#00a0c0'}
for q in M:
    c=next((v for k,v in col.items() if q['top'].startswith(k)),None)
    if not c or not q['box']: continue
    z=np.load(f"src/{q['i']}.npz");P=z['p'][z['i']];n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    ylo,yhi=P[...,1].min(1),P[...,1].max(1);k=(np.abs(n[:,1])<.3)&(yhi-ylo>.25)
    for t in P[k]:
        e=[(t[i],t[(i+1)%3]) for i in range(3)];a,b=max(e,key=lambda e:np.hypot(e[0][0]-e[1][0],e[0][2]-e[1][2]));d.line([((a[0]-X0)*s,(a[2]-Z0)*s),((b[0]-X0)*s,(b[2]-Z0)*s)],fill=c)
for x in range(-20,132,10): d.line([((x-X0)*s,0),((x-X0)*s,im.height)],fill='#cccccc');d.text(((x-X0)*s+2,2),str(x),fill='red')
for z in range(-100,30,10): d.line([(0,(z-Z0)*s),(im.width,(z-Z0)*s)],fill='#cccccc');d.text((2,(z-Z0)*s+2),str(z),fill='red')
im.save('plan.png');print(im.size)
