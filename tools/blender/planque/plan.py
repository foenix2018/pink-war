# plan.py nom niveau x0 z0 x1 z1 échelle : plan coté des collisions d'un étage
import json,sys
from PIL import Image,ImageDraw,ImageFont
nom=sys.argv[1];Y,x0,z0,x1,z1,E=map(float,sys.argv[2:8]);L=json.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/plan.json'))
W,H=int((x1-x0)*E),int((z1-z0)*E);im=Image.new('RGB',(W,H),(18,20,26));d=ImageDraw.Draw(im);F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',9)
X=lambda x:(x-x0)*E;Z=lambda z:(z-z0)*E
for x in range(int(x0),int(x1)+1): d.line([(X(x),0),(X(x),H)],fill=(32,35,44) if x%5 else (58,62,78));x%5 or d.text((X(x)+1,0),str(x),fill=(120,130,160),font=F)
for z in range(int(z0),int(z1)+1): d.line([(0,Z(z)),(W,Z(z))],fill=(32,35,44) if z%5 else (58,62,78));z%5 or d.text((0,Z(z)+1),str(z),fill=(120,130,160),font=F)
for r in L['rooms']:
    y=r.get('y') or 0
    if abs(y-Y)<1: b=r['bounds'];d.rectangle([X(b[0]),Z(b[1]),X(b[2]),Z(b[3])],outline=(70,110,90));d.text((X(b[0])+3,Z(b[1])+2),r['name'],fill=(110,190,140),font=F)
C=[c for c in L['colliders'] if c.get('y',0)<Y+2.2 and c.get('y',0)+c.get('height',1)>Y+.05]
for c in C:
    k=c['kind'];col=(150,150,165) if 'wall' in k or 'cloison' in k or 'façade' in k else (120,90,60) if 'rail' in k else (60,90,140) if 'deck' in k or 'roof' in k else (170,110,70)
    d.rectangle([X(c['x']-c['hx']),Z(c['z']-c['hz']),X(c['x']+c['hx']),Z(c['z']+c['hz'])],outline=col,fill=tuple(v//3 for v in col))
for c in C:
    k=c['kind']
    if any(q in k for q in('wall','cloison','rail')): continue
    d.text((X(c['x']-c['hx'])+1,Z(c['z'])-5),k.replace('AEGIS / ','').replace('resistance-','').replace('upper-gallery-','')[:16],fill=(235,215,190),font=F)
for p in L['doors']:
    if abs((p.get('y') or 0)-Y)<1: a=p['width']/2;q=[X(p['x']-a),Z(p['z']),X(p['x']+a),Z(p['z'])] if p['axis']=='z' else [X(p['x']),Z(p['z']-a),X(p['x']),Z(p['z']+a)];d.line(q,fill=(255,70,160),width=3)
for s in L['stations']:
    if abs((s.get('elevation') or 0)-Y)<1: x,z=X(s['x']),Z(s['z']);d.ellipse([x-3,z-3,x+3,z+3],fill=(255,220,60));d.text((x+4,z-4),s['id'],fill=(255,220,60),font=F)
im.save(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/%s.png'%nom);print(im.size,len(C))
