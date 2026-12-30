"""Astra, relevés de la planche casque. Les coordonnées de profil sont dans le repère du dessin."""
from formes import *

def smooth(rows,x):
 for j,(b,c) in enumerate(zip(rows,rows[1:])):
  if not b[0]<=x<=c[0]:continue
  a=rows[max(0,j-1)];d=rows[min(len(rows)-1,j+2)]
  u=(x-b[0])/(c[0]-b[0]);v=1-u
  return [v*v*(1+2*u)*b[k]+u*u*(1+2*v)*c[k]+u*v*(c[0]-b[0])*(v*(c[k]-a[k])/(c[0]-a[0])-u*(d[k]-b[k])/(d[0]-b[0]))for k in range(1,len(a))]
 return mix(rows,x)
def helmet():
 def xyz(x,y,z):return Vector((x*.795,1869-y*.795,(z-663)*.795))
 # Le volume de base se referme derrière la pointe du menton. Pas de cylindre de cou dans le casque.
 hulls=[(13,16,624,683),(19,44,602,710),(33,74,568,747),(56,97,542,774),(85,112,522,792),(117,119,511,805),(155,123,509,810),(189,124,511,809),(223,119,514,805),(258,108,512,794),(280,103,515,780),(306,94,516,744),(325,81,518,704),(346,68,521,637),(361,49,526,606),(372,28,532,569),(376,11,535,555)]
 def shell(u,y,h=0):
  a=u/127
  w,front,rear=smooth(hulls,y);d=(rear-front)/2;z=front+d
  k=1/(abs(sin(a))**2.32+abs(cos(a))**2.32)**(1/2.32)
  return xyz((w*k+h)*sin(a),y,z-(d*k+h)*cos(a))
 def rear(u,y,h=0):
  a=max(0,min(1,(y-40)/45))
  return shell(127*pi-u*(1-.16*a),y,h-1*a)
 bind('Head','01 · Blindage interne')
 stitch([[shell(127*tau*i/44,y,-3-min(18,max(0,(y-90)*.42),max(0,(306-y)*.6))*(.48+.52*max(0,cos(127*tau*i/44/127))))for i in range(44)]for y,_,_,_ in hulls],[K]*(len(hulls)-1))
 # Sous-couche technique cousue aux jonctions d’arcs.
 for sign,_ in both():
  bind('Head','01 · Blindage interne',sign)
  plate(shell,[(170,59),(283,38),(319,70),(303,134),(240,151),(196,139)],D,6.5,1.2,step=12)
 bind('Head','01 · Blindage interne')
 # Coupole, rail de maintenance et protection frontale. Méridiens spécifiques à la calotte.
 roof=lambda x,z,h=0:xyz(x,18+.0015*x*x+.0037*(z-654)**2-h,z)
 rect(roof,0,655,64,159,K,6,2,9,step=12);rect(roof,0,655,57,156,M,9,2,7)
 rect(roof,0,655,50,151,D,10,1,6)
 plate(shell,[(-52,21),(52,21),(31,48),(16,114),(31,135),(23,152),(0,158),(-23,152),(-31,135),(-16,114),(-31,48)],D,5,2,step=11)
 for s,_ in both():
  bind('Head','02 · Dôme latéral',s)
  crown=[(52,19),(107,15),(191,14),(252,20),(278,37),(290,66),(265,62),(230,68),(201,80),(175,99),(143,107),(108,105),(89,109),(65,117),(50,128),(29,128),(12,113),(21,40)]
  plate(shell,crown,B,6,1.3,step=12)
  plate(shell,[(56,19),(113,16),(193,15),(249,21),(276,37),(288,64),(265,58),(228,65),(200,77),(174,96),(142,104),(107,102),(87,106),(63,114),(48,125),(30,125),(15,112),(24,40)],C,11,2,step=9)
  bolt(shell,104,59,11,5)
  # Frise graphite sous la calotte, en retrait entre les plaques d'ivoire.
  plate(shell,[(30,126),(76,125),(92,130),(114,117),(176,103),(205,83),(267,65),(295,66),(316,94),(300,128),(190,137),(103,145),(45,148)],D,5,1.5,step=13)
  plate(shell,[(183,99),(232,72),(274,65),(290,66),(297,96),(257,96),(198,113),(177,115)],K,7,1,step=13)
  # Surfaces développées du verre et de l'arceau facial. L'arc de fuite se prolonge au-delà de l'axe des oreilles.
 glass=[(0,0,506),(27,27,508),(51,50,516),(75,72,531),(99,89,551),(122,102,574),(149,113,603),(178,119,632),(210,121,665),(244,120,697),(277,116,730),(298,109,749)]
 def lens(u,y,h=0):
  x,z=smooth(glass,u);fall=(y-183)**2*.00118
  a=min(pi*.5,u/109);l=1-max(0,min(1,(y-205)/90))
  return xyz(x+(h-fall)*sin(a),y,z-(h-fall)*cos(a)-max(0,u-158)*.18)
 border=[(0,160,214),(7,159.7,214),(24,158,236),(45,155,262),(63,154,270),(78,153,279),(86,152,282),(111,150,263),(140,147,244),(175,145,233),(215,142,219),(243,141,209),(260,150,201),(274,160,166)]
 us=sorted(set([v[0]for v in border]+list(range(0,275,7))))
 def pane(fn,ts,m):
  stitch([[lens(u,*fn(u,k))for u in us]for k in ts],m if type(m)==list else [m]*(len(ts)-1),False,False)
 for s,_ in both():
  bind('Head','03 · Visière iridium',s)
  pane(lambda u,t:(sum(a*b for a,b in zip(mix(border,u),(1-t,t))),0),[j/10 for j in range(11)],V)
  bind('Head','04 · Joints de visière',s)
  pane(lambda u,k:(mix(border,u)[0]+k[0],k[1]),[(-21,-16),(-18,1),(-9,6),(-3,6),(0,3),(1,-2)],[D,D,K,B,D])
  pane(lambda u,k:(mix(border,u)[1]+k[0],k[1]),[(-.5,-1),(0,2),(4,3.8),(7,3.5),(10,0),(11,-12)],[B,B,M,K,K])
  pane(lambda u,k:(mix(border,u)[1]+k[0],k[1]),[(6,2),(9,6),(13,6),(23,4),(30,-10)],[W,C,C,S])
  # Montant reliant le bord de l’écran, la prise d’air et la tempe.
  # Le montant est derrière le verre dans le profil, au droit du joint, et non en travers du champ de vision.
  def temple(x,y,h):
   return xyz(121+h-abs(y-172)*.032,y,x)
  plate(temple,[(643,128),(689,112),(728,122),(752,145),(743,206),(712,231),(661,238),(685,221),(706,208),(721,165),(693,143),(646,142)],C,7,2,base=-8,step=12)
  plate(temple,[(682,144),(701,142),(729,159),(714,210),(675,224),(705,203),(718,164)],K,10,1.3,base=1)
  # Bord d'ivoire du montant arrière ajusté sur la fuite du verre.
  plate(temple,[(655,131),(711,110),(751,116),(762,179),(748,215),(695,222),(727,201),(740,154),(709,135)],C,8,1.8,base=-22)
  # Scanner gauche et bouchon jumeau, assise et diaphragme concentriques.
  bind('Head','05 · Capteurs jumelés',s)
  def optic(x,y,h):
   return xyz(82+x*.934+h*.35,144+y,531+x*.35-h*.934)
  disc(optic,0,0,[(23,-22),(24,-6),(23,8),(21,13),(19,14),(18,15),(16,15),(15,14),(14,12),(12,11)],[K,D,M,K,M,D,M,K,B],28)
  disc(optic,0,0,[(12,11),(11,14),(9,15),(6,16),(3,16.5)],([H,A,A,G] if s>0 else [D,M,M,S]),20)
  if s>0:disc(optic,-1,-1,[(5,16),(3,17)],[G],16)
  # Plaque enveloppante. Projection du profil extérieur d'un seul tenant, du menton à l'oreille.
  bind('Head','06 · Mandibule et menton',s)
  cheekRows=[(0,0,500),(20,20,504),(50,46,523),(77,73,558),(96,86,574),(119,98,596),(160,111,621),(190,116,649),(250,116,709),(289,113,748),(321,102,780)]
  def cheek(u,y,h=0):
   x,z=smooth(cheekRows,u)
   a=min(pi*.5,u/80)
   ds=max(0,y-248)
   return xyz(x*(1-max(0,y-260)**1.4*.00038)+(h-1)*sin(a),y,z-h*cos(a)+ds*.125)
  plate(cheek,[(0,218),(8,218),(45,265),(87,285),(115,265),(151,246),(199,231),(242,210),(254,199),(271,163),(243,141),(109,142),(138,122),(211,106),(280,106),(313,131),(305,212),(280,236),(209,259),(181,271),(157,316),(67,353),(30,376),(0,376)],C,11,2.4,base=-16,step=13)
  plate(cheek,[(0,225),(16,249),(54,282),(89,286),(108,271),(81,323),(55,351),(30,376),(0,376)],C,11.8,1,base=-21,step=10)
  plate(cheek,[(1,220),(7,220),(44,268),(20,291),(0,285)],C,13,1.8,base=4,step=12)
  plate(cheek,[(91,287),(136,257),(169,245),(183,248),(160,272),(139,287),(114,301)],S,13,1.7)
  plate(cheek,[(98,290),(141,261),(165,254),(149,271),(134,282),(113,296)],K,15,1)
  plate(cheek,[(162,245),(242,211),(264,201),(278,208),(277,228),(223,247),(169,265)],W,14,2)
  plate(cheek,[(175,246),(256,217),(267,227),(174,259)],S,15,1.5)
  plate(cheek,[(69,337),(107,311),(162,285),(150,313),(94,341),(68,348)],S,13,1.6)
  plate(cheek,[(80,337),(112,314),(151,296),(142,311),(91,338)],K,15,1)
  plate(cheek,[(27,365),(78,350),(151,314),(178,276),(236,251),(295,222),(306,236),(290,265),(229,284),(182,299),(156,329),(69,367),(26,377)],D,4,2)
  plate(cheek,[(185,280),(272,246),(300,235),(294,255),(248,273),(186,294)],S,9,1.8)
  plate(cheek,[(189,281),(261,253),(266,262),(190,291)],C,11,1.4)
  bolt(cheek,199,283,11);bolt(cheek,252,263,11)
  # Boucle auriculaire, avec patte qui rejoint les panneaux de la nuque.
  plate(cheek,[(207,136),(264,153),(242,203),(221,216),(218,207),(236,191),(250,160),(212,142),(176,150),(149,146)],K,13,1,base=-10,step=14)
  plate(cheek,[(212,125),(242,132),(259,148),(249,187),(234,207),(233,219),(257,211),(279,218),(288,145),(269,120),(193,110),(145,122),(126,136)],C,14,2,base=-14,step=12)
  plate(cheek,[(276,154),(299,147),(329,135),(350,146),(343,182),(296,206),(281,203)],C,8,2)
  rect(cheek,295,187,33,78,B,11,2,4,-.14);rect(cheek,296,187,23,68,D,14,2,4,-.14)
  for y in (166,205):rect(cheek,296,y,19,7,K,15,1,1,-.14)
  plate(cheek,[(117,333),(169,288),(232,274),(245,281),(149,326)],K,7,1,base=-10)
  # Cache du conduit inférieur
  plate(cheek,[(0,353),(25,354),(48,351),(41,365),(28,378),(0,378)],C,17,1.3,base=-20)
  rect(cheek,1.2,371,2,14,K,18,.3,.3)
  plate(cheek,[(83,285),(102,263),(141,245),(162,238),(182,236),(150,270),(126,288),(96,301)],C,14,2,base=-10)
  plate(cheek,[(100,287),(129,266),(160,255),(145,272),(113,293)],K,16,1.5)
  plate(cheek,[(14,244),(41,269),(90,287),(90,301),(56,308),(28,294),(16,277)],C,15,2,base=-12)
  # Filtre double et ailettes, chaque niche est réellement creusée dans un pourtour en biseau.
  nose=lambda x,y,h=0:xyz(x,y,489+.006*x*x+.10*(y-295)-h)
  plate(nose,[(0,291),(24,285),(62,299),(67,309),(58,337),(29,358),(0,355)],M,1,2.5,base=-35,step=12)
  plate(nose,[(0,294),(23,288),(58,300),(65,309),(54,336),(23,354),(0,352)],D,3,2,step=11)
  plate(nose,[(16,308),(27,295),(55,305),(49,333),(27,346),(16,338)],M,6,2)
  plate(nose,[(20,309),(29,300),(51,308),(45,332),(28,341),(20,336)],B,8,1.3)
  for j in range(6):
   rect(nose,36-j*.52,310+j*4.85,26-j,2.7,H,9,.58,.5,-.14,base=7.8)

  # Pont central du masque respiratoire.
  plate(nose,[(0,292),(19,291),(13,302),(13,339),(19,352),(0,353)],D,4,1.2,base=-4)
  for y in [302,345]:bolt(nose,8,y,4,3.3)
  # Plaques arrière, canaux d'air, charnières et diodes.
  bind('Head','07 · Déflecteurs occipitaux',s)
  def cover(path,h=12):
   plate(rear,path,K,h-3,1,base=-4,step=16)
   plate(rear,path,C,h,2.5,base=h-4,step=14)
  cover([(46,23),(104,21),(163,37),(171,56),(175,87),(132,90),(102,100),(73,122),(48,120),(36,104)])
  for j in range(3):rect(rear,100+j*12,54+j*5,10,21,K,13,1.3,1,-.45)
  cover([(44,175),(69,151),(93,148),(127,119),(143,118),(153,139),(155,162),(133,167),(112,196),(47,199)],14)
  plate(rear,[(91,151),(118,124),(144,121),(167,162),(133,164),(111,186),(79,186)],C,16,2)
  cover([(61,208),(108,197),(138,169),(152,162),(151,195),(146,256),(110,274),(88,265),(66,233)],14)
  plate(rear,[(85,220),(133,180),(145,196),(141,252),(100,266)],M,17,2)
  plate(rear,[(97,225),(133,191),(146,202),(134,243),(108,255)],B,19,1.8)
  for i in range(7):
   for j in range(3):
    x=109+3*i+6*j
    if x>138:continue
    rect(rear,x,244-6*i-3*j,6,3,D,20,.4,.6,-.41,base=18)
  bolt(rear,95,183,16);bolt(rear,68,215,14)
  cover([(43,245),(65,245),(93,267),(135,273),(147,292),(112,302),(81,303),(57,278),(39,277)],16)
  bolt(rear,53,260,16,4);rect(rear,48,306,20,62,M,18,1.8,4,.09);led(rear,48,301,4,9,19)
 bind('Head','08 · Verrou de nuque')
 collarRows=[(310,0,684,88,85),(320,0,680,91,92),(325,0,676,89,87),(335,0,674,85,86),(341,0,673,79,79),(350,0,667,70,72),(354,0,662,62,64)]
 neck=surface(collarRows,91,exp=.91)
 stitch([[xyz(*neck(tau*i*91/32,y))for i in range(32)]for y,*_ in collarRows],[K,D,K,D,K,B])
 rect(rear,0,131,69,219,K,9,3,6);rect(rear,0,142,45,194,D,13,2)
 for j,y in enumerate([30,59,88,117]):
  rect(rear,0,y,48,21,D,17,2,3);rect(rear,0,y+6,43,5,M,18,.7,1)
 rect(rear,0,157,17,49,B,17,1)
 for y in range(143,178,9):rect(rear,0,y,9,4.6,R,18,.7,1,base=16)
 rect(rear,0,259,100,33,M,12,3,6);rect(rear,0,258,79,22,K,15,2,4)
 rect(rear,0,303,95,47,B,13,3,5)
 for x in range(-39,40,6):rect(rear,x,302,3,33,D,15,.6,.7,base=12)
 led(rear,0,302,6,5,16)
 for s,_ in both():
  bind('Head','08 · Verrou de nuque',s)
  plate(rear,[(22,312),(37,317),(59,334),(75,338),(91,330),(115,299),(98,298),(72,312),(58,314),(38,300)],D,19,1.7)
  for j in range(3):rect(rear,72+8*j,318-5*j,5,21,K,20,1,1,-.38)
