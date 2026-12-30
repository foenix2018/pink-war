"""Gabarit de la septième tenue. Millimètres, profil vers -Y dans Blender.
Les coques restent rigides par os. La course supplémentaire du tibia est
absorbée entre la jambière et la guêtre, jamais dans la semelle."""
from formes import *

def gorgerin():
 bind('Spine2','28 · Gorgerin sous mandibule')
 seat=hull([(1496,0,20,115,101),(1521,0,18,137,111),(1550,0,14,132,110),
            (1583,0,15,113,106),(1600,0,18,94,96),(1612,0,20,85,91)],[K,D,K,D,K],117,32,.88)
 # Joint souple à l'intérieur, en retrait du menton et des deux prises d'air.
 collar(seat,117,1584,11,5,M,32)
 for sign,_ in both():
  bind('Spine2','29 · Traverse entre col et épaulette',sign)
  plate(seat,[(26,1526),(44,1563),(102,1602),(158,1607),(223,1594),(277,1561),(234,1521),(139,1510),(74,1501)],D,11,2.4)
  plate(seat,[(50,1554),(97,1596),(158,1601),(212,1594),(240,1575),(202,1570),(137,1580),(92,1571),(70,1545)],S,15,2.4)
  plate(seat,[(66,1533),(90,1574),(142,1581),(193,1570),(176,1540),(116,1545),(92,1520)],C,21,3.8)
  plate(seat,[(99,1578),(129,1586),(158,1584),(143,1538),(116,1543)],K,23,2)
  rect(seat,123,1559,16,25,M,26,2,4,-.23)
  bolt(seat,125,1559,26,3.8)
  # Joint articulé de la nuque dans le prolongement de la colonne.
  n=wrap(seat,pi*117,s=-1)
  plate(n,[(19,1564),(57,1569),(134,1590),(199,1592),(200,1566),(110,1559),(51,1545),(17,1541)],C,14,2)
  plate(n,[(24,1590),(99,1603),(141,1603),(127,1590),(76,1580),(20,1576)],M,13,1.7)
 bind('Spine2','30 · Verrou haut')
 rect(n,0,1583,49,60,K,19,3,7)
 for y in [1568,1585,1602]:rect(n,0,y,42,12,D,23,2,3)

def fit(parts):
 # Calage sur les pivots armature. Les translations osseuses sont appliquées
 # séparément par le personnage, après lecture de chaque pose native.
 for (bn,label),(points,_,_) in parts.items():
  side=1 if bn.startswith('Right')else -1
  for i,(x,z,y) in enumerate(points):
   if bn=='Head':
    x*=1.137;z=(z-3)*1.063-15;y=1720+(y-1720)*1.036+13
   elif bn=='Spine2':
    if label.startswith(('10','11','12','13')):
     x*=.912
     if z<0:z*=.945
     if y>1490:y+=max(0,min(1,(y-1490)/60))*10
   elif bn in ('Spine','Spine1'):
    # Écailles imbriquées jusqu'à la ceinture raccourcie.
    d=max(0,min(1,(1336-y)/220))
    y+=32*d-(24 if bn=='Spine' else 5)
    x*=.93+.055*d;z*=.98
   elif bn=='Hips':
    x*=.91
    if y>1030:y+=max(0,min(1,(y-1030)/40))*5
    if z>0:z*=1.04
   elif bn.endswith('UpLeg'):
    c=side*(105+.019*(966-y))
    x=c+(x-c)*(.88+.045*max(0,1-abs(y-779)/136))
    z=-9+(z+9)*.918
    y+=min(1,max(0,(950-y)/390))*12
   elif bn.endswith('Leg'):
    t=max(0,min(1,(480-y)/315))
    c=side*(112+.071*(550-y))
    x=c+(x-c)*(.89-.046*max(0,1-abs(y-550)/82))
    z=-18+(z+18)*.94
    y+=7*(1-t)-52*t
   elif bn.endswith('Foot'):
    x-=side*(4+.045*max(0,-z))
    z*=1.035
    y+=max(0,min(1,(y-55)/120))*23
   elif bn.endswith('Arm'):
    lower='Fore' in bn
    c=(267+(1258-y)*.218 if lower else 173+(1492-y)*.4)*side
    # La plaque de deltoïde plonge vers l'extérieur, au lieu de coiffer le bras à plat.
    if label.startswith('21')and y>1410:
     outer=max(-1,min(1,(abs(x)-202)/96))
     y+=(-10-21*outer)*min(1,(y-1410)/50)
     x=c+(x-c)*.955
     z=26+(z-26)*.88
    else:
     b=max(0,min(1,(y-1015)/139))
     x=c+(x-c)*(.78+.083*b if lower else .88)
     z=24+(z-24)*(.93 if lower else .91)
   points[i]=x,z,y

def doublure():
 # Articulations, insert souple autour des hanches et raccords de bottes.
 for side,prefix in both():
  bind(prefix+'UpLeg','31 · Combinaison de hanche',side)
  h=hull([(853,105,4,91,93),(888,102,7,103,109),(932,99,10,109,119),
       (972,96,10,106,119),(1003,91,9,92,104),(1021,83,4,70,91)],K,104,20)
  f=wrap(h,pi*104,s=-1)
  plate(f,[(-38,997),(8,1013),(83,977),(75,933),(30,905),(-23,922),(-45,951)],D,9,3.8)
  plate(f,[(-34,950),(-8,1006),(21,1009),(64,976),(51,945),(20,916),(-18,928)],C,14,3.5)
  for x,y in [(-14,949),(41,965)]:bolt(f,x,y,14,2.4)
  plate(h,[(78,982),(143,1007),(170,992),(147,952),(92,917),(74,920)],D,12,2.3)
  plate(h,[(79,969),(142,996),(142,977),(101,939),(89,939)],M,13,2.3)
  bind(prefix+'Arm','32 · Emboîture de clavicule',side)
  h=hull([(1361,220,34,52,54),(1442,192,21,68,74),(1491,174,23,75,79),(1523,168,26,70,72),(1557,158,24,46,53)],K,79,20)
  plate(h,[(135,1474),(177,1537),(201,1554),(247,1546),(283,1492),(235,1459)],D,12,2.5)
  bind(prefix+'Leg','33 · Tige de botte',side)
  u=hull([(142,142,-6,51,54),(156,140,-6,54,58),(187,139,-7,51,56),(221,136,-7,48,57),(243,134,-10,49,56)],K,57,20)
  for y in [156,170,184,199]:collar(u,57,y,10,5,D,18)
  rect(u,0,205,88,26,M,7,3,7)
  rect(u,0,213,58,14,C,10,2,4)
  bind(prefix+'ForeArm','34 · Raccord du gantelet',side)
  g=hull([(961,330,-41,40,47),(987,325,-36,44,51),(1027,319,-24,44,49),(1050,313,-17,40,45)],K,47,18)
  collar(g,47,986,15,7,M,18)
  rect(g,0,1013,58,38,C,10,3,8)
  bolt(g,0,1008,10,3)
