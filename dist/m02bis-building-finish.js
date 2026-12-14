import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {M02_SERVICE_FURNITURE} from './m02bis-service-furniture.js?v=usages-1';

export const BUILDING_SECTIONS=Object.freeze({
 arrival:['cabine','couloir','dispensaire'],
 radio:['poste radio'],
 market:['charpente du marché','murs du marché'],
 street:['devantures','poste de soins','galerie HELIX'],
 transit:['sous-face de la passerelle','sas du Transit'],
 tower:['parvis','hall du Directoire'],
 vault:['plafond technique','cloisons du coffre'],
 dock:['charpente du quai','murs du quai','tunnel du convoi']
});

const COLORS={
 concrete:[0x65706b,.92,.07], cement:[0x9b9e8c,.90,.04], plate:[0x596970,.74,.40],
 steel:[0x7d8b8b,.55,.49], iron:[0x303f40,.81,.39], seam:[0x202c2b,.97,.06],
 copper:[0x896e58,.67,.40], wool:[0x615e4c,.98,.0], light:[0xc3d4c6,.49,.08,0x93af9e,.78],
 warm:[0xe2c697,.52,.06,0xcea978,.73], glaze:[0x899f96,.62,.22], paint:[0x667874,.83,.14]
};

export function attachM02BuildingFinish(T,area,sector){
 if(!Object.hasOwn(BUILDING_SECTIONS,sector))throw new Error('Enveloppe N02 inconnue : '+sector);
 const root=new T.Group();root.name='Enveloppes / '+sector;const drawn=new Map();
 let section='',seed=32671;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function use(name){section=name;}
 function piece(id,geometry,x,y,z){
  const key=section+'/'+id;
  geometry.translate(x,y,z);
  const a=geometry.getAttribute('position'),base=new T.Color(COLORS[id][0]),tint=.88+rand()*.23;
  const colors=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++){
   const h=Math.sin(a.getX(i)*8.71+a.getY(i)*3.83+a.getZ(i)*13.41);
   const v=tint+.033*h;
   colors[3*i]=base.r*v;colors[3*i+1]=base.g*v;colors[3*i+2]=base.b*v;
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  if(!drawn.has(key))drawn.set(key,{section,id,parts:[]});drawn.get(key).parts.push(geometry);
 }
 const box=(id,x,y,z,w,h,d)=>piece(id,new T.BoxGeometry(w,h,d),x,y,z);
 function span(id,a,b,w,d=w,round=false){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),M=A.clone().lerp(B,.5),L=A.distanceTo(B);
  const g=round?new T.CylinderGeometry(w,w,L,8):new T.BoxGeometry(w,L,d);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()));
  piece(id,g,M.x,M.y,M.z);
 }
 const pipe=(id,ps,r)=>{for(let i=1;i<ps.length;i++)span(id,ps[i-1],ps[i],r,r,true);};
 const along=(x,y,z,len,id='iron')=>box(id,x,y,z,len,.08,.105);
 const bracket=(x,y,z,a,b,c)=>span('steel',[x,y,z],[a,b,c],.056,.078);
 const washer=(x,y,z)=>box('steel',x,y,z,.067,.053,.077);
 function vent(x,y,z,s,size=1,axis='z'){
  const plate=(id,a,h,d,offset)=>axis==='z'?box(id,x,y+h,z+s*offset,a,d,.065):box(id,x+s*offset,y+h,z,.065,d,a);
  plate('iron',1.22*size,0,.49*size,0);
  plate('seam',1.05*size,0,.37*size,.039);
  for(let i=0;i<5;i++)plate('steel',.97*size,(i-2)*.064*size,.022*size,.082);
 }
 function ceilingBay(x,z,w,d,y,id='cement'){
  box('seam',x,y+.035,z,w+.077,.083,d+.077);
  box(id,x,y-.014,z,w-.025,.067,d-.025);
 }
 function strip(x,y,z,w,d,t='light'){
  box('iron',x,y+.026,z,w+.097,.112,d+.081);
  box(t,x,y-.038,z,w,.023,d);
 }
 function wallSkin(x,y,z,s,w,h,t='paint'){
  box('iron',x,y,z,.119,h+.055,w+.045);
  box(t,x+s*.066,y,z,.044,h,w);
  for(const a of [-1,1])box('steel',x+s*.093,y+h*.412*a,z,.034,.027,w*.87);
 }
 function utilityDoor(x,y,z,s,w=.81,h=1.09){
  wallSkin(x,y,z,s,w,h,'plate');
  box('seam',x+s*.092,y,z,.017,h*.76,w*.78);
  box('paint',x+s*.104,y,z,.016,h*.71,w*.73);
  for(const a of [-.32,.32])box('steel',x+s*.123,y+h*a,z-w*.36,.032,.099,.063);
  span('steel',[x+s*.125,y-.109,z+w*.268],[x+s*.125,y+.054,z+w*.268],.021,.021,true);
 }
 function cart({x,z,hx,hz,height},clinic){
  const w=hx*2-.022,d=hz*2-.035;
  for(const a of [-1,1])for(const b of [-1,1]){
   const X=x+a*(hx-.094),Z=z+b*(hz-.108);
   span('seam',[X-.026,.078,Z],[X+.028,.078,Z],.072,.072,true);
   span('steel',[X-.035,.078,Z],[X+.035,.078,Z],.025,.025,true);
   box('steel',X,.135,Z,.077,.096,.086);
   span('steel',[X,.148,Z],[X,.858,Z],.023,.023,true);
  }
  for(const y of [.271,.560,.870]){
   box(clinic?'glaze':'plate',x,y,z,w,.058,d);
   for(const a of [-1,1]){
    box('iron',x+hx*.94*a,y+.035,z,.041,.087,d);
    box('iron',x,y+.035,z+hz*.91*a,w,.087,.033);
   }
  }
  pipe('steel',[[x-hx*.78,.865,z-hz*.85],[x-hx*.78,.99,z-hz*.85],[x+hx*.78,.99,z-hz*.85],[x+hx*.78,.865,z-hz*.85]],.028);
  for(const [a,b,m] of clinic?[[-.19,.09,'wool'],[.15,.06,'cement'],[.23,-.14,'paint']]:[[-.20,-.16,'iron'],[.14,.12,'copper'],[-.15,.18,'plate']]){
   const y=.904,h=clinic?.102:.17;
   box(m,x+a,y+h*.5,z+b,.248,h,.207);
   box(clinic?'cement':'steel',x+a,y+h,z+b,.25,.016,.212);
   box('seam',x+a,y+h*.71,z+b+.11,.111,.023,.013);
  }
  for(const a of [-.20,.15]){
   box(clinic?'paint':'iron',x+a,.653,z,.30,.126,.347);
   box('steel',x+a,.652,z+.18,.155,.029,.019);
  }
 }
 if(sector==='arrival'){
  use('cabine');
  for(const x of [41.66,43.04,44.38]){
   for(const z of [90.09,93.86])ceilingBay(x,z,1.18,3.54,3.019,'plate');
   box('steel',x+.70,2.966,92,.058,.068,7.20);
  }
  for(const z of [89.45,92.01,94.57]){
   wallSkin(45.841,1.39,z,-1,2.43,2.33,'paint');
   box('seam',45.749,1.10,z,.026,.13,2.30); // protective bumper inside each panel
  }
  use('couloir');
  // Folded service spine with physical hatches between the original beams.
  for(const [a,b] of [[13.53,16.79],[17.31,22.45],[22.99,26.06],[26.63,29.77],[30.33,33.42],[33.99,37.12],[37.67,39.65]]){
   const x=(a+b)*.5,w=b-a;
   for(const [z,d] of [[90.86,.97],[93.11,1.05]]){
    ceilingBay(x,z,w,d,3.102,'plate');
    box('iron',x,3.034,z,w*.73,.071,.15);
    for(const xx of [a+.24,b-.24])washer(xx,3.001,z);
   }
   for(const z of [90.166,93.813])box('paint',x,.36,z,w*.94,.34,.074);
  }
  for(const [x,z,s] of [[14.73,93.772,-1],[24.66,93.772,-1],[32.14,93.772,-1],[37.84,93.772,-1]]){
   box('iron',x,1.68,z,1.03,.59,.077);vent(x,1.68,z-.039,s,.74);
  }
  use('dispensaire');
  // Lowered hygienic ceiling: panel bays supported by beams and separate return filters.
  for(const x of [13.32,15.59,17.92,20.16,22.42,24.67,26.90]){
   for(const z of [81.16,83.48,87.05,89.07])ceilingBay(x,z,2.12,z>88?1.54:1.82,3.205);
   box('iron',x+1.075,3.171,85,.077,.068,9.52);
  }
  for(const z of [82.42,86.42,88.27])box('steel',20,3.129,z,15.64,.089,.092);
  for(const x of [15.17,24.76]){
   box('iron',x,3.146,85.10,1.38,.133,.62);
   for(let i=0;i<8;i++)box('steel',x-.49+i*.14,3.069,85.10,.047,.029,.55);
  }
  for(const z of [81.95,84.82,87.91]){
   wallSkin(12.167,1.94,z,1,2.53,1.40,'glaze');
   wallSkin(27.829,2.68,z,-1,2.54,.66,'paint');
  }
  cart(M02_SERVICE_FURNITURE.clinic,true);
  for(const x of [14.37,17.25,25.75]){
   box('iron',x,1.95,80.151,2.05,.44,.10);
   box('glaze',x,1.95,80.218,1.93,.34,.052);
   box('steel',x,1.77,80.24,2.00,.031,.087);
  }
 }
 const tech=sector==='radio'||sector==='vault'?createTechnicalFloorKit(T,root,{low:true}):null;
 if(sector==='radio'){
  tech.add('poste-radio',{x1:28.32,x2:39.68,z1:80.40,z2:89.55},{y:.021});
  use('poste radio');
  cart(M02_SERVICE_FURNITURE.radio,false);
  for(const x of [28.185,39.816]){
   const s=x<30?1:-1;
   for(const z of [82.58,86.41,88.29]){
    wallSkin(x,1.89,z,s,1.65,1.18,'wool');
    for(let i=0;i<6;i++)box('iron',x+s*.102,1.428+i*.18,z,.027,.039,1.48);
   }
  }
  for(const x of [29.42,34.07,38.06]){
   for(const z of [81.95,88.34])ceilingBay(x,z,2.28,3.19,3.095,'iron');
   for(const a of [-.67,.67])pipe('copper',[[x+a,3.145,80.22],[x+a,2.889,80.48],[x+a,2.889,89.67]],.035);
  }
  box('iron',34,3.066,85.02,10.94,.165,.49);
  for(const x of [29.3,31.23,33.41,35.63,37.73]){
   box('steel',x,3.187,85.02,.16,.199,.62);
   box('seam',x,2.963,85.02,.72,.035,.42);
   for(const k of [-.13,.13])box('steel',x,2.940,85.02+k,.62,.021,.035);
  }
 }
 if(sector==='market'){
  const ribs=[-28.78,-23.25,-17.7,-12.15,-6.60,-1.05,4.50,10.03];
  use('murs du marché');
  for(const [i,x] of ribs.slice(0,-1).entries()){
   const xx=(x+ribs[i+1])*.5;
   for(const [z,s] of [[80.232,1],[97.764,-1]]){
    if(s===1&&Math.abs(xx)<4.0)continue;
    box('iron',xx,4.44,z,4.76,.144,.146);
    for(const dx of [-1.57,0,1.57]){
     box('paint',xx+dx,4.97,z+s*.023,1.45,.87,.129);
     box('steel',xx+dx,4.55,z+s*.084,1.39,.043,.115);
    }
    vent(xx,3.61,z+s*.108,s,1.18);
    box('concrete',xx,1.36,z,4.28,.96,.173);
   }
  }
  use('charpente du marché');
  // Two real rectangular longitudinal plenums tied back to the curved ribs.
  for(const z of [82.11,95.89]){
   const sign=z<89?-1:1;
   for(let i=0;i<7;i++){
    const a=ribs[i],b=ribs[i+1],x=(a+b)*.5;
    box('plate',x,6.175,z,b-a-.086,.47,.70);
    box('iron',x,5.940,z,b-a-.11,.079,.76);
    box('steel',a,6.174,z,.138,.545,.823);
    for(const dx of [-.24,.24])span('steel',[a+dx,6.379,z],[a+dx,8.48,z],.031,.055);
    bracket(a,6.33,z,a,6.86,z+sign*1.52);
    for(let j=0;j<7;j++)box('iron',x-.30+j*.10,5.890,z,.037,.027,.49);
   }
  }
  for(const x of [-23.25,-12.15,-1.05,10.03]){
   box('iron',x,7.01,89,.249,.272,12.58);
   for(const z of [85.34,92.71]){
    box('steel',x,7.27,z,.143,.40,.148);
    box('iron',x,7.68,z,.100,1.09,.098);
    if(x===-1.05||x===-23.25)strip(x,6.85,z,.26,1.07,'warm');
   }
  }
 }
 if(sector==='street'){
  use('devantures');
  // Occupied facade edge: old shopfront frames, kick plates, awning consoles.
  const fronts=[[-1,72],[-1,44.8],[-1,31.2],[-1,4],[-1,-23.2],[1,72],[1,58.4],[1,31.2],[1,17.6],[1,-9.6],[1,-36.8]];
  for(const [s,z] of fronts){
   const x=s*13.535,k=-s;
   for(const q of [-4.33,4.33]){
    box('concrete',x,2.83,z+q,.43,.239,3.94);
    for(const off of [-1.83,1.83])box('steel',x+k*.095,1.48,z+q+off,.17,2.69,.13);
    box('seam',x+k*.129,.29,z+q,.076,.24,3.48);
   }
   utilityDoor(x,1.053,z,k,.97,1.86);
   pipe('copper',[[x,2.72,z-2.23],[x+k*.12,3.22,z-2.21],[x+k*.12,3.22,z+2.17]],.028);
   for(const a of [-1.83,1.77])box('steel',x+k*.092,3.21,z+a,.16,.099,.089);
  }
  use('poste de soins');
  for(const x of [-10.95,-8.70,-6.44,-4.18])for(const z of [49.62,53.42,56.78])ceilingBay(x,z,1.96,2.56,3.316,'paint');
  for(const z of [48.40,51.58,55.25,57.56])box('steel',-7.92,3.199,z,9.72,.123,.131);
  for(const z of [49.7,51.8,53.90,55.99])wallSkin(-13.54,1.73,z,1,1.96,1.72,'glaze');
  for(const z of [48.15,57.856]){
   for(const x of [-12.18,-10.07,-8.00,-5.95,-4.00]){
    box('paint',x,1.10,z,1.91,.73,.106);
    box('steel',x,1.50,z,1.96,.053,.123);
   }
  }
  use('galerie HELIX');
  for(const z of [11.48,13.07,15.39,17.14]){
   ceilingBay(-10.14,z,3.45,1.39,3.514,'plate');
   wallSkin(-11.735,1.99,z,1,1.40,1.38,'paint');
  }
  for(const z of [10.80,13.95,17.92])box('iron',-10.39,3.438,z,3.35,.125,.116);
 }
 if(sector==='transit'){
  use('sous-face de la passerelle');
  // Inspection walkway services hang below the stair slab, never from handrails.
  for(const z of [-19.49,-16.52]){
   pipe('copper',[[-8.75,11.46,z],[-7.91,11.16,z],[7.91,11.16,z],[8.75,11.46,z]],.051);
   for(const x of [-7.51,-4.64,-1.72,1.42,4.38,7.34])box('steel',x,11.33,z,.117,.37,.144);
  }
  for(const x of [-7.24,-4.55,-1.86,1.42,4.10,7.11]){
   box('plate',x,11.75,-18.04,2.14,.095,3.48);
   for(const z of [-19.43,-16.58])box('steel',x,11.684,z,2.03,.044,.105);
  }
  use('sas du Transit');
  for(const z of [-61.88,-63.32,-64.80,-66.37,-67.82]){
   ceilingBay(-5,z,4.10,1.20,4.028,'plate');
   box('iron',-5,3.975,z+.67,4.18,.076,.088);
   for(const [x,s] of [[-7.065,1],[-2.935,-1]])wallSkin(x,1.24,z,s,1.32,.83,'paint');
  }
  for(const x of [-6.74,-3.26]){
   pipe('copper',[[x,3.54,-68.37],[x,3.69,-67.90],[x,3.69,-61.36]],.052);
   for(const z of [-66.7,-64.65,-62.59])bracket(x,3.68,z,x+(x<-5?-.30:.30),4.09,z);
  }
 }
 if(sector==='tower'){
  use('parvis');
  for(const x of [-12.25,-9.53,-6.85,6.70,9.46,12.21]){
   box('concrete',x,3.08,-81.65,2.48,1.76,.190);
   box('iron',x,4.024,-81.54,2.50,.12,.167);
   for(const y of [2.28,3.01,3.76])box('steel',x+.93,y,-81.53,.042,.043,.10);
  }
  use('hall du Directoire');
  for(const z of [-85.25,-89.04,-92.63]){
   for(const x of [-8.65,-4.35,0,4.35,8.65]){
    ceilingBay(x,z,3.94,2.31,7.325,'plate');
    box('iron',x,7.237,z,3.86,.106,.145);
   }
  }
  for(const x of [-7.02,7.02]){
   box('plate',x,6.61,-88.07,.613,.53,10.90);
   box('iron',x,6.331,-88.07,.688,.073,10.93);
   for(const z of [-83.85,-87.47,-91.05])box('steel',x,6.99,z,.862,.22,.21);
  }
  // The desk wall becomes a whole acoustic/control wall, not a few loose props.
  for(const x of [-10.90,-8.0,-5.20,-2.62,0,2.62,5.20,8.0,10.90]){
   box('iron',x,4.04,-93.873,2.38,3.39,.124);
   box('paint',x,4.14,-93.788,2.22,3.06,.062);
   box('steel',x,5.541,-93.736,2.31,.064,.108);
   for(let i=0;i<5;i++)box('iron',x,2.91+i*.132,-93.731,2.02,.065,.044);
  }
  for(const x of [-11.21,-8.47,-5.64,5.64,8.47,11.21]){
   box('concrete',x,1.29,-93.91,2.16,1.19,.176);
   box('steel',x,1.916,-93.80,2.20,.074,.136);
  }
  box('iron',0,2.36,-93.77,5.57,.087,.149);
  for(const x of [-2.27,-1.14,0,1.14,2.27])box('plate',x,2.06,-93.73,.11,.603,.15);
 }
 if(sector==='vault'){
  tech.add('coffre-technique',{x1:-39.25,x2:-14.92,z1:-95.74,z2:-82.41},{y:.021});
  use('plafond technique');
  // Colour-coded overhead services occupy separate bays and feed the racks.
  for(const z of [-93.2,-89.23,-84.59]){
   for(const x of [-35.0,-31,-27,-23,-19]){
    ceilingBay(x,z,3.46,2.76,5.390,'iron');
   }
   box('plate',-27.06,5.03,z,24.94,.263,.645);
   box('iron',-27.06,4.88,z,24.95,.088,.71);
   for(const x of [-37,-33,-29,-25,-21,-17])box('steel',x,5.19,z,.154,.324,.78);
  }
  for(const [z,id] of [[-93.61,'copper'],[-84.10,'blue']]){
   const c=id==='blue'?'paint':id;
   pipe(c,[[-39.91,4.73,z],[-39.51,4.51,z],[-15.98,4.51,z],[-14.91,4.49,z]],.073);
   for(const x of [-37,-33,-29,-25,-21,-17])bracket(x,4.49,z,x,5.43,z);
  }
  use('cloisons du coffre');
  for(const z of [-95.920,-82.151]){
   const s=z<-90?1:-1;
   for(const x of [-37.75,-35.13,-32.43,-29.76,-27.09,-24.39,-21.69,-18.99,-16.29]){
    box('concrete',x,1.42,z,2.52,1.27,.086);
    box('paint',x,2.49,z+s*.010,2.47,.86,.095);
    box('steel',x,.735,z+s*.062,2.51,.093,.074);
    if(x>-25.0&&x<-19.1)vent(x,2.51,z+s*.07,s,.84);
   }
  }
 }
 if(sector==='dock'){
  use('charpente du quai');
  for(const z of [-94.1,-84.3]){
   for(const [a,b] of [[16.1,18.48],[18.53,23.76],[23.85,29.36],[29.44,34.86],[34.95,40.35],[40.46,44.16]]){
    const x=(a+b)*.5,w=b-a;
    box('iron',x,8.42,z,w,.44,.63);
    box('plate',x,8.209,z,w-.032,.085,.726);
    for(const xx of [a+.16,b-.16])box('steel',xx,8.427,z,.13,.519,.742);
   }
   for(const x of [18.5,23.8,29.4,34.9,40.4]){
    span('steel',[x,8.45,z],[x,9.22,z],.089,.143);
    box('steel',x,9.127,z,.195,.119,.817);
   }
  }
  for(const z of [-91.82,-88.12,-86.34]){
   for(const x of [19.9,25.9,31.91,37.95,43.64])ceilingBay(x,z,4.9,1.32,9.693,'plate');
  }
  use('murs du quai');
  for(const z of [-95.852,-82.280]){
   const s=z<-90?1:-1;
   for(const x of [20.24,25.64,31.02,36.45,41.68]){
    box('plate',x,3.10,z,4.35,2.79,.139);
    box('paint',x,3.16,z+s*.081,4.17,2.57,.046);
    box('steel',x,1.65,z+s*.086,4.36,.137,.161);
    box('steel',x,4.58,z+s*.086,4.36,.111,.166);
    for(const y of [2.00,4.22])box('iron',x,y,z+s*.114,3.89,.054,.084);
    vent(x,3.42,z+s*.113,s,1.30);
   }
  }
  use('tunnel du convoi');
  for(const x of [48.83,50.43,54.86,57.91]){
   for(const z of [-93.91,-86.17]){
    const s=z<-90?1:-1;
    box('concrete',x,2.39,z,1.56,2.43,.107);
    box('steel',x,1.13,z+s*.052,1.53,.093,.087);
   }
  }
  for(const z of [-92.86,-87.18]){
   box('plate',54.5,5.902,z,15.1,.147,.365);
   for(const x of [48.19,52.64,57.39,60.68])washer(x,5.805,z);
  }
 }
 const sections=new Map(),materials=new Map();
 for(const {section,id,parts} of drawn.values()){
  if(!sections.has(section)){const group=new T.Group();group.name=section;sections.set(section,group);root.add(group);}
  if(!materials.has(id)){
   const [,roughness,metalness,emissive,emissiveIntensity]=COLORS[id];
   materials.set(id,new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,...(emissive?{emissive,emissiveIntensity}:{})}));
  }
  const mesh=new T.Mesh(mergeGeometries(parts),materials.get(id));
  mesh.name=section+' · '+id;sections.get(section).add(mesh);
  tech?.dispose();for(const p of parts)p.dispose();
 }
 area.add(root);return root;
}
