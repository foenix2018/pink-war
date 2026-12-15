// Purely visual props for the JANUS NPCs. No combat registration.
export function makeJanusEquipment(T){
 const cube=new T.BoxGeometry(1,1,1), meshes=new Set([cube]), cueMaterials=new Set();
 const M=[
  new T.MeshStandardMaterial({color:0x252f35,metalness:.63,roughness:.36}),
  new T.MeshStandardMaterial({color:0x13181d,metalness:.21,roughness:.75}),
  new T.MeshStandardMaterial({color:0x68777c,metalness:.77,roughness:.42}),
  new T.MeshStandardMaterial({color:0x91e5ec,emissive:0x368c9a,emissiveIntensity:1.55,roughness:.32}),
  new T.MeshStandardMaterial({color:0xd59953,metalness:.34,roughness:.57})
 ];
 function block(parent,m,x,y,z,w,h,d){
  const o=new T.Mesh(cube,M[m]);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 function shell(parent,m,xy,z,depth){
  const s=new T.Shape();xy.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:1});
  meshes.add(g);const o=new T.Mesh(g,M[m]);
  // Profile drawn in (longitudinal, vertical), extruded across the width.
  o.rotation.y=-Math.PI/2;o.position.set(depth/2,0,z);parent.add(o);return o;
 }
 // Rounded octagonal fuselage, changing section along the length.
 function hull(parent,m,rings){
  const f=[[-.62,1],[.62,1],[1,.65],[1,-.60],[.62,-1],[-.62,-1],[-1,-.60],[-1,.65]];
  const v=[],idx=[];
  for(const [z,y,w,h] of rings)for(const [x,k] of f)v.push(w*x,y+h*k,z);
  for(let r=0;r<rings.length-1;r++)for(let i=0;i<8;i++){
   const j=(i+1)%8,a=r*8+i,b=r*8+j;idx.push(a,b,b+8,a,b+8,a+8);
  }
  for(let i=1;i<7;i++)idx.push(0,i+1,i,(rings.length-1)*8,(rings.length-1)*8+i,(rings.length-1)*8+i+1);
  for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();
  // The side plates retain their shape when seen from an oblique angle.
  meshes.add(g);const o=new T.Mesh(g,M[m]);parent.add(o);return o;
 }
 function carbine(){
  const o=new T.Group();o.name='VIGIE-8 | carabine à impulsions';
  hull(o,0,[[-.215,.024,.024,.029],[-.179,.033,.031,.040],[-.097,.044,.040,.050],
            [.023,.033,.043,.047],[.183,.029,.035,.038],[.245,.025,.026,.027],[.292,.020,.023,.022]]);
  hull(o,1,[[-.230,.016,.026,.032],[-.220,.024,.030,.037],[-.198,.027,.032,.039]]);
  hull(o,2,[[.237,.025,.027,.027],[.268,.021,.029,.029],[.294,.024,.030,.024],[.318,.023,.021,.020]]);
  hull(o,1,[[.309,.025,.018,.017],[.321,.026,.015,.013]]);
  hull(o,3,[[.317,.026,.009,.009],[.322,.026,.009,.009]]);
  const cue=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x91e5ec}));
  cueMaterials.add(cue.material);cue.name='Voyant de charge JANUS';cue.position.set(0,.026,.327);
  cue.scale.set(.017,.017,.007);cue.visible=false;o.add(cue);o.userData.chargeCue=cue;

  shell(o,1,[[-.108,.008],[-.048,.016],[-.031,-.084],[-.085,-.100]],0,.040);
  hull(o,1,[[.086,-.035,.018,.017],[.130,-.040,.025,.021],[.183,-.028,.020,.018]]);
  for(const s of [-1,1]){
   const flank=s*.044;
   block(o,3,flank,.029,.070,.004,.007,.057);
   block(o,4,s*.037,.040,-.123,.004,.010,.030);
   for(let i=0;i<6;i++)block(o,2,s*.033,.035,.102+i*.018,.006,.014,.006).rotation.x=.20;
   block(o,1,s*.031,.062,-.064,.014,.012,.075);
  }
  hull(o,1,[[-.023,.081,.017,.014],[.001,.098,.021,.024],[.037,.096,.018,.022],[.065,.085,.014,.016]]);
  hull(o,3,[[.062,.087,.009,.009],[.066,.087,.009,.009]]);
  return o;
 }
 function holster(){
  const o=new T.Group();o.name='NOD-2 | pistolet à impulsions dans son étui';
  hull(o,1,[[-.080,.001,.019,.027],[-.053,.001,.028,.039],[.044,-.005,.028,.045],[.104,-.010,.018,.024]]);
  hull(o,0,[[-.081,.041,.018,.011],[-.057,.040,.023,.014],[.005,.035,.022,.013],[.048,.031,.019,.009]]);
  shell(o,2,[[-.082,.031],[-.054,.048],[-.027,.023],[-.054,-.057],[-.085,-.060]],0,.033);
  block(o,3,.023,.044,.006,.004,.006,.032);
  const strap=block(o,1,0,-.013,-.012,.063,.050,.023);strap.rotation.x=-.18;
  block(o,2,.035,.001,-.012,.009,.019,.024);
  return o;
 }
 function radio(){
  const o=new T.Group();o.name='Commande radio du plastron';
  block(o,1,0,0,0,.056,.084,.030);block(o,2,0,.026,.017,.048,.023,.006);
  block(o,3,.013,.026,.022,.010,.008,.004);
  for(let i=0;i<3;i++)block(o,2,0,-.013-i*.012,.017,.030,.003,.004);
  return o;
 }
 function salvageModule(){
  const o=new T.Group();o.name='Module électronique amovible · JANUS';
  hull(o,0,[[-.032,0,.020,.008],[-.022,0,.027,.014],[.025,0,.027,.014],[.035,0,.020,.008]]);
  block(o,3,0,.014,.006,.015,.003,.031);
  for(let i=0;i<4;i++)block(o,4,-.014+.009*i,.014,-.023,.004,.004,.013);
  return o;
 }
 return {carbine,holster,radio,salvageModule,gloveMaterials:{plate:M[0],trim:M[2],fabric:M[1],glow:M[4]},dispose(){for(const g of meshes)g.dispose();for(const m of [...M,...cueMaterials])m.dispose();}};
}
