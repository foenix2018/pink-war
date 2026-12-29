# Deux pivots séparés par un mètre cinquante sur une même poutre murale.
for spec in posts:
    zone=spec['room']
    f=V((spec['dx'],0,spec['dz']));u=Y.cross(f)
    p=V((spec['x'],spec['y'],spec['z']))
    plate(p-f*.76,2.77,.89,.24,ink,f)
    for s in [-1,1]:
        a=p+u*s*.75
        sweep([a-f*.75-Y*.35,a-f*.49-Y*.35,a+f*.06-Y*.07,a+f*.41-Y*.07],brass,.11,.14)
        beam(a-f*.84,a+f*.41,.12,steel,.14)
        lathe(a,Y,[(0,.36),(.11,.38),(.18,.28),(.26,.26)],black)
    light(p.x,p.z,2.76,2.76,hot,.76)
for zone in ['camera','turret']:
    turret=zone=='turret'
    lathe((0,0,0),Y,[(0,.26),(.055,.32),(.11,.32),(.19,.21)],alloy)
    for s in [-1,1]:
        sweep([(s*.16,.09,0),(s*.34,.26,0),(s*.34,.54,0)],ochre,.12,.17)
        lathe((s*.31,.47,0),X*s,[(.02,.16),(.12,.16),(.17,.089)],red,10)
    plate((0,.48,0),.63,.51,.73,ink)
    plate((0,.48,.33),.6,.49,.15,steel)
    if turret:
        for x in [-.15,.15]:
            lathe((x,.45,.37),Z,[(0,.12),(.18,.13),(.23,.08),(.44,.08),(.45,.11),(.63,.11),(.65,.077)],black,10)
            lathe((x,.45,.95),Z,[(0,.118),(.04,.118)],red,10)
            for i in range(3):lathe((x,.45,.41+i*.06),Z,[(0,.135),(.03,.135)],brass,10)
        plate((0,.77,0),.46,.17,.49,red)
        plate((0,.77,.25),.35,.067,.02,hot)
    else:
        lathe((0,.48,.38),Z,[(0,.214),(.19,.2),(.235,.176)],black)
        lathe((0,.48,.61),Z,[(0,.136),(.026,.11)],hot)
        plate((0,.78,.12),.76,.11,1.08,paper)
        for x in [-.26,.26]:beam((x,.29,.42),(x,.65,.42),.023,red)
