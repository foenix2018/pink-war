zone='centre'
# Les brise-soleil émaillés du sanatorium suivent les trois murs aveugles.
# Les persiennes abîmées laissent apparaître quelques chambres de garde.
def sanatorium(p,n,count,step):
    u=Y.cross(n);p=V(p)
    for i in range(count):
        q=p+u*step*i
        sweep([q+Y*4.25,q+Y*7+n*.18,q+Y*11.51+n*.32,q+Y*12.23-n*.17],verdigris,.235,.22)
        for h in [7.28,10.81]:
            a=q+Y*h
            beam(a-n*.15,a+n*.86,.12,brass,.135)
            sweep(bend(a-Y*.97,a-Y*.24+n*.15,a+n*.84),copper,.049)
            if i<count-1:
                b=a+u*step
                for d in [.27,.58,.88]:beam(a+n*d,b+n*d,.092,verdigris,.16)
                if i%3==0:
                    fixture(a+n*.47+u*(step*.5)-Y*.14,u,step*.64,flame if h==10.81 else opal)
                if i%4!=3:
                    ivy(a+n*.91+u*.36,n,rand(.6,2.4))
                # Verre coloré en imposte, grille en laiton
                if i%3==1 or (i%2 and h<10):
                    c=a+u*(step*.5)-Y*.61+n*.22
                    plate(c,step*.88,.69,.07,ink,n)
                    for j in range(5):
                        o=c+u*(j-2)*step*.17+n*.039
                        plate(o,step*.147,.48,.018,pick(['+796042','+fba954','+a56633','+956138','+344755']) if h>10 else pick(['+255760','+147579','+3b6662','+729483']),n)
        if i%2==0:
            pipe([q+Y*4.2,q+Y*7.54+n*.28,q+Y*7.81+n*.29,q+Y*11.9+n*.26],.071,brass)
    beam(p+Y*12+n*.25,p+u*(count-1)*step+Y*12+n*.25,.19,verdigris,.26)
sanatorium((33.86,0,-41.83),-X,8,3.085)
sanatorium((34.14,0,-19.88),Z,9,3.96)
sanatorium((65.87,0,-42.14),-Z,9,3.96)
for p,n in [((33.34,8.69,-31.14),-X),((50,8.65,-19.11),Z)]:
    leaf(V(p),n,1.37,opal)
    bloom(V(p)+n*.06,Y.cross(n)*2.75,Y*2.7,opal,.62)
enamel((33.17,7.99,-26.35),-X,6.45,.81,'CENTRE DE LA CASCADE',white)
for i in range(120):
    herbs(rand(31,33.85),rand(-42.28,-21.5),rand(.62,1.27))
for j in range(4):
    x=43.24+j*2.69
    beam((x,11.67,-19.53),(x,13.13,-19.53),.069,brass)
    sag((x,12.76,-19.55),(x,7.96,-8.22),1.37,.042,ink)
# La coursive se referme sur le journal. Le lecteur garde ses dégagements.
for s in [-1,1]:
    p=V((50+s*2.33,6.84,-19.76))
    sweep([p-Y*.74,p+Z*.85,p+Z*2.14],verdigris,.147,.181)
    lantern(p+Z*1.98-Y*.33,Z,opal,.81)
zone='serveurs'
for s in [-1,1]:
    p=V((75+s*1.79,3.8,-23.92))
    sweep([p,p+Y*3.4,p+Y*4.68-X*s*.58,p+Y*4.68-X*s*1.79],verdigris,.24,.31)
    for y in [1.32,2.94]:
        beam(p+Y*(y-.52)+Z*.153,p+Y*y+Z*.153,.043,ice)
    ivy(p+Y*4.78+Z*.17,Z,1.45)
    for k in range(3):
        q=p+Y*(2.15+.24*k)+X*s*.24
        pipe([q+X*s*3+Y*2.9,q+X*s*3,q],.076,brass)
for z in [-26.6,-31,-35.33,-39.62]:
    for s in [-1,1]:
        a=V((75+s*2.23,7.13,z))
        sweep([a+X*s*4.39-Y*.92,a+X*s*2.58,a],ink,.14,.24)
        for j in [0,.28,.56]:
            q=a+X*s*(j-.71)
            pipe([q-Z*2,q+Z*2.29],.082,verdigris if j else copper)
        fixture(a+X*s*.66-Y*.13,X,1.24,opal)
    sag((72.4,7.02,z),(77.6,7.02,z),.71,.045,ink)
for x,z,n in [(71.91,-31.05,X),(78.12,-36,-X)]:
    for i in range(3):
        q=V((x,5,z+(i-1)*1.05))
        for j in range(12):
            p=q+Y*((j-5.5)*.167)
            plate(p,.69,.132,.066,ink,n)
            for k in range(3):plate(p+Y.cross(n)*(k*.08-.23)+n*.036,.066,.029,.012,pick([opal,ice,brass,brass,honey]),n)
        for d in [-.39,.39]:pipe([q+Z*d-Y*1.14,q+Z*d+Y*1.31,q+Z*d+Y*1.47-n*.32],.045,brass)
zone='archives'
# Voûte intérieure de l'annexe et rails du scanner.
for z in [-12.94,-11.03,-8.56]:
    for s in [-1,1]:
        a=V((75+s*2.66,6.03,z))
        sweep([a-Y*.26,a+Y*.42-X*s*.39,a+Y*.42-X*s*2.65],verdigris,.14,.18)
        beam(a+Y*.32-X*s*.38,a+Y*.32-X*s*2.29,.032,opal)
for x in [72.34,77.66]:
    for y in [4.1,4.22,5.97]:
        beam((x,y,-13.37),(x,y,-8.2),.03,brass)
for x in [72.97,77.09]:
    beam((x,6.04,-13.21),(x,6.04,-8.41),.042,steel)
    leaf(V((x,5.72,-13.27)),Z,.43,brass)
# Chemise d'archives dans le porte-documents de la baie. Le titre reste à l’intérieur.
p=V((77.54,5.41,-10.71))
plate(p,1.23,.99,.08,verdigris,-X)
plate(p-X*.07,1.08,.82,.08,'864328',-X)
sheet=[p-X*.121+Z*x+Y*y for x,y in [(-.47,-.34),(.38,-.34),(.42,-.22),(.361,-.19),(.456,-.13),(.44,.34),(-.46,.32)]]
poly(sheet,paper)
text(p-X*.13+Y*.223,'TRANSCENDANCE',.083,ink,-X,.81)
text(p-X*.13+Y*.081,'T   /   VEILLE',.058,red,-X,.72)
for j in range(6):
    a=p-X*.135-Z*.382-Y*(.018+j*.038)
    beam(a,a+Z*rand(.29,.64),.006,black)
plate(p-X*.139-Y*.29,.94,.068,.018,brass,-X)
