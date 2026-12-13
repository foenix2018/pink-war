import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {M02_PURPOSE_LAYOUT} from './m02bis-purpose-layout.js?v=usages-1';

const finish={
 plate:[0x53656e,.71,.37], iron:[0x344044,.82,.39], steel:[0x758586,.56,.58], joint:[0x232b2a,.98,.05],
 oak:[0x795940,.88,.04], olive:[0x68705b,.93,.12], canvas:[0x8c785a,.98,.01],
 plaster:[0x8a9e91,.82,.08], copper:[0x9b6b45,.68,.39], glass:[0xb8c3a9,.56,.1],
 paper:[0xb8ae8c,.95,0], amber:[0xd8ad68,.58,.04,0xc99446,.55],
 teal:[0x425f5a,.75,.22], restraint:[0x6b5750,.89,.06],
 cool:[0xb6dacb,.46,.05,0x83a99b,.65]
};
export function attachM02PurposeProps(T,model,sector){
 const plan=M02_PURPOSE_LAYOUT[sector];
 if(!plan)return null;
 const root=new T.Group();root.name='Usages / '+sector;model.add(root);
 const materials=new Map();
 for(const spec of plan){
  const {id,x,z,hx,hz}=spec,parts=new Map(),fixture=new T.Group();fixture.name=id;fixture.position.set(x,0,z);root.add(fixture);
  function put(name,g,a,y,b){
   g.translate(a,y,b);
   if(!parts.has(name))parts.set(name,[]);
   parts.get(name).push(g);
  }
  const box=(n,a,y,b,w,h,d)=>put(n,new T.BoxGeometry(w,h,d),a,y,b);
  function rod(n,a,b,r,radial=10){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),M=A.clone().lerp(B,.5),g=new T.CylinderGeometry(r,r,A.distanceTo(B),radial);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()));
   put(n,g,...M.toArray());
  }
  function tube(n,ps,r){for(let i=1;i<ps.length;i++)rod(n,ps[i-1],ps[i],r,8);}
  function bag(a,b,y,w,d,h,n,dir=0){
   // Compressible sacks: broad sides, narrow stitched shoulders, weighted base.
   const rows=12,cols=8,verts=[],faces=[],hint=[];
   for(let j=0;j<=rows;j++){
    const zz=(j/rows-.5)*d;
    for(let i=0;i<cols;i++){
     const u=i/cols*Math.PI*2;
     const f=(.86+.14*Math.sin(Math.PI*j/rows))*(1+.035*Math.sin((j+2)*2.1+dir));
     const xx=Math.cos(u)*w*.5*f,yy=Math.sin(u)*h*.50*f;
     const ca=Math.cos(dir),sa=Math.sin(dir);
     verts.push(a+xx*ca+zz*sa,y+yy,b+zz*ca-xx*sa);
     if(i===2)hint.push([a+xx*ca+zz*sa,y+yy+.006,b+zz*ca-xx*sa]);
    }
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*cols+i,b=j*cols+(i+1)%cols;faces.push(a,b,b+cols,a,b+cols,a+cols);}
   for(let i=1;i<cols-1;i++){faces.push(0,i+1,i,rows*cols,rows*cols+i,rows*cols+i+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(faces);g.computeVertexNormals();
   // Normal UV channel keeps geometry batch-compatible; colour supplies the finish.
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(verts.length/3*2),2));
   put(n,g,0,0,0);tube('paper',hint,.0047);
  }
  function leg(a,b,y=.87){
   rod('iron',[a,.041,b],[a,y,b],.043,8);
   box('steel',a,.045,b,.115,.067,.116);
  }
  function table(t,y=.93){
   box(t,0,y,0,hx*1.93,.105,hz*1.91);
   for(const a of [-1,1])for(const b of [-1,1])leg(a*(hx-.105),b*(hz-.09),y-.067);
   for(const b of [-1,1])rod('iron',[-hx+.1,.39,b*(hz-.09)],[hx-.1,.39,b*(hz-.09)],.032,8);
  }
  function crate(a,y,b,w,h,d,t='oak'){
   box(t,a,y+h*.5,b,w,h,d);
   for(const o of [-w*.40,w*.40]){
    box('iron',a+o,y+h+.021,b,w*.09,.042,d);
    for(const s of [-1,1])box('iron',a+o,y+h*.50,b+s*d*.497,w*.09,h+.04,.031);
   }
   box('joint',a,y+h*.70,b+d*.502,w*.32,.043,.024);
  }
  function strap(x,y,z,w,d){
   box('restraint',x,y,z,w,.032,d);
   box('steel',x,y+.018,z+d*.095,w*1.37,.024,.073);
  }
  if(id==='weigh'){
   table('oak');
   // Counterweight scale, pan, drawers, and hand-wrapped goods.
   box('iron',-.46,1.018,.06,.47,.080,.34);
   rod('steel',[-.46,1.05,.05],[-.46,1.176,.05],.034);
   box('iron',-.46,1.175,.05,.314,.087,.17);
   box('paper',-.46,1.182,.143,.212,.048,.019);
   rod('copper',[-.46,1.215,.053],[-.46,1.249,.053],.039);
   box('steel',-.46,1.272,.053,.352,.034,.287);
   for(const a of [.087,.375,.652])bag(a,.18,1.053,.23,.36,.15,a<.2?'olive':'canvas',a*.47);
   for(const a of [-.61,.12,.58]){box('paper',a,1.000,-.24,.15,.014,.19);box('joint',a,1.009,-.223,.092,.008,.012);}
   box('iron',.05,.709,.13,.69,.245,.62);
   for(const a of [-.15,.22])box('steel',a,.740,.465,.229,.041,.088);
  }else if(id==='water'){
   for(const a of [-.49,.47]){
    const b=a<0?.08:-.14;
    rod('teal',[a,.10,b],[a,.94,b],.324,14);
    for(const y of [.178,.58,.893])rod('iron',[a,y-.025,b],[a,y+.025,b],.339,14);
    rod('steel',[a,.955,b],[a,1.01,b],.215,12);
    rod('iron',[a,.99,b+.04],[a,1.085,b+.04],.053,10);
    tube('copper',[[a,.71,b+.29],[a,.71,b+.36],[a,.626,b+.36]],.018);
    box('paper',a,.715,b+.325,.218,.133,.018);
   }
   // Timber skids and a hanging hose are fixed within the lip of the collecting rack.
   for(const a of [-.56,0,.56])box('oak',a,.066,0,.197,.132,.892);
   for(const b of [-.34,.34])box('iron',0,1.099,b,1.62,.077,.089);
   for(const a of [-.778,.778])for(const b of [-.32,.32])rod('steel',[a,.12,b],[a,1.115,b],.033,8);
   for(let j=0;j<9;j++){
    const a=2*Math.PI*j/9,b=2*Math.PI*(j+1)/9;
    rod('joint',[.11+.132*Math.cos(a),.78+.22*Math.sin(a),.357],[.11+.132*Math.cos(b),.78+.22*Math.sin(b),.357],.019,8);
   }
  }else if(id==='triage'){
   table('plaster',.90);
   box('teal',0,.385,0,1.73,.064,.91);
   crate(-.39,.42,0,.57,.23,.526,'plaster');crate(.357,.42,.13,.62,.22,.52,'teal');
   // Trays and wrapped linen make the sorting station visibly different from the two registries.
   for(const a of [-.50,.033,.58]){
    box('iron',a,.969,.13,.421,.047,.46);
    for(const c of [-.209,.209])box('steel',a+c,1.018,.13,.036,.089,.46);
    bag(a,.14,1.084,.291,.355,.17,a<0?'plaster':'canvas',.23);
   }
   box('iron',.648,1.078,-.294,.346,.239,.282);
   box('cool',.648,1.099,-.145,.243,.094,.027);
   for(const a of [.545,.622,.71])box('steel',a,1.014,-.141,.053,.043,.031);
  }else if(id==='waiting'){
   // Joined seating with scooped support ribs and a folded blanket.
   for(const a of [-.67,0,.67]){
    box('teal',a,.46,0,.609,.106,.553);
    tube('iron',[[a-.238,.061,-.22],[a-.238,.47,-.22],[a-.238,.481,.229],[a-.238,.855,.235]],.026);
    tube('iron',[[a+.238,.061,-.22],[a+.238,.47,-.22],[a+.238,.481,.229],[a+.238,.855,.235]],.026);
    box('teal',a,.727,.242,.574,.286,.073);
    for(const d of [-.238,.238])box('iron',a+d,.065,-.22,.087,.024,.094);
    for(const n of [-.137,.137])box('steel',a+n,.688,.291,.057,.225,.041);
   }
   rod('iron',[-.95,.31,0],[.95,.31,0],.039,8);
   bag(-.66,-.018,.585,.44,.416,.13,'canvas',.18);
  }else if(id==='repair'){
   table('plate',.96);
   box('iron',-.53,.44,.145,.791,.705,.576);
   for(const y of [.311,.501,.692]){
    box('teal',-.53,y,.432,.703,.156,.036);
    box('steel',-.53,y+.022,.461,.261,.033,.038);
   }
   box('joint',.39,1.027,.007,.61,.035,.43);
   for(const a of [.21,.38,.55]){
    box('steel',a,1.05,-.009,.105,.038,.327);
    for(const z of [-.097,.132])box('copper',a,1.071,z,.082,.039,.037);
   }
   box('iron',.817,1.137,-.21,.454,.249,.346);
   box('amber',.817,1.174,-.028,.298,.086,.029);
   tube('joint',[[.47,1.061,-.12],[.36,1.16,-.021],[.2,1.078,.17]],.012);
   for(const a of [-.70,-.31]){box('iron',a,1.071,.085,.319,.117,.448);box('paper',a,1.140,.086,.229,.011,.14);}
  }else if(id==='freight'){
   table('oak',.95);
   // Dock manifest, capstan handle and open cargo measurement frame.
   box('iron',-.44,1.022,.19,.562,.051,.35);
   box('paper',-.44,1.054,.19,.445,.023,.278);
   for(let i=0;i<5;i++)box('joint',-.458,1.068,.11+i*.027,.321,.006,.007);
   for(const a of [.34,.87])rod('steel',[a,1.010,-.32],[a,1.36,-.32],.033);
   rod('steel',[.34,1.36,-.32],[.87,1.36,-.32],.028);
   box('iron',.598,1.081,-.30,.401,.142,.318);
   box('amber',.599,1.112,-.127,.277,.061,.023);
   for(const a of [-.71,-.32,.58])crate(a,.077,.045,.36,.33,.544,'canvas');
  }else if(id==='pallet'){
   for(const a of [-.83,0,.83])box('oak',a,.058,0,.147,.116,1.233);
   for(const b of [-.51,-.24,.025,.285,.524])box('oak',0,.132,b,2.104,.097,.192);
   crate(-.51,.18,.013,.93,.405,1.04,'oak');crate(.51,.18,.024,.945,.405,1.03,'teal');
   // Measured cloth over two low cases and two tied packing bags.
   bag(-.53,.014,.668,.88,.88,.207,'canvas',.135);
   bag(.485,.078,.69,.87,.81,.218,'olive',-.150);
   for(const a of [-.59,.48]){
    strap(a,.778,.024,.066,.70);
    tube('restraint',[[a,.778,.345],[a,.735,.467],[a,.329,.50],[a,.292,.467]],.022);
   }
   box('iron',0,.923,-.294,.348,.191,.39);
   box('paper',0,.929,-.089,.188,.066,.015);
  }
  for(const [name,list] of parts){
   if(!materials.has(name)){
    const [color,roughness,metalness,emissive,emissiveIntensity]=finish[name];
    materials.set(name,new T.MeshStandardMaterial({color,roughness,metalness,...(emissive?{emissive,emissiveIntensity}:{})}));
   }
   const mesh=new T.Mesh(mergeGeometries(list),materials.get(name));mesh.name=id+' / '+name;fixture.add(mesh);
   for(const g of list)g.dispose();
  }
 }
 return root;
}
