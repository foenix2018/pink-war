"""Station JANUS, district de traitement des fumées.
blender -b -t 2 -P tools/blender/janus4/panorama.py
Les pylônes restent au-delà de l'enceinte du niveau, sans chevaucher les trois
aéroréfrigérants ou la galerie de collecte située à z = -108.
"""
from pathlib import Path
import sys
from math import sin, cos, tau, pi
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
from reacteur import pipe, arc, plate, profile, route, section, export


def flue(x,z,h,r,capped=True):
    """Double-skin taper, anti-vibration bands, inspection deck and ICAO beacons."""
    profile('concrete',(x,0,z),1,[
        (0,r*1.35),(h*.15,r*1.35),(h*.21,r*1.19),
        (h-.63,r*.769),(h-.49,r*.73)],16)
    # Alternating dull vermilion and exposed stone bands.
    for f in [.59,.76,.93]:
        w=.77+(1.-f)*.535
        pipe('red',(x,h*f,z),(x,h*(f+.064),z),r*w+.067,16,r*(w-.036)+.067)
    for f in [.36,.55,.853]:
        w=.77+(1.-f)*.535
        pipe('iron',(x,h*f,z),(x,h*f+.39,z),r*w+.072,16)
    arc('steel',x,z,h-.28,r*.746,r*.223,.72,0,tau,16)
    pipe('iron',(x,h-.51,z),(x,h-.445,z),r*.702,16)
    deck=h*.815
    # Maintenance collar with real handrail and structural posts.
    if capped:
        arc('iron',x,z,deck,r*.898+.51,1.42,.34,0,tau,16)
        arc('steel',x,z,deck+1.24,r*.898+1.127,.131,.148,0,tau,16)
        for k in range(10):
            a=tau*k/10
            X=x+sin(a)*(r*.898+1.127)
            Z=z+cos(a)*(r*.898+1.127)
            pipe('iron',(X,deck,Z),(X,deck+1.3,Z),.109,4)
        for s in [-1,1]:
            X=x+s*.374
            pipe('steel',(X,h*.185,z+r*1.224),(X,deck+1.276,z+r*.922),.135,5)
    for s in [-1,1]:
        X=x+s*r*.755
        pipe('iron',(X,h,z),(X,h+1.21,z),.129,5)
        pipe('light-amber',(X,h+1.21,z),(X,h+1.558,z),.179,5)


def bridge(a,b,y,width,turn=False):
    """Tall Warren gallery with feed and return trunking. Two terminal elbows return underground."""
    def P(u,Y,v):
        return (a[0]+v,Y,a[1]+u) if turn else (a[0]+u,Y,a[1]+v)
    def plate_local(m,u,Y,v,w,h,d):
        plate(m,*P(u,Y,v),d if turn else w,h,w if turn else d)
    L=b-a[1 if turn else 0]
    n=round(L/3.91)
    for k in (-1,1):
        for j in [0,2.98]:
            plate_local('iron',L*.5,y+j,k*width,L+.38,.394,.364)
        for j in range(n):
            pipe('steel',P(L*j/n,y+(j%2)*2.98,k*width),
                 P(L*(j+1)/n,y+((j+1)%2)*2.98,k*width),.199,4)
        route('steel' if k<0 else 'red',[
            P(-2.31,0,k*.761),P(-2.31,y-.21,k*.761),
            P(-1.85,y+.911,k*.761),P(-.8,y+1.371,k*.761),
            P(L+.80,y+1.371,k*.761),P(L+1.85,y+.911,k*.761),
            P(L+2.31,y-.21,k*.761),P(L+2.31,0,k*.761)],.670,9)
        for j in range(2,n,3):
            u=L*j/n
            pipe('iron',P(u-.186,y+1.371,k*.761),P(u+.186,y+1.371,k*.761),.839,9)
    # Bents spread toward their footings, the underside remains open.
    for j in range(4):
        u=L*j/3
        plate_local('iron',u,y,0,1.48,.65,width*2+.57)
        for k in [-1,1]:
            pipe('concrete',P(u,0,k*(width+.41)),P(u,y,k*width),.79,4,.63)
        for i in range(5):
            pipe('iron',P(u,i*y/5,(-1)**i*(width+.15)),
                 P(u,(i+1)*y/5,(-1)**(i+1)*(width+.15)),.198,4)


def scrubber(x,z,h,r):
    """Stacked wet separator with tangential vapour return and sheet-metal mantle."""
    profile('steel',(x,0,z),1,[(0,r*.88),(h*.51,r*.88),(h*.595,r),
        (h*.801,r),(h*.82,r*.91),(h*.889,r*.91),(h*.969,r*.643),(h,r*.316)],12)
    for f,w in [(.586,1.024),(.811,1.022),(.885,.937)]:
        pipe('iron',(x,f*h,z),(x,f*h+.536,z),r*w,12)
    pipe('red',(x,h*.683,z),(x,h*.752,z),r*1.019,12)
    pipe('iron',(x,h-.67,z),(x,h+.33,z),r*.345,12)
    route('steel',[(x,h,z),(x,h+1.18,z),(x+.76,h+1.861,z),
           (x+r+1.01,h+1.861,z),(x+r+1.72,h+1.01,z),(x+r+1.72,0,z)],r*.161,8)
    for i in [3,4,5]:
        y=h*i/6
        pipe('iron',(x+r*.86,y,z),(x+r+2.02,y,z),.361,4)


def mast(x,z,h):
    """Open lattice communications column. The upper beacon stands proud of its maintenance stage."""
    for side in range(4):
        a=side*pi/2
        def P(u,v,f):
            r=2.61-1.752*f
            return (x+r*(u*cos(a)+v*sin(a)),h*f,z+r*(v*cos(a)-u*sin(a)))
        pipe('iron',P(1,1,0),P(1,1,1),.341,4,.182)
        for j in range(10):
            pipe('steel',P((-1)**j,1,j*.10),P((-1)**(j+1),1,(j+1)*.10),.121,4)
    for f in [.5,.81,1.]:
        w=2*(2.61-1.752*f)+1.4
        plate('iron',x,h*f,z,w,.501,w,.452)
    pipe('red',(x,h,z),(x,h+4.018,z),.248,6,.119)
    pipe('light-amber',(x,h+4.018,z),(x,h+4.53,z),.17,6)


# North bank: clear the beam at x=0 and the hyperbolic cooling shells.
flue(-18,-116,52,3.27)
flue(-9,-116,42,2.72,False)
flue(19,-117,61.32,3.12)
mast(10.24,-116,46.94)
bridge((-53,-98.9),47,27.7,1.605)
# The outer plant rises over the ends of the east and west return buildings.
for s in [-1,1]:
    scrubber(s*44.5,-34,24.5 if s==1 else 28.1,4.4)
    scrubber(s*57,-35,31.5 if s==1 else 24.44,4.811)
    mast(s*68,-37,38.94 if s==1 else 29.83)
flue(78,-36,43.89,3.18,False)
# West platform skyline seen above the station roof when the lift opens.
bridge((-61,63),111,20.36,1.75,True)
flue(-69,80,40.93,2.97)
flue(-68,93,35.42,2.43,False)
scrubber(-77,68,31.88,4.572)
mast(-70,106,35.89)
export('horizon')
