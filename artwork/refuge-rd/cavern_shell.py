# Elliptical excavation: continuous scalloped sidewalls + crown, with weathered
# flutes cut by a bedding plane. Geological noise varies along the chamber,
# not per triangle. All units in metres; keep 30 m clear at the pit floor.
from mathutils import noise as ns
def bed(p):
 x,z,h=p
 return ns.fractal(Vector((x*.28,z*.26,h*.32)),.86,2.1,4,noise_basis='PERLIN_NEW')
r=[];cc=82;nn=65
for i in range(nn+1):
 z=18+44*i/nn
 row=[]
 for k in range(cc+1):
  a=k*pi/cc
  if a<.17*pi:
   u=a/(.17*pi);x=-15.3-.26*sin(u*pi);h=-.85+u*5.4;nx,ny=-1,0
  elif a>.83*pi:
   u=(pi-a)/(.17*pi);x=15.3+.26*sin(u*pi);h=-.85+u*5.4;nx,ny=1,0
  else:
   v=(a-.17*pi)/(.66*pi)*pi
   x=-15.3*cos(v);h=4.55+7.65*sin(v)**.86;nx,ny=-cos(v)*.75,sin(v)
  v1=bed((x,z,h)); strata=sin(h*2.7+.26*x+.19*z+1.6*v1);long=ns.noise(Vector((x*.105,z*.12,h*.15)))
  bump=1.02*v1+1.24*long+.26*abs(strata)**.58+1.16*(sin(z*.32+x*.15)**3)+.52
  if h>5.0:bump+=.65*ns.noise(Vector((x*.19,z*.22,h*.12)))
  if h<4.7: bump=max(-.16,bump)
  if h>4.7 and z>46:h+=2.8*sin(pi*min(1,(z-46)/16))+.95
  row.append((x+nx*bump,z,h+ny*bump))
 r.append(row)
vs=[p for row in r for p in row];fs=[]
for i in range(nn):
 for k in range(cc):
  a=i*(cc+1)+k;b=a+1;c=a+cc+1;d=c+1
  fs.extend([(a,c,b),(b,c,d)] if (i+k)%2 else [(a,c,d),(a,d,b)])
o=poly('Voûte continue | grès de la première cavité',vs,fs,rocks[2])
for f in o.data.polygons:f.use_smooth=True
# End faces meet the vault and leave only the actual portal cut in the near face.
for sg in [-1,1]:wall('z',-17.5 if sg<0 else 2.64,-2.64 if sg<0 else 17.5,20,-1,-.8,15.65)
wall('z',-17.5,17.5,60,1,-.8,15.65)
