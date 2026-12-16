"""03.07 – Poste fictif sous le viaduc, décor Blender uniquement."""
import bpy
import math
from mathutils import Vector

def build_power(S,box,bar,mat,lamp,typeface):
    old=set(S.objects)
    wet=mat('Poste / béton humide sombre',(.105,.118,.123),.35,bump=.031)
    concrete=mat('Poste / béton coffré gris',(.220,.228,.218),.66,bump=.026)
    zinc=mat('Poste / zinc des châssis',(.26,.296,.302),.36,.63,bump=.005)
    steel=mat('Poste / acier peint gris olive',(.157,.176,.152),.54,.41,bump=.016)
    olive=mat('Poste / acier vert ardoise',(.094,.138,.127),.56,.40,bump=.011)
    dark=mat('Poste / acier noirci',(.048,.060,.062),.47,.60,bump=.008)
    ivory=mat('Poste / céramique d’isolateur',(.31,.300,.258),.30,bump=.004)
    rubber=mat('Poste / gaine de câble',(.026,.030,.031),.74,bump=.004)
    orange=mat('Poste / métal corrodé',(.28,.136,.07),.53,.39,bump=.009)
    amber=mat('Poste / peinture de circulation',(.57,.312,.049),.57,bump=.010)
    diff=mat('Poste / diffuseur sodium',(.87,.64,.34),.35,e=2.9)
    cold=mat('Poste / réglette froide',(.59,.76,.9),.33,e=1.8)
    green=mat('Poste / témoin de reprise',(.04,.40,.23),.35,e=1.7)
    red=mat('Poste / témoin d’attente',(.56,.082,.026),.36,e=1.1)
    green.use_fake_user=True
    tag=mat('Poste / étiquette ivoire',(.58,.58,.52),.60)
    puddle=mat('Poste / eau au sol',(.033,.043,.046),.18)
    mix=steel.node_tree
    p=mix.nodes.get('Principled BSDF')
    tex=next(n for n in mix.nodes if n.type=='TEX_NOISE');tex.inputs['Scale'].default_value=12
    ramp=mix.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position=.16;ramp.color_ramp.elements[0].color=(.069,.085,.081,1)
    ramp.color_ramp.elements[1].position=.82;ramp.color_ramp.elements[1].color=(.236,.238,.218,1)
    mix.links.new(tex.outputs['Fac'],ramp.inputs[0]);mix.links.new(ramp.outputs[0],p.inputs['Base Color'])
    def b(n,x,y,z,w,d,h,m,bevel=0):return box(n,x,y,z,w,d,h,m,bevel)
    def rod(n,a,c,w,m):return bar(n,a,c,w,m)
    def sign(n,x,y,z,k,normal=(1,0,0)):return typeface(n,(x,y,z),k,tag,normal)
    def cyl(n,x,y,z,r,h,m,count=18):
        pts=[(x+r*math.cos(j*2*math.pi/count),y+r*math.sin(j*2*math.pi/count),z+a*h/2) for a in (-1,1) for j in range(count)]
        f=[tuple(range(count-1,-1,-1)),tuple(range(count,2*count))]
        f.extend((j,(j+1)%count,(j+1)%count+count,j+count) for j in range(count))
        me=bpy.data.meshes.new(n);me.from_pydata(pts,[],f);me.materials.append(m)
        o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
        for p in me.polygons:p.use_smooth=(count>7 and len(p.vertices)==4)
        return o
    def tube(n,pts,r,m):
        cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.resolution_u=8;cu.bevel_depth=r;cu.bevel_resolution=2
        spl=cu.splines.new('BEZIER');spl.bezier_points.add(len(pts)-1)
        for o,v in zip(spl.bezier_points,pts):o.co=v;o.handle_left_type='AUTO';o.handle_right_type='AUTO'
        ob=bpy.data.objects.new(n,cu);S.collection.objects.link(ob);cu.materials.append(m);return ob
    # 01 · Keep the continuous walkable slab; the runtime receives a unique
    # metre-aligned concrete albedo, with worn grey patches and snapped joints.
    # Anchor the slab to the sidewalk. The original viaduct geometry stays at y = 70.
    b('Poste · dalle raccordée au trottoir',-18.40,70.15,.067,15.10,12.25,.134,wet)
    # 02 · Lift the visible tread lip by 4 mm; the old top was coplanar with the slab.
    b('Poste · seuil acier plié sans ressaut',-11.10,72.23,.122,.72,2.38,.032,zinc,.006)
    for yy in (71.15,71.40,71.78,72.19,72.57,72.98,73.30):
        b('Poste · strie de seuil',-11.10,yy,.140,.49,.032,.006,dark,.002)
    # 03 · Gutter flush to the edge of the entry lane, not across the path.
    b('Poste · dos du caniveau',-13.33,73.75,.137,3.54,.249,.013,dark,.004)
    b('Poste · rive de caniveau',-13.33,73.64,.144,3.54,.042,.013,zinc,.004)
    b('Poste · rive de caniveau',-13.33,73.86,.144,3.54,.042,.013,zinc,.004)
    for k in range(31):
        b('Poste · barrette de caniveau',-15.025+k*.112,73.75,.145,.028,.205,.013,zinc)

    b('Viaduc · prolongement du tablier',-22.11,70,9.30,12.22,5.10,1.10,concrete,.065)
    b('Viaduc · joint de tablier',-16.04,70,9.84,.113,5.08,.031,dark,.004)
    for y in (67.46,72.54):
        b('Viaduc · garde-corps ouest',-22.08,y,10.09,12.07,.15,.113,dark,.016)
        for x in (-27.4,-25.1,-22.8,-20.5,-18.20,-16.3):b('Viaduc · potelet',x,y,9.91,.132,.122,.76,steel,.016)
    for y in (66.49,73.51):
        b('Viaduc · poutre élargie',-21.92,y,8.62,12.29,1.94,.83,concrete,.053)
        b('Viaduc · longeron rugueux',-21.94,y,8.19,12.31,.43,.143,dark,.019)
    for x,y in [(-24.44,67.18),(-24.44,73.04)]:
        b('Viaduc · semelle sur dalle',x,y,.33,1.48,1.60,.39,concrete,.075)
        b('Viaduc · pile en béton armé',x,y,4.36,1.15,1.23,7.88,concrete,.071)
        b('Viaduc · chevêtre d’appui',x,y,8.40,1.80,1.79,.65,concrete,.079)
        # 05 · Shuttering breaks and tie caps, not metal strips simulating drips.
        for k,z in enumerate((1.30,2.68,4.13,5.55,7.05)):
            b('Viaduc · joint de levée coffrée',x+.573,y,z,.014,1.08,.020,dark)
            for dy in (-.35,.35):
                b('Viaduc · bouchon d’entretoise',x+.577,y+dy,z+.31+(k%2)*.118,.020,.064,.061,concrete,.011)
    # Fence segments have an open 2.4 m entrance and do not cross the walk.
    def fence(x,y,X,Y):
        span=math.hypot(X-x,Y-y);posts=math.ceil(span/2.5)
        for a,bz in ((.33,.073),(1.05,.033),(1.64,.033),(2.21,.058)):
            rod('Clôture · traverse soudée',(x,y,a),(X,Y,a),bz,steel)
        for i in range(math.ceil(span/.15)+1):
            t=i/math.ceil(span/.15)
            xx=x+(X-x)*t;yy=y+(Y-y)*t
            rod('Clôture · élément vertical',(xx,yy,.39),(xx,yy,2.22),.023,zinc)
        for i in range(posts+1):
            t=i/posts;xx=x+(X-x)*t;yy=y+(Y-y)*t
            b('Clôture · semelle ancrée',xx,yy,.25,.23,.23,.24,concrete,.022)
            b('Clôture · poteau',xx,yy,1.28,.074,.074,2.20,dark,.012)
    for Y in (64.34,76.00):fence(-11.39,Y,-25.82,Y)
    fence(-25.82,64.34,-25.82,76.0)
    fence(-11.39,64.34,-11.39,71.00);fence(-11.39,73.51,-11.39,76.0)
    # 04 · Reinforce the two entrance posts outside the opening.
    for y,k in [(70.87,-1),(73.64,1)]:
        b('Clôture · profil de jambage',-11.392,y,1.26,.105,.119,2.19,zinc,.012)
        b('Clôture · embase de jambage',-11.39,y,.199,.250,.236,.13,dark,.018)
        rod('Clôture · jambe de force',(-11.39,y+k*.055,1.72),(-11.39,y+k*.76,.31),.058,zinc)
    sign('POSTE 07',-11.33,74.51,1.95,.145)

    for x,y in [(-17.4,68.94),(-18.9,68.94),(-20.4,68.94),(-17.3,72.07),(-19.1,72.07),(-20.75,72.07)]:
        cyl('Protection · borne courte',x,y,.395,.072,.51,amber)
    # Two distinct fictional transformer assemblies with isolated part silhouettes.
    for i,(x,y,w,d,h,coat,fins) in enumerate([(-18.43,66.90,2.91,2.03,1.54,steel,11),(-19.54,74.00,3.54,2.13,1.93,olive,14)],1):
        top=.40+h
        b('Transformateur · bac de rétention',x,y,.204,w+.55,d+.63,.13,concrete,.022)
        for dy in (-d*.5,d*.5):b('Transformateur · longeron de pied',x,y+dy,.333,w+.35,.19,.16,dark,.018)
        b('Transformateur · cuve soudée T0'+str(i),x,y,.40+h/2,w,d,h,coat,.11)
        b('Transformateur · couvercle à bride',x,y,top,w+.13,d+.14,.12,zinc,.044)
        for idx in range(8):
            for dy in (-d*.46,d*.46):
                cyl('Transformateur · boulon de bride',x-w*.44+idx*w*.127,y+dy,top+.077,.037,.036,orange if idx%5==1 else zinc,6)
        side=1 if i==1 else -1
        face_y=y+side*(d/2+.116)
        for z in (.67,top-.24):
            b('Radiateur · collecteur horizontal',x,face_y,z,w*.94,.25,.19,dark,.038)
        for j in range(fins):
            xx=x-w*.42+j*(w*.84)/(fins-1)
            b('Radiateur · ailette pliée',xx,face_y+side*.122,.48+(top-.37)*.5,.075,.29,h-.33,coat,.028)
        # 07 · Radiator end frames and slotted steel cladding retain separate fins.
        for dx in (-w*.465,w*.465):
            b('Radiateur · montant de rive',x+dx,face_y+side*.263,(.68+top-.24)/2,.086,.084,top-.92,zinc,.014)
        b('Radiateur · patte anti-vibration',x,face_y+side*.274,.75,w*.90,.077,.063,dark,.011)
        if i==2:
            b('T02 · bloc secondaire',x-.76,y-.54,top+.41,1.72,.87,.61,steel,.064)
            b('T02 · bride du bloc secondaire',x-.76,y-.54,top+.70,1.83,.96,.08,zinc,.021)
        for j,dx in enumerate((-.68,0,.68)):
            yy=y+(.29 if i==2 else -.10);xx=x+dx
            cyl('Isolateur · socle',xx,yy,top+.18,.115,.22,dark)
            cyl('Isolateur · fût de céramique',xx,yy,top+.413,.078,.405,ivory)
            for k in range(5):cyl('Isolateur · jupe céramique',xx,yy,top+.257+k*.076,.166-k*.008,.055,ivory)
            cyl('Isolateur · capot de tête',xx,yy,top+.661,.082,.118,zinc)
            tube('Sortie de cuve · câble en gaine dégagée',[(xx,yy,top+.72),(xx-.13,yy+side*.30,top+1.12),(xx-.32,yy+side*.70,top+1.02),(xx-.42,yy+side*.83,top+.48)],.033,rubber)
        b('Plaque de cuve',x+w/2+.016,y,.61+h*.48,.029,.42,.23,dark,.012)
        sign('T-0'+str(i),x+w/2+.038,y,.61+h*.48,.125)
        # 06 · Folded painted case bands and a separate inspection plate.
        for yy in (y-d*.38,y+d*.38):
            b('Transformateur · raidisseur droit de cuve',x+w/2+.024,yy,.39+h*.49,.083,.086,h*.82,zinc,.013)
        b('Transformateur · accès inspection',x+w/2+.020,y,.71,.075,.53,.27,coat,.028)
        for yy in (y-.169,y+.169):
            b('Transformateur · vis de visite',x+w/2+.067,yy,.735,.019,.052,.044,zinc,.005)

        terminal_y=y+(.29 if i==2 else -.10)+side*.83
        b('Transformateur · capot de raccordement',x-.42,terminal_y,top+.226,1.66,.33,.365,dark,.027)
        for dx in (-.68,0,.68):
            cyl('Raccord de câble · bague sur capot',x-.42+dx,terminal_y,top+.447,.053,.085,zinc,12)
    for i,y in enumerate((67.97,69.22,71.79)):
        b('Armoire · socle',-23.55,y,.22,.85,.85,.16,concrete,.026)
        b('Armoire · enveloppe',-23.56,y,1.20,.67,.73,1.82,dark,.048)
        b('Armoire · porte de service',-23.216,y,1.18,.075,.65,1.69,steel,.028)
        # 08 · Inset black backer, bent slats and hinges on the existing cabinets.
        b('Armoire · retrait de ventilation',-23.172,y,.81,.028,.55,.662,dark,.016)
        for j in range(8):
            b('Armoire · persienne pliée',-23.150,y,.54+j*.075,.041,.526,.038,zinc,.008).rotation_euler[1]=.20
        for z in (.64,1.82):
            b('Armoire · charnière de rive',-23.143,y+.332,z,.084,.085,.141,zinc,.012)
        for z in (.385,1.995):
            b('Armoire · joint de porte',-23.172,y,z,.018,.61,.030,dark,.004)
        b('Armoire · poignée',-23.14,y-.247,1.23,.062,.047,.155,dark,.013)
    # Accessible reset device; no electrical wiring implementation.
    b('Réarmement · face d’intervention',-23.113,71.79,1.47,.085,.49,.39,zinc,.027)
    # 09 · Housing and knurled grip around the original objective, anchor unchanged.
    b('Réarmement · joint périphérique',-23.074,71.79,1.47,.025,.421,.319,dark,.018)
    b('Réarmement · pare-pluie',-23.015,71.79,1.686,.256,.576,.043,zinc,.011)
    for yy in (71.515,72.065):
        b('Réarmement · retour latéral de capot',-23.017,yy,1.485,.194,.035,.40,zinc,.010)
    b('Réarmement · levier protégé',-23.041,71.72,1.44,.095,.102,.164,amber,.024)
    indicator=b('Réarmement · témoin',-23.056,71.93,1.54,.035,.086,.081,red,.013)
    sign('POSTE 07',-23.156,71.79,1.88,.113)
    b('Chemin de câbles · support longitudinal',-18.21,75.61,.39,12.93,.36,.19,zinc,.023)
    for dx in (0,.09,.18):
        tube('Chemin de câbles · faisceau',[
            (-12.11,75.72-dx,.485),(-16.5,75.69-dx,.502),(-20.7,75.67-dx,.506),(-22.72,75.58-dx,.564),(-23.19,75.51-dx,.93)],.031,rubber)
    # 10 · Seat the existing cable dress on a full carrier with brackets and end cap.
    for x in (-12.26,-14.18,-16.10,-18.46,-20.71,-22.77,-24.12):
        b('Chemin de câbles · selle ancrée',x,75.61,.240,.126,.42,.202,dark,.010)
        b('Chemin de câbles · bride traversante',x,75.61,.516,.071,.302,.058,zinc,.008)
    for j in (-1,1):
        b('Chemin de câbles · nervure pliée',-18.21,75.61+j*.179,.485,12.88,.038,.086,zinc,.006)
    b('Chemin de câbles · terminaison carénée',-23.19,75.46,.961,.47,.28,.214,steel,.025)
    b('Chemin de câbles · capuchon de rive',-11.795,75.61,.435,.080,.407,.238,zinc,.014)
    # The yard is tucked against the next infrastructure block, not a sky void.
    b('Poste · sol de service en arrière-plan',-31.0,70.15,-.141,21.7,31.0,.246,concrete)
    for n,(x,y,w,d,h) in enumerate([(-30.4,64.9,7.44,8.2,9.3),(-33.7,75.4,9.5,10.3,12.4),(-39.6,70.8,10.1,14.4,18.3)]):
        b('Arrière-plan · infrastructure de service',x,y,h/2,w,d,h,concrete)
        b('Arrière-plan · acrotère',x,y,h,w+.14,d+.16,.24,dark,.012)
        for i in range(3):
            b('Arrière-plan · grille technique',x+w/2+.011,y+(i-1)*d*.24,3.8+n*.70,.036,.75,1.16,dark,.007)
    for i,(x,y) in enumerate([(-13.11,72.0),(-18.72,69.62),(-22.84,71.45)]):
        for dx in (-.30,.30):
            rod('Poste · tige de suspension sous tablier',(x+dx,y,4.68),(x+dx,y,8.77),.036,dark)
            b('Poste · patte d’ancrage sous tablier',x+dx,y,8.756,.14,.12,.038,zinc,.008)
        b('Poste · boîtier de réglette',x,y,4.64,.81,.29,.12,dark,.024)
        b('Poste · diffuseur',x,y,4.567,.75,.22,.047,diff if i==0 else cold,.016)
        lamp('Poste / éclairement local '+str(i),(x,y,4.52),(x-.8,y,.14),340 if i==1 else 235,(1,.72,.44) if i==0 else (.72,.86,1),.64)
    for i,(x,y,w,d) in enumerate([(-14.11,72.12,1.92,.47),(-16.59,70.15,1.58,.68),(-20.52,69.85,2.64,.88),(-22.51,72.09,.82,.67)]):
        pts=[(x+w*.5*(.84+.11*math.cos(j*2.7))*math.cos(j*2*math.pi/14),
              y+d*.5*(.86+.12*math.sin(j))*math.sin(j*2*math.pi/14),.135) for j in range(14)]
        me=bpy.data.meshes.new('Poste · flaque au sol');me.from_pydata(pts,[],[tuple(range(14))]);me.materials.append(puddle)
        o=bpy.data.objects.new('Poste · eau et ruissellement',me);S.collection.objects.link(o)
    coll=bpy.data.collections.new('03.07 Poste électrique');S.collection.children.link(coll)
    for o in set(S.objects)-old:
        for c in list(o.users_collection):c.objects.unlink(o)
        coll.objects.link(o)
    S['poste_ressource_ancre']=[-22.90,71.79,1.44]
    S['poste_duree_defense']=28
    def set_power(active):
        indicator.data.materials[0]=green if active else red
        S['poste_rearme']=bool(active)
    set_power(False)
    return set_power


def validate_power(S,set_power):
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    pairs=[((-9.35,72.23),(-14.85,72.23)),((-10.80,71.52),(-14.75,71.52)),((-14.80,72.23),(-15.53,70.54)),
           ((-15.53,70.54),(-22.91,70.54)),((-22.91,70.54),(-22.91,71.79))]
    for a,b in pairs:
        for z in (.54,1.66):
            p=Vector((*a,z));q=Vector((*b,z));d=q-p
            hit,*_,o,_m=S.ray_cast(deps,p,d.normalized(),distance=d.length)
            assert not hit,(p,q,o.name)
    for x,y in [(-17.02,68.13),(-21.11,70.45),(-20.65,72.93)]:
        hit,p,*_=S.ray_cast(deps,Vector((x,y,4.7)),Vector((0,0,1)),distance=6)
        assert hit and p.z>7.5,(x,y,p)
    for state in (True,False):
        set_power(state)
        indicator=bpy.data.objects['Réarmement · témoin']
        assert indicator.data.materials[0].name.endswith('reprise' if state else 'attente')
    print('POSTE : 10 rayons libres, 3 contrôles de couverture, 2 états du témoin.',flush=True)
