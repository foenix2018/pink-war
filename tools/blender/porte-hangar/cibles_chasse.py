"""Simulateurs AEGIS pour le champ de tir du Shaheen C. Repère local, nez vers -Z."""
def coque(profil,z0,z1,mat='acier',b=.03):
    prisme(mat,profil,'z',z0,z1,b,2)

if '--drone' in sys.argv:
    coque([(-.64,0),(-.39,.31),(.39,.31),(.64,0),(.35,-.32),(-.35,-.32)],-.49,.48)
    coque([(-.6,.12),(-.34,.4),(.34,.4),(.6,.12),(.42,.03),(-.42,.03)],-.6,.51,'clair')
    for s in (-1,1):
        # Anneaux de protection des hélices, renforts en V et feux d'aile
        X=s*1.25
        for y,r,t,m in [(.02,.61,.112,'acier'),(.12,.62,.055,'clair'),(-.08,.61,.035,'guide')]:
            tube(m,[(X+r*math.cos(i*math.pi/10),y,r*math.sin(i*math.pi/10)) for i in range(21)],t)
        for i in range(6):
            a=math.pi*i/3
            prisme('noir',[(X+r*math.cos(a+b),r*math.sin(a+b))for r,b in [(.06,0),(.55,.35),(.55,.53),(.12,.4)]],'y',-.02,.03,.008)
        rond('acier',X,0,-.17,.145,'y',.38,12)
        for k in (-1,1):tube('clair',[(s*.28,.20,k*.32),(s*.82,.06,k*.43)],.086)
        coque([(s*.36,.16),(s*.82,.53),(s*.96,.49),(s*.51,-.1)],.32,.68,'rouge')
    rond('noir',0,-.05,-.65,.23,'z',.25,10)
    rond('guide',0,-.05,-.68,.145,'z',.05,12)
else:
    # Socle sur vérins, tourelle pivotante et optique blindée
    rond('noir',0,0,-.26,1.3,'y',.57,8,.06)
    rond('clair',0,0,.29,1.19,'y',.2,8,.034)
    rond('acier',0,0,.49,.79,'y',.41,12)
    rond('guide',0,0,.62,.82,'y',.06,12)
    coque([(-1.04,1.21),(-.72,1.67),(.72,1.67),(1.04,1.21),(.79,.76),(-.79,.76)],-.64,.72)
    coque([(-.96,1.48),(-.72,1.83),(.72,1.83),(.96,1.48)],-.68,.71,'clair')
    for s in (-1,1):
        for k in [-1,1]:tube('acier',[(.67*s,.33,.41*k),(1.05*s,.08,.91*k)],.17)
        rond('noir',s*.59,1.18,-1.7,.164,'z',1.18,10)
        for z in (-1.72,-1.25,-.9):rond('clair',s*.59,1.18,z,.195,'z',.15,10)
        rond('guide',s*.59,1.18,-1.74,.117,'z',.03,12)
        coque([(s*.73,1.48),(s*.98,1.68),(s*1.22,1.39),(s*1.07,.77),(s*.87,.77)],-.6,.65,'rouge')
    bloc('guide',-.31,.31,1.27,1.39,-.69,-.61)
