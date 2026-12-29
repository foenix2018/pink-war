# Postes de quart, implantation dérivée du même plan que les cloisons.
for i,(zone,n,title,col) in enumerate([
    ('ferraille',Z,'TRI    /    ALLIAGES',honey),('coulee',Z,'SÉCURITÉ    /    P - 0',hot),
    ('chaine',X,'DIAGNOSTIC    /    BR - 11',ice),('quai',-X,'EXPÉDITION    /    AEGIS',lime)
]):
    back=next(b for b in shops['walls'] if b['id']=='s6-'+zone+'-0-back')
    u=Y.cross(n);o=V((back['x'],0,back['z']))+n*.145
    r=max(back['w'],back['d'])/2-.2;d=13.7-2*r
    plaque(o+Y*2.83+n*.086,n,4.35,.61,title,col)
    plate(o+Y*1.72+n*.052,4.16,1.42,.09,ink,n)
    for sign in [-1,1]:
        a=o+u*(r-.37)*sign
        for j in range(3):
            p=a-u*(j*.16)*sign+n*.077
            pipe([p,p+Y*2.71,p+Y*3.13+n*.46,p+Y*3.13+n*(d-.49)],.068,[jade,rust,steel][j])
        beam(a+n*.187+Y*.42,a+n*.187+Y*2.66,.047,col)
        fixture(a+Y*3.14+n*2.51,n,3.8,col)
        for k in range(2):
            q=o+u*(r-.019)*sign+n*(2.08+k*2.2)+Y*1.76
            plate(q,2.1,1.64,.073,ink,-u*sign)
            for j in range(6):
                b=q-u*sign*.057+Y*(.59-j*.22)
                beam(b-n*.85,b+n*.85,.046,steel)
                if j%3==0:beam(b-n*.82-u*sign*.044,b-n*.44-u*sign*.044,.029,col)
    fixture(o+Y*3.21+n*.48,u,3.7,white)
    light(o.x+n.x,o.z+n.z,2.4,2.4,col,1.22)
    a=o+n*.123+Y*1.75
    if i==0:
        for j in range(6):
            p=a+u*(j*.63-1.6)
            for k in range(3+j%3):
                plate(p+Y*(k*.22-.44),.43,.16,.03,[rust,alloy,jade][j%3],n)
    elif i==1:
        for j in [-1,0,1]:
            p=a+u*1.28*j
            lathe(p,n,[(0,.49),(.06,.501),(.092,.42)],alloy)
            lathe(p+n*.093,n,[(0,.409),(.023,.407)],black)
            for t in range(11):
                ray=Y*cos((t-5)*.4)+u*sin((t-5)*.4)
                beam(p+ray*.29+n*.12,p+ray*.37+n*.12,.022,white if t<8 else hot)
            beam(p+n*.14,p+n*.14+Y*.193+u*.16*j,.026,hot)
    elif i==2:
        for s in [-1,1]:
            for y,width in enumerate([.31,.45,.58,.52,.24]):
                p=a+Y*(y*.21-.45)
                beam(p,p+u*(s*width),.063,ice)
            for j in range(5):
                p=a+u*.77*s+Y*(j*.21-.43)
                beam(p,p+u*(s*(.6+(j%3)*.21)),.029,steel if j==3 else ice)
    else:
        for j,label in enumerate(['KIM','VARENNE','OKAFOR','HADDAD']):
            p=a+Y*(.425-j*.296)
            text(p-u*.88,label,.165,white,n,1.45)
            for t in range(5-j%2):plate(p+u*(.29+t*.28),.19,.077,.02,lime,n)
    # Panneaux antidérapants, repères d’inspection et prises de terre affleurantes.
    for sign in [-1,1]:
        a=o+u*1.92*sign+n*.22+Y*.037
        beam(a,a+n*(d-.41),.02,ochre)
        for j in range(13):
            b=a+n*(j*.44)+u*.12*sign
            poly([b,b+n*.18,b+u*.36*sign+n*.37,b+u*.36*sign+n*.19],brass)
        p=o+n*.24+u*2.1*sign+Y*.67
        plate(p,.47,.64,.078,jade,n)
        for k in [-1,1]:
            lathe(p+n*.046+Y*.14*k,n,[(0,.11),(.07,.12),(.09,.081)],black,8)
    for k in [-1,1]:
        for j in range(3):
            b=o+n*(3.74+j*.47)+Y*.037
            beam(b,b+n*.29+u*.55*k,.026,col)
# Deux pivots séparés par un mètre cinquante sur une même poutre murale.
for spec in posts:
    zone=spec['room']
    f=V((spec['dx'],0,spec['dz']));u=Y.cross(f)
    p=V((spec['x'],2.73,spec['z']))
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
