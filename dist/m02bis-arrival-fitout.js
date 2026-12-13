import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Décor solidaire des parois de l'arrivée. Les vantaux, le sol et les
// collisions restent ceux du sas d'origine (aucune surépaisseur au seuil).
export function attachM02ArrivalFitout(T,model){
 const group=new T.Group();group.name='Bas-Niveaux / équipements du monte-charge et du couloir';
 const palette={
  frame:[0x344144,.51,.55],steel:[0x7d8c8a,.41,.62],dark:[0x131b1c,.77,.24],
  seal:[0x222522,.92,0],copper:[0x986c4c,.65,.42],oxide:[0x735547,.83,.15],
  ivory:[0xd8bc8d,.38,.16,0xe8a95c,.9],aqua:[0xc0d9d3,.36,.15,0x93d9cb,.53]
 };
 const material={};
 for(const [id,[color,roughness,metalness,emissive,emissiveIntensity]] of Object.entries(palette))
  material[id]=new T.MeshStandardMaterial({color,roughness,metalness,...(emissive?{emissive,emissiveIntensity}:{})});
 const bins=new Map();
 function put(id,g,x,y,z,axis){
  if(axis==='x')g.rotateZ(Math.PI/2);
  if(axis==='z')g.rotateX(Math.PI/2);
  g.translate(x,y,z);
  if(!bins.has(id))bins.set(id,[]);
  bins.get(id).push(g);
 }
 const box=(id,x,y,z,a,b,c)=>put(id,new T.BoxGeometry(a,b,c),x,y,z);
 const bolt=(x,y,z,axis='x')=>put('steel',new T.CylinderGeometry(.025,.025,.018,6),x,y,z,axis);
 const pipe=(id,x,y,z,r,len,axis)=>put(id,new T.CylinderGeometry(r,r,len,10,1,true),x,y,z,axis);
 function frame(x,y,z){
  const shape=new T.Shape(),p=[[-.091,-.16],[.09,-.16],[.145,-.105],[.145,.105],[.09,.16],[-.091,.16],[-.129,.105],[-.129,-.105]];
  p.forEach(([a,b],i)=>i?shape.lineTo(a,b):shape.moveTo(a,b));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:.062,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1,curveSegments:1});
  g.rotateY(Math.PI/2);put('frame',g,x,y,z);
 }
 // Portique habillé des deux côtés, joints d'arrêt et fixations visibles.
 for(const x of [39.78,40.31]){
  for(const z of [90.43,93.57]){
   box('frame',x,1.22,z,.112,2.44,.162);box('steel',x,1.30,z,.131,2.32,.042);
   box('seal',x,1.21,z+(z<92?.077:-.077),.119,2.37,.017);
   for(const y of [.26,1.26,2.24])bolt(x+(x<40?-.061:.067),y,z);
  }
  box('frame',x,2.652,92,.143,.142,3.32);
  box('steel',x,2.647,92,.156,.036,3.01);
 }
 // Capots de service dans la cabine, reliés au linteau par des gaines.
 for(const z of [89.91,94.08]){
  frame(40.27,1.59,z);
  box('dark',40.38,1.59,z,.055,.236,.214);
  for(const dz of [-.071,.071])for(const dy of [-.081,.081])bolt(40.415,1.59+dy,z+dz);
  pipe('copper',40.305,2.15,z,.023,.82,'y');box('frame',40.305,2.58,z,.116,.14,.132);
 }
 for(const z of [88.16,95.84])for(const x of [41.38,43.04,44.76]){
  box('frame',x,1.02,z,.18,.16,.122);
  pipe('steel',x,1.02,z+(z<92?.08:-.08),.035,1.49,'x');
 }
 for(const x of [41.37,44.63]){
  box('frame',x,2.985,92,.088,.183,5.88);
  for(const z of [89.54,94.45]){box('dark',x,2.877,z,.31,.10,.55);box('ivory',x,2.826,z,.226,.018,.43);}
 }
 // Deux réseaux différents dans le couloir : conduites bridées et plinthes.
 for(const [a,b,y,z,r,id] of [[25.34,39.67,2.38,93.72,.056,'copper'],[25.34,39.67,2.56,93.72,.044,'oxide']]){
  pipe(id,(a+b)*.5,y,z,r,b-a,'x');
  for(const x of [25.39,28.67,32.11,35.6,39.51]){
   pipe('steel',x,y,z,r+.016,.092,'x');
   box('frame',x,y,93.81,.116,.152,.113);
  }
  for(const x of [a,b])box('frame',x,y,93.81,.17,.22,.21);
 }
 for(const [a,b] of [[21.75,28.41],[28.51,33.02],[33.14,36.03],[36.16,39.77]]){
  box('dark',(a+b)/2,.115,93.815,b-a,.20,.080);
  box('steel',(a+b)/2,.226,93.813,b-a,.023,.082);
 }
 for(const [x,z] of [[36.12,91.13],[31.68,92.9],[26.65,91.13],[22.38,92.9]]){
  box('frame',x,3.074,z,.21,.174,.26);box('dark',x,2.95,z,1.19,.075,.22);
  box('aqua',x,2.906,z,1.02,.022,.129);
  for(const d of [-.52,.52])bolt(x+d,2.896,z,'y');
 }
 // Petit voyant de disponibilité, lié à l'ouverture réelle (pas une pancarte).
 const signal=new T.MeshStandardMaterial({color:0xc88140,emissive:0xe3752c,emissiveIntensity:1.55,roughness:.36});
 for(const x of [39.692,40.402]){
  box('dark',x,1.50,93.68,.083,.162,.13);
  const lens=new T.Mesh(new T.BoxGeometry(.024,.07,.073),signal);
  lens.position.set(x+(x<40?-.047:.047),1.504,93.682);group.add(lens);
 }
 for(const [id,geometries] of bins){
  // Extruded profiles are non-indexed, while the other parts are indexed.
  for(const indexed of [true,false]){
   const batch=geometries.filter(g=>!!g.index===indexed);if(!batch.length)continue;
   const mesh=new T.Mesh(mergeGeometries(batch),material[id]);mesh.name='Arrivée / '+id;group.add(mesh);
   for(const geometry of batch)geometry.dispose();
  }
 }
 model.add(group);
 let state=null;
 return {group,setGate(opening){
  const open=opening>=.96;if(open===state)return;state=open;
  signal.color.setHex(open?0x9bd6af:0xc88140);
  signal.emissive.setHex(open?0x4ab67d:0xe3752c);
 }};
}
