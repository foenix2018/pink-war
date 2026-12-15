"""JANUS 18 m tractor + semitrailer, front -Z in game space. Real recesses, no painted-on wheels or glass."""
import math, os, sys
import bpy, bmesh
sys.path.insert(0, os.path.dirname(__file__))
# Blender's bundled Python does not always put the system Pillow on its path.
sys.path += ['/usr/lib/python3/dist-packages','/usr/local/lib/python3.11/site-packages']
from m04_assets import Asset, G, build
TAU=math.tau

def model(compact=False):
    a=Asset('semi_truck_janus_compact' if compact else 'semi_truck_janus_hd')
    def panel(mat,*points):
        bm=a.bm(mat)
        f=bm.faces.new([bm.verts.new(G(*p)) for p in points])
        return f
    def shell(mat,rings):
        count=len(rings[0]); bm=a.bm(mat)
        verts=[[bm.verts.new(G(*p)) for p in row] for row in rings]
        for j in range(len(rings)-1):
            for i in range(count):
                k=(i+1)%count
                bm.faces.new([verts[j][i],verts[j][k],verts[j+1][k],verts[j+1][i]])
        bm.faces.new(list(reversed(verts[0])));bm.faces.new(verts[-1])
    def section(y,w,front,back,r=.20):
        return [(-w+r,y,front),(w-r,y,front),(w,y,front+r),(w,y,back-r),(w-r,y,back),(-w+r,y,back),(-w,y,back-r),(-w,y,front+r)]
    def wheel(mat,x,y,z,profile,steps=24):
        steps=min(steps,14) if compact else steps
        bm=a.bm(mat)
        rings=[[bm.verts.new(G(x+u,y+r*math.cos(TAU*i/steps),z+r*math.sin(TAU*i/steps))) for i in range(steps)] for u,r in profile]
        for A,B in zip(rings,rings[1:]):
            for i in range(steps):
                j=(i+1)%steps
                f=bm.faces.new([A[i],A[j],B[j],B[i]])
                f.smooth=True
    def lettering(s,y,z,value,size,mat):
        cu=bpy.data.curves.new('JANUS lettering','FONT');cu.body=value;cu.align_x='CENTER';cu.size=size;cu.space_character=1.18
        ob=bpy.data.objects.new('JANUS lettering',cu);bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update();evaluated=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());me=evaluated.to_mesh()
        bm=a.bm(mat)
        v=[bm.verts.new(G(s*1.283,y+c.co.y,z-s*c.co.x)) for c in me.vertices]
        for p in me.polygons:
            ids=list(p.vertices)
            bm.faces.new([v[i] for i in ids])
        evaluated.to_mesh_clear();bpy.data.objects.remove(ob,do_unlink=True);bpy.data.curves.remove(cu)
    # Trailer. The folded enclosure sits on a separate underframe; wheel hardware is not embedded in the box.
    a.box('truckBody',(0,2.60,2.045),(2.54,2.66,13.69))
    a.box('truckRail',(0,3.966,2.045),(2.567,.099,13.72))
    a.box('truckRail',(0,1.245,2.045),(2.567,.123,13.72))
    a.box('truckDark',(0,1.13,2.04),(2.39,.133,13.64))
    for s in (-1,1):
        a.box('truckRail',(s*.69,.915,2.06),(.123,.263,13.52))
        a.box('truckRail',(s*1.265,2.58,-4.779),(.08,2.60,.083))
        a.box('truckRail',(s*1.263,2.58,8.856),(.094,2.64,.090))
        a.box('truckDark',(s*1.146,.773,1.66),(.09,.134,6.11))
        a.box('truckRail',(s*1.190,.735,1.66),(.100,.072,6.07))
        for z in (-.88,1.08,3.81):
            a.box('truckDark',(s*1.129,.949,z),(.11,.42,.13))
        # Slate paint band and actual sheet seams. The amber markers are individual sealed lenses, not a neon line.
        a.bevel=False
        a.box('truckBand',(s*1.272,1.52,2.053),(.012,.375,13.34))
        for z in (-3.82,-2.16,-.48,1.35,3.14,5.08,7.04):
            a.box('truckDark',(s*1.271,2.72,z),(.009,2.22,.014))
        for z in (-4.25,-1.65,1.45,4.91,8.28):
            a.box('truckAmber',(s*1.287,1.349,z),(.023,.055,.137))
        for z in (-4.08,8.28):
            a.box('truckMark',(s*1.286,1.76,z),(.011,.074,.295))
        lettering(s,2.43,2.26,'JANUS',.64,'truckMark')
        if not compact: lettering(s,2.15,2.26,'LOGISTIQUE',.185,'truckMark')
        a.bevel=True
        a.box('truckDark',(s*.68,.854,-1.89),(.095,.58,.106))
        a.box('truckRail',(s*.68,.588,-1.89),(.076,.29,.085))
        a.box('truckRail',(s*.68,.424,-1.89),(.25,.048,.275))
        a.box('truckDark',(s*.73,.62,.56),(.65,.39,.78))
        a.box('truckRail',(s*1.059,.658,.56),(.032,.098,.152))
    # Tractor lower shell: profiled corners, bumper, roof fairing. Front -Z.
    shell('truckCab',[section(1.05,1.13,-8.84,-5.95,.24),section(1.39,1.26,-8.87,-5.95,.26),
        section(2.23,1.25,-8.74,-5.97,.25),section(2.47,1.20,-8.67,-5.98,.20)])
    shell('truckCab',[section(3.47,1.193,-8.19,-5.99,.23),section(3.68,1.143,-8.07,-5.99,.26),
        section(3.95,.98,-7.46,-6.00,.24),section(3.98,.95,-7.28,-6.06,.24)])
    a.box('truckCab',(0,2.62,-6.01),(2.37,1.82,.111))
    a.box('truckDark',(0,.82,-6.14),(1.60,.34,5.25))
    a.box('truckDark',(0,1.04,-4.53),(1.68,.17,1.15))
    a.cyl('truckRail',(0,1.153,-4.57),.379,.082,seg=20)
    a.box('truckDark',(0,.718,-8.65),(2.45,.29,.382))
    a.box('truckRail',(0,.58,-8.66),(2.37,.092,.331))
    # Separate windscreen with actual openings and a dashboard / two seats behind it.
    panel('glass',(-1.04,2.47,-8.63),(1.04,2.47,-8.63),(.94,3.48,-8.13),(-.94,3.48,-8.13))
    a.box('truckDark',(0,2.405,-8.18),(2.09,.22,.71))
    a.box('truckDark',(0,1.685,-7.18),(2.17,.145,1.74))
    for s in (-1,1):
        a.box('truckDark',(s*.50,2.00,-6.87),(.61,.236,.65))
        a.box('truckDark',(s*.50,2.37,-6.59),(.57,.65,.19))
        a.box('truckDark',(s*.50,2.74,-6.585),(.28,.183,.16))
        front=(s*1.145,2.47,-8.47);high=(s*1.096,3.48,-8.05)
        for mat in ['glass']:
            p=[front,(s*1.205,2.49,-6.76),(s*1.129,3.46,-6.75),high]
            panel(mat,*(p if s<0 else p[::-1]))
        panel('truckCab',(s*1.205,2.49,-6.76),(s*1.195,2.49,-6.03),(s*1.15,3.49,-6.03),(s*1.129,3.46,-6.75))
        a.bar('truckCab',(s*1.04,2.47,-8.63),(s*.94,3.48,-8.13),.082,7)
        a.bar('truckDark',front,high,.035,6)
        a.bar('truckCab',(s*1.205,2.49,-6.76),(s*1.129,3.46,-6.75),.057,6)
        for z in (-8.19,-6.72):
            a.box('truckDark',(s*1.255,1.964,z),(.014,.917,.023))
        a.box('truckDark',(s*1.250,2.189,-7.01),(.052,.073,.267))
        a.box('truckRail',(s*1.287,2.197,-7.01),(.024,.043,.192))
        for yy in (.662,.897):
            a.box('truckRail',(s*1.154,yy,-6.74),(.242,.065,.69))
        a.cyl('truckRail',(s*.814,.678,-5.81),.34,1.27,axis='z',seg=16)
        for z in (-6.22,-5.37):
            a.box('truckDark',(s*.814,.676,z),(.682,.70,.052))
        a.box('truckDark',(s*.85,.814,-4.08),(.44,.42,.48))
        a.bar('truckDark',(s*1.113,2.879,-8.07),(s*1.477,2.897,-8.12),.030,7)
        a.bar('truckDark',(s*1.134,3.122,-7.99),(s*1.477,3.086,-8.12),.024,7)
        a.box('truckDark',(s*1.478,2.99,-8.10),(.162,.485,.179))
        a.box('truckMirror',(s*1.478,3.013,-8.000),(.124,.375,.018))
        a.box('truckDark',(s*.93,1.278,-8.811),(.532,.289,.109))
        a.box('truckWhite',(s*.929,1.31,-8.876),(.451,.093,.027))
        a.box('truckAmber',(s*1.059,1.206,-8.861),(.164,.040,.024))
        a.bar('truckDark',(s*.21,2.52,-8.618),(s*.741,2.634,-8.558),.015,6)
    a.box('truckDark',(0,1.76,-8.755),(1.34,.414,.166))
    a.bevel=False
    for i in range(7):
        a.box('truckRail',(0,1.586+i*.053,-8.847),(1.203-.027*i,.020,.030))
    a.box('truckMark',(0,2.074,-8.788),(.305,.070,.027))
    a.box('truckMark',(0,.709,-8.863),(.382,.096,.018))
    a.bevel=True
    a.cyl('truckDark',(-.48,2.655,-7.959),.177,.039,seg=16,axis='z')
    # Two tractor and three trailer axles. One dual-wheel drive axle; trailer uses wide singles.
    axle_specs=[(-7.80,.510,False,False),(-4.83,.510,True,False),(5.47,.490,False,True),(6.74,.490,False,True),(8.01,.490,False,True)]
    for z,r,dual,trailer in axle_specs:
        y=r
        a.cyl('truckDark',(0,y,z),.118,2.10,axis='x',seg=10)
        for s in (-1,1):
            outside=s*1.188
            centers=[s*.875,s*1.096] if dual else [s*1.087]
            for x in centers:
                a.bevel=False
                # Convex sidewalls and shoulders; the bottom remains tangent to the ground.
                width=.196 if dual else .292
                f=width*.5
                d=[(-f,r*.60),(-f,r*.86),(-f*.86,r*.955),(-f*.64,r),(f*.64,r),(f*.86,r*.955),(f,r*.86),(f,r*.60),(-f,r*.60)]
                wheel('truckRubber',x,y,z,d)
                for off in ((0,) if compact else (-.061,0,.061)):
                    wheel('truckTread',x,y,z,[(off-.008,r+.0005),(off+.008,r+.0005)],24)
                a.bevel=True
            a.bevel=False
            wheel('truckRim',outside,y,z,[(s*.066,.326),(s*.095,.326),(s*.096,.291),(s*.071,.280),(s*.028,.211),(s*.026,.104)])
            a.cyl('truckRim',(outside+s*.066,y,z),.127,.098,axis='x',seg=10 if compact else 18)
            studs=5 if compact else 8
            for i in range(studs):
                t=TAU*i/studs
                a.cyl('truckRail',(outside+s*.093,y+.156*math.cos(t),z+.156*math.sin(t)),.023,.048,axis='x',seg=6)
            a.bevel=True
            if trailer:
                a.box('truckDark',(s*.91,1.095,z),(.685,.074,1.10))
                a.box('truckDark',(s*1.020,.654,z+.536),(.339,.61,.038))
                a.cyl('truckDark',(s*.60,.793,z),.139,.246,seg=10)
            elif dual:
                a.box('truckDark',(s*.98,1.075,z),(.61,.077,1.13))
                a.box('truckDark',(s*1.021,.651,z+.533),(.349,.63,.039))
    # Rear loading doors with independent rails, solid hinges, DOT tape, lamps and an underride bar.
    for s in (-1,1):
        a.box('truckBand',(s*.633,2.58,8.912),(1.240,2.626,.059))
        a.box('truckBody',(s*.633,2.58,8.946),(1.111,2.477,.024))
        for yy in (1.60,2.49,3.47):
            a.box('truckRail',(s*1.221,yy,8.964),(.120,.093,.061))
        for x in (s*.332,s*.808):
            a.bar('truckRim',(x,1.379,8.985),(x,3.772,8.985),.024,8)
            for yy in (1.43,2.30,3.71):
                a.box('truckRail',(x,yy,8.979),(.126,.071,.053))
            a.bar('truckRail',(x,2.17,9.007),(x+s*.231,2.17,9.007),.021,6)
        a.box('truckDark',(s*1.01,.868,8.846),(.408,.183,.185))
        a.box('truckRed',(s*1.055,.880,8.950),(.191,.096,.024))
        a.box('truckAmber',(s*.879,.880,8.950),(.102,.096,.024))
        for i in range(5): a.box('truckMark' if i%2 else 'truckRed',(s*(.12+i*.219),.581,8.979),(.177,.059,.011))
        a.box('truckDark',(s*.86,.620,8.649),(.132,.195,.60))
    a.box('truckRail',(0,.583,8.91),(2.40,.162,.133))
    a.box('truckMark',(0,.870,8.943),(.403,.086,.023))
    return a

if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    compact='--compact' in args
    build(model(compact),512 if compact else 768,9 if compact else 12,args[0] if args else '/tmp/janus-truck')
