"""Relevés à l'échelle du regard. Plafonds des annexes sur les cloisons réelles; décor de fond 3D hors aire physique."""
for k,rm in enumerate(D['rooms']):
 zone=rm['id'];sec=rm['room'];x,y,z=rm['x'],rm['y'],rm['z'];w,d=rm['w'],rm['d'];dx=(1 if rm['door']['x']<x else -1)
 # Mechanical finish fits below the existing 4.40 m ceiling, no low obstruction.
 begin(zone,rm['title']+' / plénum technique et plafonniers',x,y+.77,z)
 W=w-.29;H=d-.28;top=3.63
 box(0,top,0,W,.19,H,3);panelT={'lab':5,'archives':4,'pods':7,'data':12,'destruct':1}[sec];cc=max(2,round(W/2.5));rr=max(2,round(H/2.7))
 for a in range(cc):
  for b in range(rr):
   u=-W/2+(a+.5)*W/cc;v=-H/2+(b+.5)*H/rr
   box(u,top-.10,v,W/cc-.022,.04,H/rr-.025,panelT)
 # An uninterrupted utility spine offset to the rear side; no cables hanging into the player lane.
 edge=H*.37;box(0,3.374,edge,W-.18,.20,.64,3,.04);box(0,3.24,edge,W-.16,.055,.70,7)
 for aa in [-.31,.27]:
  u=W*aa
  box(u,3.408,0,1.94,.18,.72,3,.07);box(u,3.304,0,1.78,.06,.55,2,.028)
  for b in [-.15,.15]:box(u,3.248,b,1.58,.075,.16,14,.034)
  for q in [-1,1]:box(u+q*.80,3.26,0,.052,.11,.48,7)
  if sec in ('lab','pods','data'):
   for j in range(6):box(u-.34+j*.135,3.193,edge,.077,.055,.57,sec=='pods' and 11 or 2)
  strip((u,3.51,.31),(u,3.51,edge),.042,10,6)
 finish()
 cams['vue-'+zone]={'eye':[rm['door']['x']+dx*.94,y+1.66,rm['door']['z']+(.72 if k%2 else -.76)],'target':[x+dx*3.4,y+1.74,z+(H*.14 if k%2 else -H*.13)]}
# Central medical and archive spines: flush ceiling drops at side-room doors.
# They are anchored down from the real roof, allowing the audience to see the height and function of the building.
for fl in D['bounds'][:9]:
 sec=fl['id']
 if sec not in ('lab','archives','data','destruct'):continue
 x,y,z=fl['x'],fl['height'],fl['z']
 for s in [-1,1]:
  begin('plenum-'+sec,sec+' / accumulateur de reprise sur portique '+str(s),x,y,z+s*8.15)
  for u in [-5.7,5.7]:
   box(u,8.48,0,.24,.99,.27,2);box(u,8.91,0,.51,.10,.55,3)
  box(0,7.88,0,12.7,.26,.88,3,.06);box(0,7.61,0,12.2,.36,.78,7,.13)
  for u in [-5.9,-4.4,-2.9,-1.4,.1,1.6,3.1,4.6,5.9]:
   box(u,7.58,0,.08,.42,.90,3,.02)
  for u in [-3.6,3.6]:
   box(u,7.37,0,2.60,.14,.56,2);box(u,7.27,0,2.40,.065,.37,14)
  finish()
def view(k,eye,tar):cams['parcours-'+k]={'eye':eye,'target':tar}
view('01-arrivee',[-109,9.67,127],[-111,12.6,90]);view('02-perimetre',[-117,9.67,61],[-126.8,10.5,35]);view('03-bloc-b2',[-107,15.67,-7],[-110,18.3,-32]);view('04-archives',[-109,27.67,-84],[-116,29,-112]);view('05-stase',[-24,27.67,-83],[-31,29.3,-114]);view('06-donnees',[59,27.67,-85],[50,29.5,-110]);view('07-controle',[123.5,27.67,-88],[126,29.6,-112]);view('08-nyx',[84,15.67,-7],[65,16.9,-23]);view('09-arene',[119,15.67,-7],[138,16,-34]);view('10-extraction',[122,9.67,67],[139,11,91]);view('11-massif',[-112,9.67,91],[-164,31,53])
for g in D['galleries']:view(g['id'],[g['a']+1.8,g['y']+1.67,g['z']+1.4],[g['c']-1.6,g['y']+2.55,g['z']-.4])
exec(compile((src/'horizon.py').read_text(),'horizon.py','exec'))
