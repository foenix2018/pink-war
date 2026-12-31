// Le même plan détermine les dégagements, les éléments d'architecture et leurs ombres.
import {fetchPinkBinary} from './pink-binary-payload.js';
import {GLTFLoader} from './vendor/s19-gltf-loader.js';

export async function readVesper(T){
 const loader=new T.TextureLoader();
 const surface=async name=>{
  const t=await loader.loadAsync('./assets/ligne9/l9-'+name+'_512.jpg');
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
 };
 const [kit,grain,tread]=await Promise.all([
  fetchPinkBinary('./assets/vesper-i2/vesper.glb.gz?v=2',{expectedBytes:1262536})
   .then(bytes=>new GLTFLoader().parseAsync(bytes.buffer,'')),
  surface('concrete_wall_006_diff'),surface('metal_plate_nor')
 ]);
 const meshes=new Map(kit.scene.children.map(m=>[m.name,m.geometry]));
 if(!meshes.get('Dalle')?.attributes.color)throw Error('Nuancier de Vesper absent');
 return {meshes,grain,tread};
}
const titles=['QUAI   07','DÉPARTS','RETOURS','REGISTRES','EXPÉDITION'];
export const heights=[2.6,2.65,3.36,4.2,3.3];
export function vesperLayout(grid,n){
 const parts=[],lights=[],boards=[],parcels=[];
 const put=(name,x,y,z,turn=0,h=1)=>parts.push({name,x,y,z,turn,h});
 const plaque=(title,x,y,z)=>{
  put('Enseigne',x,y,z);stays(x,z,y+.2);
  boards.push({title,x,y,z:z+.122});
 };
 const stays=(x,z,start)=>{
  if(start<ceiling)put('Descente',x,(start+ceiling)/2,z,0,ceiling-start);
 };
 const lamp=(x,z,warm,y)=>{
  stays(x,z,y+.04);
  put(warm?'Cloche':'Reglette',x,y,z);
  lights.push([x,y-.27,z,warm?0xffa75b:0x91deff,y-.14,warm?23:33,warm?2:3.2]);
 };
 const last=grid.length-1,ceiling=n===2?3.66:6.84;
 for(let row=1;row<=last;row+=3)for(let col=1;col<15;col+=3){
  if(n===0&&col===7){put('Lanterneau',3*col,0,3*row)}else put("Nef",3*col,ceiling-6.84,3*row);
  if(n!==2)put('Ferme',3*col,0,3*row-2);
 }
 const edge=(x,z,turn,variant)=>{
  put(variant?'Verriere':'Cloison',x,0,z,turn,ceiling/6.84);
 };
 for(let i=1;i<=13;i++){
  const x=i*3;
  const cabin=n===3&&Math.abs(i-7)<2;
  if(!cabin&&!(n===0&&i===7))edge(x,1.35,0,i%5<2);
  if(!(n===0&&i===7))edge(x,last*3-1.35,Math.PI,i%5<2);
 }
 for(let j=1;j<last;j++){
  edge(1.35,j*3,Math.PI/2,j%5<2);
  edge(40.65,j*3,-Math.PI/2,j%5<2);
  for(let i=1;i<=13;i++){
   const k=grid[j][i],x=i*3,z=j*3,r=(5*j+7*i)%11;
   put(n===0&&i===7?'Rail':'Dalle',x,0,z);
   if(k==='#'){
    if(n===0)put(r%4===0?'Express':'Fret',x,0,z);
    if(n===1){put('Trieuse',x,0,z);parcels.push([x,z]);}
    if(n===2)put((i+j)%3===0||i===13&&j===6?'Moteur':'Relais',x,0,z,grid[j+1][i]==='#'?Math.PI:0);
    if(n===3)put('Archives',x,0,z);
    if(n===4)put((i+j)%3?'Consigne':'Express',x,0,z);
    continue;
   }
   if(k==='T'){put('Retour',x,0,z,grid[j+1][i]==='#'?Math.PI/2:0);continue;}
   if(n===2)put('Fluide',x,3.17,z);
   if(n===0&&[6,8].includes(i)||n===1&&i===8||n===4&&i===5)put('Bande',x,0,z);
   if(k==='S'||i%3===1&&j%3===1||'AB'.includes(k)){
    lamp(x,z,n===3||n===2&&r<7||r%3===0,n===2?2.82:4.22);
   }
   if(k==='S')plaque(titles[n],x,n===2?2.44:3.48,z-(n===2?3.6:5.7));
   if(k==='X'&&n!==3){
    put('Portique',x,0,z-1.71);
    for(const s of [-1,1])put('Porte',x+.63*s,0,z-1.67);
    plaque(n===4?'PISTE  /  13':'SAS  •  0'+(n+2),x,n===2?3.06:3.8,z-1.43);
   }
  }
 }
 if(n===1){
  for(const z of [6,18,24,33])for(let x=6;x<39;x+=3)put('Pont',x,.26,z);
 }
 if(!n){
  for(const z of [-3,45]){
   put('Portique',21,.8,z);put('Cloison',21,0,z-1,0,1.4);
  }
  for(const z of [12,21]){
   for(const x of [18,24])put('Pilier',x,0,z);
   lamp(21,z,false,4.9);
  }
  plaque('VESPER   /   07',21,4.51,25);
 }
 if(n===3){
  for(let i=6;i<=8;i++){
   put('Dalle',3*i,0,0);
   put(i===7?'Cloison':'Verriere',3*i,0,-1.34);
  }
  for(const s of [-1,1])edge(21+s*4.65,0,-s*Math.PI/2,0);
  put('Garde',21,0,1.26);put('Bureau',21,0,1.08);
  plaque('VEILLE   /   07',21,2.77,-.95);
  lights.push([20.31,1.39,1.03,0xffac60,1.39,3.8,.52]);
 }
 return {parts,lights,boards,parcels};
}

// Carte d'éclairement au sol. Projection des ombres des travées et pieds de pupitres
// une fois par secteur, indépendante de la résolution d'affichage.
function irradiance(T,grid,lamps){
 const N=768,scale=N/45;
 const make=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c.getContext('2d')};
 const map=make(),layer=make(),blocks=[];
 grid.forEach((row,j)=>[...row].forEach((k,i)=>{
  if(k==='#'||k==='T'||'ABLPX'.includes(k))blocks.push([i*3,j*3,k==='#'?1.5:k==='T'?1.4:.4]);
 }));
 map.fillStyle='#192738';map.fillRect(0,0,N,N);
 for(const [x,,z,col] of lamps){
  const u=(x+1.5)*scale,v=(z+1.5)*scale,r=scale*7.8;
  layer.globalCompositeOperation='source-over';layer.clearRect(0,0,N,N);
  const c=col===0xffa75b?'255,155,72':'121,211,255';
  const g=layer.createRadialGradient(u,v,0,u,v,r);
  for(const [t,a] of [[0,1],[.18,.87],[.46,.38],[.77,.09],[1,0]])g.addColorStop(t,'rgba('+c+','+a+')');
  layer.fillStyle=g;layer.fillRect(u-r,v-r,r*2,r*2);
  layer.globalCompositeOperation='destination-out';layer.fillStyle='#000c';
  for(const [a,b,h] of blocks){
   const d=Math.hypot(a-x,b-z);
   if(d<.6||d>9)continue;
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[(a+i*h-x)*scale,(b+j*h-z)*scale]);
   const spread=h===.4?1.32:5;
   for(let j=0;j<4;j++){
    const p=corners[j],q=corners[(j+1)%4];
    layer.beginPath();
    for(const [e,m] of [[p,1],[q,1],[q,spread],[p,spread]])layer.lineTo(u+e[0]*m,v+e[1]*m);
    layer.closePath();layer.fill();
   }
  }
  map.globalCompositeOperation='lighter';map.drawImage(layer.canvas,0,0);
 }
 map.globalCompositeOperation='source-over';
 for(const [x,z,r] of blocks){
  for(const w of [.48,.26,.12,.04]){
   const s=(r+w)*scale;map.fillStyle='#03081145';map.fillRect((x+1.5)*scale-s,(z+1.5)*scale-s,2*s,2*s);
  }
 }
 const soft=make();soft.filter='blur(1.7px)';soft.drawImage(map.canvas,0,0);
 const tex=new T.CanvasTexture(soft.canvas);tex.flipY=false;return tex;
}

function finish(T,art,field,fog,n){
 return new T.ShaderMaterial({vertexColors:true,
 uniforms:{field:{value:field},grain:{value:art.grain},tread:{value:art.tread},
  sky:{value:fog},power:{value:1},wet:{value:[1,.46,.74,.34,.86][n]}},
 vertexShader:`
 varying vec3 pos,N,col;
 varying vec2 uv0;
 void main(){
  mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
   m=m*instanceMatrix;
  #endif
  pos=(m*vec4(position,1.)).xyz;
  N=normalize(mat3(m)*normal);uv0=uv;col=color.rgb;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
 fragmentShader:`
 varying vec3 pos,N,col;
 varying vec2 uv0;
 uniform sampler2D field,grain,tread;
 uniform vec3 sky;
 uniform float power,wet;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-pos);
  float d=distance(cameraPosition,pos);
  bool led=uv0.x>15.;
  bool floorTile=pos.y<.012&&n.y>.8;
  vec2 uv=floorTile?pos.xz:uv0;
  float noise=texture2D(grain,uv*.43).r;
  float wear=texture2D(grain,uv*.123+noise*.025).r;
  vec3 bump=texture2D(tread,uv*.61).rgb-.5;
  vec2 coord=(pos.xz+n.xz*.58+1.5)/45.;
  vec3 bounce=texture2D(field,coord).rgb;
  float h=smoothstep(.03,2.6,pos.y);
  vec3 illumination=bounce*bounce*1.14+vec3(.012,.026,.043);
  illumination+=h*(.09+.18*max(0.,dot(n,normalize(vec3(.4,.6,.35)))))*vec3(.52,.81,1.);
  vec3 wall=texture2D(field,coord+n.xz*.032).rgb;
  illumination+=wall*wall*.55*(1.-abs(n.y))*smoothstep(.0,.84,pos.y);
  illumination*=mix(1.,.48,smoothstep(3.,7.,pos.y));
  illumination*=mix(.45,1.,floorTile?1.:smoothstep(0.,.5,pos.y));
  illumination*=.18+.82*power;
  illumination+=vec3(.4,.59,.78)*.24*max(0.,dot(n,v))/(1.+.2*d*d);
  float graininess=clamp(.17+noise*1.32+wear*.32,.24,1.5);
  vec3 rgb=col*illumination*graininess;
  if(floorTile){
   // Projection des luminaires dans le film d'eau, distordue par la tôle et les joints.
   vec2 r=pos.xz-v.xz*min(17.,3.8/max(.18,v.y));
   r+=bump.xy*1.4+vec2(noise-.48,wear-.43)*2.1;
   vec3 refl=texture2D(field,(r+1.5)/45.).rgb;
   float gloss=clamp((wear-.29)*3.2+noise*.32,.03,1.);
   rgb*=.5+.34*bump.x;
   rgb+=wet*gloss*power*(pow(refl,vec3(3.))*1.28+.018)*pow(1.-abs(v.y),2.4);
  }else{
   vec3 gloss=reflect(-v,normalize(n+bump*.14));
   vec3 tint=texture2D(field,coord+gloss.xz*.09).rgb;
   float fresnel=pow(max(0.,1.-abs(dot(v,n))),2.);
   rgb+=tint*tint*(fresnel*.14+.06)*power*graininess;
   rgb+=max(0.,1.-abs(dot(v,n)))*illumination*.04;
   rgb*=.86+noise*.32;
  }
  if(led)rgb=col*(.065+power*1.62);
  float haze=1.-exp(-.00195*d*d*(cameraPosition.y>8.?.04:1.));
  rgb=mix(rgb,sky*(.55+.45*power),haze*(led?.80:1.));
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`
 });
}
export function furnishVesper(T,root,art,grid,n,sky){
 const plan=vesperLayout(grid,n),sets=new Map(),tmp=new T.Object3D();
 const field=irradiance(T,grid,plan.lights),material=finish(T,art,field,sky,n);
 const mesh=name=>new T.Mesh(art.meshes.get(name),material);
 const doors=[];
 for(const a of plan.parts){
  const {name,x,y,z,turn,h}=a;
  if(name==='Porte'){
   const door=mesh(name);door.position.set(x,y,z);root.add(door);doors.push({door,x});continue;
  }
  if(!sets.has(name))sets.set(name,[]);
  tmp.position.set(x,y,z);tmp.rotation.y=turn;tmp.scale.y=h;tmp.updateMatrix();
  sets.get(name).push(tmp.matrix.clone());
 }
 for(const [name,list] of sets){
  const batch=new T.InstancedMesh(art.meshes.get(name),material,list.length);
  batch.name=name;list.forEach((m,i)=>batch.setMatrixAt(i,m));root.add(batch);
 }
 const boxes=plan.parcels.map(([x,z],i)=>{
  const o=mesh('Pli');root.add(o);o.position.set(x,1.14,z);return {x:x+(i%2?1:-1)*.92,o};
 });
 const train=n===0?new T.Group():null;
 if(train){
  root.add(train);
  for(let i=0;i<3;i++){const o=mesh('Fourgon');o.position.z=i*5.2;train.add(o)}
 }
 const glass=new T.MeshPhysicalMaterial({color:0xbce9ff,roughness:.2,metalness:.1,transparent:true,opacity:.13,depthWrite:false});
 const pane=new T.PlaneGeometry(2.2,1.6);
 if(n===3)for(const side of [-1,1]){
  const o=new T.Mesh(pane,glass);o.position.set(21+side*2.78,1.86,1.26);root.add(o);
 }
 let progress=0,last=0;
 return {mesh,train,...plan,draw(t,off,next){
  material.uniforms.power.value=off?.116:1;
  for(const {o,x} of boxes)o.position.x=x+.17*Math.sin(1.47*t+x);
  progress=Math.min(1,progress+(next==='X'?Math.max(0,t-last)*.8:0));last=t;
  for(const [i,{door,x}] of doors.entries())door.position.x=x+(i?1:-1)*progress*1.16;
 },dispose(){pane.dispose();glass.dispose();field.dispose();material.dispose()}};
}
