"""JANUS • ateliers du Quai Est et locaux d'exploitation du réacteur.
blender -b -t 2 -P tools/blender/janus4/facades.py -- /tmp/n04/raw
Les parements sont dans le repère du jeu. Tous les dégagements de portes,
du rail de grue et du portique central restent libres.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
import reacteur as kit
from reacteur import pipe, profile, plate, route, section, export
if '--' in sys.argv:
    kit.OUT=Path(sys.argv[sys.argv.index('--')+1])
    kit.OUT.mkdir(exist_ok=True,parents=True)

# Light escaping through dirty wired glass, dimmer than the bulkhead lamps.
kit.materials.update({'light-bureau':('ecac73',.34,.14,.59),
                      'light-nuit':('819cb8',.29,.21,.56)})

class Face:
    """Horizontal abscissa, height, distance from face (+ toward the yard)."""
    def __init__(self,x,z,nx=0,nz=1):
        self.x,self.z,self.nx,self.nz=x,z,nx,nz
    def p(self,u,y,v):
        return self.x+u*self.nz+v*self.nx,y,self.z-u*self.nx+v*self.nz
    def trim(self,m,u,y,v,w,h,d,c=0):
        plate(m,*self.p(u,y,v),d if self.nx else w,h,w if self.nx else d,c)
    def rod(self,m,a,b,r,n=5):
        pipe(m,self.p(*a),self.p(*b),r,n)
    def ribbon(self,m,points,v,t):
        section(m,[self.p(x,y,v) for x,y in points],(self.nx*t,0,self.nz*t))

    def windows(self,u,y,w,panes,seed,h=1.84):
        """Recessed storefront divided by glazing bars, transom and outside drip flashing."""
        B=self.trim
        pitch=w/panes
        B('iron',u,y,.082,w+.30,h+.30,.235,.047)
        l=u-w/2
        for i in range(panes):
            X=l+(i+.5)*pitch
            index=(seed+i*3+i//2)%12
            mat=('optic','light-nuit','optic','light-bureau','light-bureau','optic',
                 'light-bureau','light-nuit','optic','optic','light-bureau','optic')[index]
            B(mat,X,y,.208,pitch-.035,h,.032)
            if index in (3,4,6,7,10):
                # backlit worktops and filing towers silhouetted inside lit bays
                hh=h*(.10+((i+seed)%4)*.068)
                B('iron',X+.098*pitch,y-h/2+hh*.5,.229,.59*pitch,hh,.016)
                B('iron',X-.29*pitch,y-h/2+hh*.8,.229,.174*pitch,hh*1.6,.016)
            if index==1:
                for k in range(4):
                    B('steel',X,y+.37*h-k*.083,.251,pitch-.072,.053,.041)
        for k in range(panes+1):
            B('steel' if k%3==0 else 'iron',l+k*pitch,y,.26,.067,h+.18,.121)
        B('iron',u,y+.22*h,.272,w+.132,.069,.118)
        B('steel',u,y-.5*h-.079,.34,w+.42,.125,.51,.041)
        B('iron',u,y+.5*h+.13,.351,w+.53,.194,.623,.075)
        B('steel',u,y+.5*h+.082,.671,w+.51,.066,.049)
        for s in (-1,1):
            B('iron',u+s*(w*.5+.129),y,.292,.177,h+.32,.37)
            self.rod('steel',(u+s*.41*w,y+h*.5-.352,.224),
                     (u+s*.41*w,y+h*.5+.043,.60),.044,4)

    def grille(self,u,y,w,h):
        B=self.trim
        B('iron',u,y,.146,w,h,.33,.125)
        B('optic',u,y,.334,w-.23,h-.22,.049)
        for i in range(5):
            B('steel',u,y+(.33-i*.166)*h,.402,w-.21,h*.066,.21)
        for s in [-1,1]:
            B('iron',u+s*w*.266,y,.516,.064,h,.082)

    def platform(self,u,y,w,count,d=1.41):
        """Deck with a folded toe plate, gussets, hollow-section rail and returns."""
        B=self.trim
        B('iron',u,y,.47*d,w+.16,.215,d*1.125,.109)
        B('steel',u,y+.068,d,w+.103,.146,.11)
        B('iron',u,y-.142,d-.144,w+.122,.155,.14)
        for y1 in (y+.638,y+1.184):
            B('steel',u,y1,d-.04,w+.091,.055,.065)
            for s in [-1,1]:
                B('steel',u+s*w*.5,y1,.492*d,.055,.055,.97*d)
        for i in range(count+1):
            x=u+w*(i/count-.5)
            B('iron',x,y+.56,d-.04,.085,1.204,.084)
            if not i%2 or i==count:
                B('iron',x,y-.21,.48*d,.15,.197,d*1.023)
                self.rod('steel',(x,y-1.29,-.018),(x,y-.23,d*.94),.111,4)
        for s in [-1,1]:
            B('iron',u+s*w*.5,y+.587,.054,.083,1.193,.104)

    def rib(self,u,b,t):
        B=self.trim
        y=(b+t)*.5
        B('iron',u,y,.072,.46,t-b,.222)
        B('steel',u,y,.257,.153,t-b,.175)
        B('iron',u,y,.37,.391,t-b,.10)
        for v in [b+.32,y,t-.34]:
            B('steel',u,v,.28,.526,.161,.54,.055)

    def stack(self,x,y1,y2):
        """Hot condensate returns, terminating in the plant at both ends."""
        for dx,r,c in [(-.284,.208,'red'),(.241,.148,'steel')]:
            X=x+dx
            route(c,[self.p(X,y1,-.03),self.p(X,y1,.41),
                      self.p(X,y1+.131,.669),self.p(X,y1+.388,.766),
                      self.p(X,y2-.414,.766),self.p(X,y2-.12,.669),
                      self.p(X,y2,.41),self.p(X,y2,-.03)],r,8)
            for Y in (y1+.79,(y1+y2)*.5,y2-.79):
                self.rod('iron',(X,Y-.089,.766),(X,Y+.089,.766),r+.049,8)
        for Y in (y1+.79,(y1+y2)*.5,y2-.79):
            self.trim('iron',x,Y,.269,1.12,.148,.64,.041)

    def light(self,x,y):
        self.trim('iron',x,y,.345,1.257,.36,.78,.128)
        self.trim('light-amber',x,y-.095,.719,.92,.097,.101,.031)
        self.trim('light-bureau',x,y-.181,.412,.98,.054,.421,.072)
        for dx in [-.435,.435]:
            self.trim('steel',x+dx,y-.067,.437,.071,.32,.686)

    def ventmast(self,u,y,v,h):
        x,_,z=self.p(u,y,v)
        profile('iron',(x,y,z),1,[(-.22,.47),(.47,.47),(.81,.321),
               (h-.49,.29),(h-.4,.365),(h,.363)],10)
        for f in [.28,.65,.95]:
            pipe('steel',(x,y+h*f-.074,z),(x,y+h*f+.074,z),.369,10)
        pipe('steel',(x,y+h+.051,z),(x,y+h+.33,z),.587,10,.241)
        pipe('iron',(x,y+h-.01,z),(x,y+h+.114,z),.141,8)

    def portal(self,u,b,w):
        """Welded lintel above a passage, mitred knee plates and cable lamps."""
        self.trim('iron',u,b+1.201,.535,w+.3,.31,1.27,.079)
        self.trim('steel',u,b+1.043,1.103,w+.31,.124,.224)
        for side in (-1,1):
            x=u+side*w*.5
            self.ribbon('iron',[(x,b),(x,b+1.118),(x-side*1.28,b+1.118),
                     (x-side*1.28,b+.924),(x-side*.204,b)],.013,1.009)
            self.rod('steel',(x-side*.1,b+.117,1.05),(x-side*1.15,b+1.025,1.05),.074,4)
            self.trim('iron',x-side*1.717,b+.977,.682,1.512,.128,.537,.052)
            self.trim('light-amber',x-side*1.717,b+.901,.682,1.31,.062,.36,.055)

def quay():
    # Keep the original painted JANUS STATION EST panel fully legible.
    west=Face(-23.795,86,1,0)
    upper=Face(-24.251,86,1,0)
    for k in [-8.08,-5.85,5.85,8.08]:
        west.rib(k,3.54,6.042)
        upper.rib(k,6.11,14.301)
    west.platform(0,5.925,17.26,10,1.191)
    for u in (-6.89,6.89):
        upper.stack(u,6.634,13.681)
        west.grille(u,4.604,1.784,1.21)
    upper.windows(0,11.947,10.994,10,9,1.512)
    for u in [-3.02,3.02]:
        west.windows(u,4.565,3.957,4,8 if u<0 else 2,1.287)
    upper.trim('steel',0,13.92,.17,18.19,.233,.548)
    for u in [-5.072,-3.645,6.391]:
        upper.ventmast(u,14.46,-1.01,2.77 if u>0 else 3.37)
    # The offices over the entry wrap the two pre-existing roof volumes.
    for s,x,h,z,w in ((-1,-18,14,69.5,11),(1,17,12,69,10)):
        office=Face(x,z)
        office.windows(0,h*.72,w*.631,6,2 if s==-1 else 4,1.759)
        office.platform(0,h*.72-1.39,w*.98,6)
        for d in [-.46,.46]:
            office.rib(d*w,h*.72-1.22,h-.13)
        office.grille(-s*1.17,h-1.077,3.169,1.103)
        office.ventmast(s*2.83,h+.38,-1.784,2.61)
        # Gable return and cornice on visible east/west flank.
        side=Face(x-s*w/2,z-3.98,-s,0)
        side.windows(0,h*.72,5.916,6,3,1.772)
        side.trim('iron',0,h-.178,.12,7.867,.178,.349,.08)
    # Reliability control cabin above the inspection entrance. Supported by the
    # jambs (2 m from axis) and roof of the buried inspection floor.
    front=Face(0,74.21)
    front.portal(0,3.77,9.96)
    # Roller cassette over the 3.40 m door. Keep the sliding pocket unobstructed.
    front.trim('iron',0,5.104,.16,4.323,1.802,.333,.077)
    for k in range(6):
        front.trim('steel',0,5.294+k*.098,.342,3.838,.046,.078)
    front.trim('iron',0,5.481,.404,.17,.69,.156)
    # Pressed removable toe panels seated in the wall and three service louvers.
    for sign in (-1,1):
        for j in range(10):
            U=sign*(3.894+j*2.081)
            front.trim('iron',U,.775,.014,2.035,.432,.048,.021)
            front.trim('steel',U,.945,.045,2.027,.058,.032)
            if j in (0,4,7):
                front.trim('iron',U,2.238,.023,1.458,.862,.066,.029)
                for k in range(5):
                    front.trim('steel',U,1.988+k*.121,.073,1.168,.049,.043)
                front.trim('iron',U,2.238,.093,.073,.755,.062)
        for U in [2.78,4.997,13.114,20.781]:
            x=sign*U
            front.trim('iron',x,2.21,.016,.277,3.203,.048)
            for y in (1.052,1.79,2.57,3.411):
                front.trim('steel',x,y,.04,.309,.068,.071)
            front.rod('red',(x,1.008,.055),(x,3.682,.055),.043,6)
    for s in [-1,1]:
        front.rib(s*5.961,3.5,5.83)
        front.stack(s*5.108,5.64,8.56)
        front.light(s*3.23,4.28)
    section('concrete',[(-6.48,5.93,74.186),(6.48,5.93,74.186),(6.48,8.703,74.186),
                 (5.771,9.416,74.186),(-5.771,9.416,74.186),(-6.48,8.703,74.186)],(0,0,-6.855))
    front.windows(0,7.585,8.412,8,7,1.997)
    front.trim('steel',0,9.403,-3.253,11.724,.2,7.419,.28)
    front.trim('iron',0,9.238,.073,11.642,.189,.587)
    for dx in [-5.4,5.4]:
        front.trim('iron',dx,5.376,-5.889,.425,1.23,.453)
        front.trim('steel',dx,5.87,-3.47,.233,.141,6.22)
    front.ventmast(3.71,9.492,-4.133,2.779)
    # Cantilevered edge ribs and drip rail follow the existing canopy posts.
    for s in [-1,1]:
        for x in [s*7.13,s*13.4,s*21.35]:
            p=Face(x,78.476)
            for sign in (-1,1):
                p.ribbon('iron',[(.055*sign,3.712),(.055*sign,4.71),(1.063*sign,4.71),
                         (1.052*sign,4.602),(.105*sign,3.712)],-.356,.167)
            p.trim('steel',0,3.744,-.221,.362,.18,.352,.053)
        for x in [s*10.36,s*17.82]:
            Face(x,78.29).light(0,4.936)
        front.trim('iron',s*15.3,5.459,.094,16.58,.44,.574)
        for k in range(12):
            front.trim('steel',s*(7.56+1.395*k),5.511,.406,.147,.516,.184)
        for x in [9.86,16.46,19.14,22.05]:
            for j in [-1,0,1]:
                if (int(x)+j+s)%3:
                    front.trim('light-nuit' if j+s==0 else 'light-bureau',s*x+j*.7,4.03,.333,.589,1.066,.015)
    export('face-quai')

def court():
    # A maintenance conduit bridge spans the gap between the two north wings.
    # This sits beyond the north perimeter, 1.24 m behind its existing wall.
    for z in [-32.21,-34.211]:
        for y in [10.432,12.518]:
            plate('iron',-1.5,y,z,25.61,.251,.24,.051)
        for i in range(12):
            x=-14.12+i*2.1
            pipe('steel',(x,10.433+(i%2)*2.086,z),(x+2.10,10.433+((i+1)%2)*2.086,z),.14,4)
    for x in [-12.2,-4.5,1.5,9]:
        plate('steel',x,10.401,-33.219,.263,.269,2.297)
    for y,r,c in [(11.21,.487,'red'),(12.079,.253,'steel')]:
        pipe(c,(-14.18,y,-33.192),(11.3,y,-33.192),r,10)
        for x in [-10,-6,0,7]:
            pipe('iron',(x-.149,y,-33.192),(x+.149,y,-33.192),r+.09,10)
    for x,w,h in [(-24,20,13),(22,22,17)]:
        f=Face(x,-31.639)
        for s in [-1,1]:
            f.rib(s*(w/2-1.015),6.202,h-.081)
            f.stack(s*(w/2-1.827),6.77,h-1.073)
        if x>0:
            f.windows(0,12.757,13.146,11,5,1.941)
        else:
            f.windows(0,8.495,11.744,10,3,2.119)
        f.platform(0,7.049,w-.46,9)
        for u in [-4.25,-2.62,6.41]:
            f.ventmast(u,h+.376,-1.86,3.264 if u>0 else 4.094)
    # High clerestories and stepped upper switch hall behind the east perimeter.
    east=Face(39.793,0,-1,0)
    for u,w,h,n in [(-11.8,17.62,14.6,10),(8.05,7.25,12.02,5),
                    (28,16.94,15.40,10),(48.62,6.27,11.99,4)]:
        # Extruded clipped section, three metres back from the yard.
        east.ribbon('concrete',[(u-w/2,7.927),(u+w/2,7.927),
             (u+w/2,h-1.24),(u+w/2-1.21,h),(u-w/2+1.21,h),(u-w/2,h-1.24)],-.016,-3.29)
        # Sloped bearing shoes transfer the projecting rear lintel to the existing wall.
        for s in (-1,1):
            root=5.19
            top=east.p(u+s*(w*.5-.51),7.967,-3.04)
            bottom=east.p(u+s*(w*.5-.51),root,-.23)
            pipe('iron',bottom,top,.231,4)
        east.trim('iron',u,h,-1.61,w-2.22,.242,3.80,.148)
        east.windows(u,h-2.124,w-.993 if n<6 else w-2.519,n,n+round(u))
        for s in [-1,1]:
            east.rib(u+s*(w/2-.234),8.203,h-1.339)
        if n>6:
            east.platform(u,h-3.549,w-.27,8)
            east.grille(u-3.99,9.38,4.052,1.246)
            east.grille(u+3.99,9.38,4.052,1.246)
            east.ventmast(u+2.11,h+.12,-1.5,3.281)
            east.ventmast(u+4.18,h+.12,-1.5,2.47)
    # Intake shutters under clerestories, each just 85 mm proud of the wall.
    for s in (-1,1):
        f=Face(-s*39.791,0,s,0)
        for z in (-22,-13,-5,7,14,37,48,57):
            u=-z*s
            f.trim('iron',u,2.634,.02,3.451,1.83,.061,.025)
            for k in range(6):
                f.trim('steel',u,2.106+k*.213,.067,3.179,.08,.037)
            for dx in (-.692,.692):
                f.trim('iron',u+dx,2.634,.083,.086,1.718,.052)
    west=Face(-39.79,28,1,0)
    for u in [-20.39,-9.991,0,7.941]:
        west.windows(u,10.19,7.011,6,round(u)+4,1.971)
    # Overhead counter-bracing of the exposed twin pressure main, on the
    # existing 7.6 m columns. No additions below the original lower chord.
    for z in (25.189,26.594):
        plate('iron',0,8.63,z,32.72,.167,.164)
        for i in range(18):
            x=-16.11+i*1.79
            pipe('steel',(x,7.095+(i%2)*1.524,z),(x+1.79,7.095+((i+1)%2)*1.524,z),.091,4)
        for x in [-16.11,16.11]:
            plate('iron',x,8.06,z,.314,1.199,.263)
    for x in [-16.11,-8.055,0,8.055,16.11]:
        plate('steel',x,8.586,25.89,.178,.18,1.649)
        if abs(x)>8.06:
            plate('iron',x,8.738,25.89,.557,.243,1.761,.108)
            pipe('red',(x,8.849,25.89),(x,9.161,25.89),.149,8)
            pipe('light-bureau',(x,9.152,25.89),(x,9.35,25.89),.132,8,.107)
    export('face-cour')

quay()
court()
