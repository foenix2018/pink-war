import {loadLabCore} from './m20-lab-core.js?v=blender-coeur-1';
import {loadDawnPortalFrame,DAWN_FLANKS_URL} from './m20-dawn-portal-frame.js?v=blender-aube-jambages-1';
// M20 — La dernière veille : le complexe CONVERGENCE, rendu du grand laboratoire.
// Halle fermée de 356 × 250 m (portiques chanfreinés en treillis, verrières, plafonniers), murs en panneaux
// de béton préfabriqués, fosse technique de 40 m sous les plateaux avec les façades éclairées des niveaux
// inférieurs, garde-corps réels sur chaque bord, cœur de CONVERGENCE de la fosse au plafond et colonnes de
// calcul (cuves empilées, réseaux neuronaux lumineux) reliées par des faisceaux de câbles.
// Aucune lumière dynamique : verrières, fenêtres, néons et flux sont émissifs. Aucune ombre portée.
import {HALL,frameUnderside,frameX,pitClearance,RAIL,inHall} from './m20-lab-plan.js';
import {trailSamples,ROAD_WIDTH,SERVICE_WIDTH} from './m20-floor-spec.js';

const TRUSS=7,LEVEL=5,FACADE_TILE=12;
export const LAB_REGIONS=[-70,50];
let seed=2027;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

// Colonnes de calcul : mailles de fosse les plus dégagées, espacées, hors du rayon du cœur.
export function planM20Lab(L){
 const edges=L.labPlan(),clear=pitClearance(edges);
 const core={x:-17,z:-1,r:9,plinth:12.5};
 const found=[];
 for(let z=HALL.z0+3;z<HALL.z1-2;z+=2)for(let x=HALL.x0+3;x<HALL.x1-2;x+=2){
  const d=clear.clear(x,z);if(d>=8&&Math.hypot(x-core.x,z-core.z)>=core.plinth+16)found.push({x,z,d});
 }
 // Les plus dégagées d'abord, en privilégiant les fosses proches du cœur (vues depuis le parcours principal).
 const score=p=>Math.min(p.d,30)-Math.hypot(p.x-core.x,p.z-core.z)*.08;
 found.sort((a,b)=>score(b)-score(a)||a.x-b.x||a.z-b.z);
 const columns=[];
 for(const p of found){if(columns.length>=16)break;if(columns.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>=27))columns.push({x:p.x,z:p.z,clear:p.d});}
 columns.forEach((c,i)=>{c.id=`colonne-${i}`;c.r=2.4;c.top=18+(i%3)*3;c.tone=i%4===3?'blue':'pink';});
 // Faisceaux : chaque colonne est reliée au cœur, ou à sa voisine la plus proche du cœur.
 const cables=[];
 for(const c of columns){
  const toward=columns.filter(q=>q!==c&&Math.hypot(q.x-core.x,q.z-core.z)<Math.hypot(c.x-core.x,c.z-core.z)-8)
   .sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0];
  const far=toward&&Math.hypot(toward.x-c.x,toward.z-c.z)<Math.hypot(core.x-c.x,core.z-c.z)*.8;
  cables.push({from:c.id,to:far?toward.id:'coeur',a:[c.x,c.top+1.2,c.z],b:far?[toward.x,toward.top+1.2,toward.z]:[core.x,40,core.z]});
 }
 const skylights=[-40,19,78];
 return {edges,core,columns,cables,skylights,frames:Array.from({length:HALL.bays+1},(_,k)=>frameX(k))};
}

function surfaceTexture(T,N,M,paint,{normal=1}={}){
 if(typeof document==='undefined')return null;
 const H=new Float32Array(N*M),C=new Uint8ClampedArray(N*M*4),E=new Uint8ClampedArray(N*M*4);let lit=false;
 for(let y=0;y<M;y++)for(let x=0;x<N;x++){
  const r=paint(x/N,1-(y+.5)/M,x,y),k=(y*N+x)*4;
  C[k]=r[0];C[k+1]=r[1];C[k+2]=r[2];C[k+3]=255;H[y*N+x]=r[3]||0;
  if(r[4]){E[k]=r[4][0];E[k+1]=r[4][1];E[k+2]=r[4][2];lit=true;}E[k+3]=255;
 }
 const canvas=(data)=>{const c=document.createElement('canvas');c.width=N;c.height=M;c.getContext('2d').putImageData(new ImageData(data,N,M),0,0);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
 const nd=new Uint8ClampedArray(N*M*4),h=(x,y)=>H[((y+M)%M)*N+(x+N)%N];
 for(let y=0;y<M;y++)for(let x=0;x<N;x++){
  const dx=(h(x+1,y)-h(x-1,y))*normal,dy=(h(x,y+1)-h(x,y-1))*normal,l=Math.hypot(dx,dy,1),k=(y*N+x)*4;
  nd[k]=128-dx/l*127;nd[k+1]=128+dy/l*127;nd[k+2]=128+127/l;nd[k+3]=255;
 }
 const map=canvas(C);map.colorSpace=T.SRGBColorSpace;
 const out={map,normalMap:canvas(nd)};
 if(lit){out.emissiveMap=canvas(E);out.emissiveMap.colorSpace=T.SRGBColorSpace;}
 return out;
}
const hash=(x,y,k=0)=>{let n=Math.imul(x+37*k,374761393)+Math.imul(y+71*k,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
function vnoise(u,v,f,k){const x=u*f,y=v*f,a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b,tx=dx*dx*(3-2*dx),ty=dy*dy*(3-2*dy),g=(i,j)=>hash(((i%f)+f)%f,((j%f)+f)%f,k);
 return (g(a,b)*(1-tx)+g(a+1,b)*tx)*(1-ty)+(g(a,b+1)*(1-tx)+g(a+1,b+1)*tx)*ty;}

function labTextures(T,compact){
 const S=compact?256:512,mix=(a,b,t)=>a+(b-a)*t;
 // Murs : panneaux préfabriqués 6 × 3 m (tuile 12 × 6 m), joints creux, trous de banches, nuances par panneau.
 const wall=surfaceTexture(T,S,S/2,(u,v)=>{
  const pu=u*2,pv=v*2,iu=Math.floor(pu),iv=Math.floor(pv),fu=pu-iu,fv=pv-iv,panel=hash(iu,iv,3);
  const joint=Math.min(fu,1-fu)<.006||Math.min(fv,1-fv)<.012;
  const tie=[.17,.5,.83].some(a=>[.25,.75].some(b=>Math.hypot((fu-a)*6,(fv-b)*3)<.05));
  const n=vnoise(u,v,8,1)*.6+vnoise(u,v,32,2)*.3+vnoise(u,v,96,4)*.1,streak=Math.max(0,vnoise(u,v*.2,24,5)-.62)*1.8;
  let c=118+panel*22+(n-.5)*44-streak*30;if(joint)c*=.42;if(tie)c*=.55;
  return [c*.97,c*.98,c,(joint?-.6:0)+(tie?-.4:0)+(n-.5)*.25];
 },{normal:2.2});
 // Façades des niveaux inférieurs : 12 m × 5 m, nez de dalle, bandeau vitré à meneaux, allège.
 const lit=[];
 const facade=surfaceTexture(T,S,S/2,(u,v,px,py)=>{
  const slab=v<.14,glass=v>=.14&&v<.62,mull=Math.min((u*8)%1,1-(u*8)%1)<.03,trans=Math.abs(v-.5)<.008;
  if(slab){const nose=v>.12;const c=nose?150:70+vnoise(u,v,32,7)*20;return [c,c,c*1.03,nose?.3:0];}
  if(glass){
   if(mull||trans)return [42,46,52,.4];
   const bay=Math.floor(u*8),pane=hash(bay,v>.5?1:0,9),on=pane>.62;
   const grad=(v-.14)/.48,tint=pane>.975?[255,92,170]:pane>.82?[255,214,166]:[196,226,255];
   const inner=on?tint.map(c=>c*(.55+.45*grad)):[28+grad*10,34+grad*12,44+grad*16];
   return [...inner,-.2,on?tint.map(c=>c*(.35+.65*grad)):null];
  }
  const fu=(u*2)%1,joint=Math.min(fu,1-fu)<.005||v>.995;const n=vnoise(u,v,16,8);const c=(joint?60:112)+(n-.5)*30;return [c,c*.99,c*.97,joint?-.5:0];
 },{normal:1.6});
 // Dalles des plateaux : béton lissé sombre, sciages tous les 4 m, traces d'usure.
 const deck=surfaceTexture(T,S,S,(u,v)=>{
  const f=x=>Math.min((x*2)%1,1-(x*2)%1),cut=f(u)<.0045||f(v)<.0045;
  const n=vnoise(u,v,6,11)*.55+vnoise(u,v,40,12)*.3+vnoise(u,v,128,13)*.15,scuff=Math.max(0,vnoise(u*3,v,9,14)-.7)*2;
  const c=78+(n-.5)*30+scuff*16-(cut?34:0);return [c,c*1.01,c*1.04,cut?-.7:(n-.5)*.12];
 },{normal:1.4});
 // Fond de fosse : résine époxy gris-vert, joints de dilatation 8 m, bandes de cheminement.
 const pit=surfaceTexture(T,S,S,(u,v)=>{
  const j=Math.min(u,1-u)<.004||Math.min(v,1-v)<.004,n=vnoise(u,v,5,21)*.6+vnoise(u,v,64,22)*.4;
  const wet=vnoise(u,v,3,23)>.66;const c=62+(n-.5)*22-(j?22:0);return [c*.92,c,c*.97,j?-.6:0];
 },{normal:1.2});
 // Bac acier de toiture : nervures trapézoïdales de 25 cm.
 const roof=surfaceTexture(T,compact?128:256,compact?128:256,(u)=>{
  const w=(u*16)%1,rib=w<.22?1:w<.3?(.3-w)/.08:0;const c=46+rib*20;return [c,c*1.02,c*1.08,rib*.8];
 },{normal:2});
 return {wall,facade,deck,pit,roof,mix};
}

export function attachM20Lab(T,{root,L,mats,compact=false,plan=planM20Lab(L),loadCoreAsset}){
 seed=2027;
 const group=new T.Group();group.name='M20 / complexe CONVERGENCE';root.add(group);
 const owned=[],geos=[],textures=[];
 const tex=labTextures(T,compact);
 for(const set of Object.values(tex))if(set&&typeof set==='object')for(const t of Object.values(set))if(t?.isTexture)textures.push(t);
 const material=(o)=>{const m=new T.MeshStandardMaterial(o);owned.push(m);return m;};
 const withSet=(set,o)=>set?{...o,map:set.map,normalMap:set.normalMap,...(set.emissiveMap?{emissiveMap:set.emissiveMap,emissive:new T.Color(0xffffff)}:{})}:o;
 const M={
  wall:material(withSet(tex.wall,{color:0xc9c7c2,roughness:.86,metalness:.02})),
  clad:material(withSet(tex.roof,{color:0x939ca6,roughness:.62,metalness:.28})),
  facade:material(withSet(tex.facade,{color:0xd4d2ce,roughness:.6,metalness:.08,emissiveIntensity:1.15})),
  deck:material(withSet(tex.deck,{color:0xa9adb4,roughness:.36,metalness:.06})),
  pit:material(withSet(tex.pit,{color:0x9aa79f,roughness:.3,metalness:.08})),
  roof:material(withSet(tex.roof,{color:0x8f97a3,roughness:.6,metalness:.5,side:T.DoubleSide})),
  sky:material({color:0xcfd9e2,emissive:0xb9cadb,emissiveIntensity:.4,roughness:.2,metalness:0,side:T.DoubleSide}),
  // Bandeau vitré haut, vu de l'intérieur : verre de nuit à peine bleuté (la lumière vient des plafonniers).
  glazing:material({color:0x2c3a48,emissive:0x5c7896,emissiveIntensity:.3,roughness:.08,metalness:.3}),
  // Le même bandeau vu de la vallée : verre dépoli éclairé par les plafonniers de la halle.
  glow:material({color:0x8e9fb0,emissive:0x9fb6cc,emissiveIntensity:.26,roughness:.3,metalness:0}),
  glass:material({color:0xa8c4d4,roughness:.06,metalness:.15,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide}),
  liquid:material({color:0x3a1830,emissive:0x52143a,emissiveIntensity:.45,roughness:.1,transparent:true,opacity:.32,depthWrite:false}),
  yellow:material({color:0xd8b23c,roughness:.6,metalness:.05}),
  lamp:material({color:0xfff3df,emissive:0xfff0d8,emissiveIntensity:2.2,roughness:.3}),
  steelDark:material({color:0x3b424b,roughness:.48,metalness:.72}),
  shell:material({color:0x23272e,roughness:.38,metalness:.8}),
  neuralPink:material({color:0xff4fa4,emissive:0xff2f8f,emissiveIntensity:1.9,roughness:.3,toneMapped:false}),
  neuralBlue:material({color:0x6fd4ff,emissive:0x3fbfff,emissiveIntensity:1.7,roughness:.3,toneMapped:false}),
  flowPink:material({color:0xff3c98,emissive:0xff2a8a,emissiveIntensity:1.6,roughness:.3,toneMapped:false}),
  flowBlue:material({color:0x5ccfff,emissive:0x40c4ff,emissiveIntensity:1.4,roughness:.3,toneMapped:false}),
  edgePink:material({color:0xff4aa0,emissive:0xff2f8f,emissiveIntensity:1.25,roughness:.4,toneMapped:false}),
 };
 const MAT=k=>M[k]||mats[k];
 // ---- géométrie fusionnée (grandes surfaces, coordonnées UV en mètres) ----
 const buckets=new Map();
 const uvRule={wall:[12,6,0],clad:[4,4,0],facade:[FACADE_TILE,LEVEL,HALL.pit],deck:[8,8,0],pit:[8,8,0],roof:[4,4,0],sky:[1,1,0],glazing:[1,1,0],glow:[1,1,0],yellow:[1,1,0],edgePink:[1,1,0],glass:[1,1,0]};
 function quad(key,a,b,c,d){
  if(!buckets.has(key))buckets.set(key,{pos:[],nor:[],uv:[]});
  const q=buckets.get(key),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);
  const [tu,tv,off]=uvRule[key]||[4,4,0],ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);
  const uv=p=>ay>=ax&&ay>=az?[p[0]/tu,p[2]/tv]:ax>=az?[p[2]/tu,(p[1]-off)/tv]:[p[0]/tu,(p[1]-off)/tv];
  for(const p of [a,b,c,a,c,d]){q.pos.push(...p);q.nor.push(...n);q.uv.push(...uv(p));}
 }
 // Boîte orientée sur les axes en faces fusionnées (murs, poteaux, linteaux).
 function slab(key,x0,y0,z0,x1,y1,z1,faces='nsewud'){
  if(faces.includes('n'))quad(key,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]);
  if(faces.includes('s'))quad(key,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]);
  if(faces.includes('e'))quad(key,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]);
  if(faces.includes('w'))quad(key,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]);
  if(faces.includes('u'))quad(key,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]);
  if(faces.includes('d'))quad(key,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]);
 }
 // ---- pièces instanciées, regroupées par zone est-ouest ----
 const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,compact?8:12),tube:new T.CylinderGeometry(1,1,1,5,1,true),
  band:new T.CylinderGeometry(1,1,1,compact?16:24,1,true),drum:new T.CylinderGeometry(1,1,1,compact?20:32),glass:new T.CylinderGeometry(1,1,1,compact?14:20,1,true)};
 geos.push(...Object.values(G));
 const bag=new Map(),tmp=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
 const region=x=>LAB_REGIONS.findIndex(v=>x<v)<0?LAB_REGIONS.length:LAB_REGIONS.findIndex(v=>x<v);
 let stockPortal=false,stockFlanks=false,stockCore=false;
 function keep(g,m){const k=g+'|'+m+'|'+region(tmp.position.x)+(stockPortal?'|stockPortal':stockFlanks?'|stockFlanks':stockCore?'|stockCore':'');if(!bag.has(k))bag.set(k,[]);tmp.updateMatrix();bag.get(k).push(tmp.matrix.clone());}
 const I=(g,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0)=>{tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(sx,sy,sz);keep(g,m);};
 const B=(x,y,z,w,h,d,m,ry=0)=>I('box',m,x,y,z,w,h,d,ry);
 function R(a,b,w,m,g='box',d=w){dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=dir.length();if(len<1e-3)return;
  tmp.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);tmp.quaternion.setFromUnitVectors(up,dir.normalize());tmp.scale.set(w,len,d);keep(g,m);}
 const {x0,x1,z0,z1,pit,footing,eave,ceiling,wall}=HALL,P=HALL.portal,PANEL=compact?9:6;
 const stats={frames:0,members:0,lamps:0,skylights:0,rails:0,posts:0,facades:0,columns:0,cables:0};

 // ---------- 1. Fond de fosse, bandes de sécurité et caniveaux au pied des façades ----------
 quad('pit',[x0,pit,z1],[x1,pit,z1],[x1,pit,z0],[x0,pit,z0]);
 // ---------- 2. Dalles des plateaux (les mailles hautes de la grille physique) ----------
 const E=plan.edges,step=E.step;
 for(let j=0;j<E.H;j++){let i=0;while(i<E.W){if(!E.top[j*E.W+i]){i++;continue;}let k=i;while(k<E.W&&E.top[j*E.W+k])k++;
  const xa=E.min+(E.i0+i)*step,xb=E.min+(E.i0+k)*step,za=E.min+(E.j0+j)*step,zb=za+step;
  quad('deck',[xa,12,zb],[xb,12,zb],[xb,12,za],[xa,12,za]);i=k;}}
 // ---------- 2b. Voies de circulation : lisières jaunes peintes de part et d'autre des voies, hors des salles ----------
 const flat=(key,a,b,c,d)=>{const u=[b[0]-a[0],b[2]-a[2]],v=[d[0]-a[0],d[2]-a[2]];if(u[1]*v[0]-u[0]*v[1]>=0)quad(key,a,b,c,d);else quad(key,a,d,c,b);};
 const inRoom=(x,z)=>(L.ROOMS||[]).some(r=>Math.abs(x-r.x)<=r.w/2+.6&&Math.abs(z-r.z)<=r.d/2+.6);
 const lanes=[...(L.EXPLORATION||[]).map(r=>[r.points,SERVICE_WIDTH]),...(L.STREET?[[L.STREET,ROAD_WIDTH]]:[])];
 stats.laneMarks=0;
 for(const [points,width] of lanes){
  const s=trailSamples(points,()=>12,compact?1.5:.75);
  for(const q of [-1,1])for(let i=1;i<s.length;i++){
   const a=s[i-1],b=s[i];if(!inHall(a.x,a.z)||!inHall(b.x,b.z)||inRoom(a.x,a.z)||inRoom(b.x,b.z))continue;
   const P=(p,o)=>[p.x+q*o*p.nx,12.045,p.z+q*o*p.nz],o1=width/2+.08,o2=width/2+.22;
   flat('yellow',P(a,o1),P(b,o1),P(b,o2),P(a,o2));stats.laneMarks++;
  }
 }
 // ---------- 3. Bords : façades des niveaux inférieurs, couronnement, néon, garde-corps ----------
 for(const r of E.runs){
  if(r.kind!=='edge')continue;stats.facades++;
  const along=(t,y,off=0)=>r.axis==='x'?[t,y,r.at+r.side*off]:[r.at+r.side*off,y,t];
  // Face vers la fosse : le sens du quad suit le côté de la fosse.
  const A=r.side>0?r.b:r.a,Bn=r.side>0?r.a:r.b,flip=r.axis==='z';
  const [p0,p1]=flip?[A,Bn]:[Bn,A];
  quad('facade',along(p0,pit),along(p1,pit),along(p1,11.2),along(p0,11.2));
  // couronnement béton (dépasse de 25 cm) et néon rose continu sous le nez de dalle
  quad('wall',along(p0,11.2,.25),along(p1,11.2,.25),along(p1,12.02,.25),along(p0,12.02,.25));
  quad('wall',along(p0,11.2),along(p1,11.2),along(p1,11.2,.25),along(p0,11.2,.25));
  quad('edgePink',along(p0,10.86,.03),along(p1,10.86,.03),along(p1,10.98,.03),along(p0,10.98,.03));
  // bande jaune et noire de sécurité au pied, côté fosse
  quad('yellow',along(p0,pit+.012,.75),along(p1,pit+.012,.75),along(p1,pit+.012,.6),along(p0,pit+.012,.6));
  // garde-corps : poteaux, lisse haute, sous-lisse, plinthe, filet lumineux au ras du sol
  const len=r.b-r.a,n=Math.max(1,Math.round(len/(compact?3:2.1))),inset=-RAIL.inset;
  for(let i=0;i<=n;i++){const t=r.a+len*i/n,[x,,z]=along(t,0,inset);B(x,12+RAIL.height/2,z,.06,RAIL.height,.06,'steelDark');stats.posts++;}
  const mid=(r.a+r.b)/2,[cx,,cz]=along(mid,0,inset),sx=r.axis==='x'?len:.07,sz=r.axis==='x'?.07:len;
  B(cx,12+RAIL.height,cz,sx,.06,sz,'steelDark');B(cx,12+RAIL.height*.52,cz,r.axis==='x'?len:.04,.04,r.axis==='x'?.04:len,'steelDark');
  B(cx,12.08,cz,r.axis==='x'?len:.02,.16,r.axis==='x'?.02:len,'steelDark');
  const [lx,,lz]=along(mid,0,inset-.03);B(lx,12.025,lz,r.axis==='x'?len:.02,.03,r.axis==='x'?.02:len,'edgePink');stats.rails++;
  // réseaux suspendus sous les dalles : chemins de câbles et conduites calorifugées
  if(len>=12&&!compact||len>=24){
   for(const [off,y,rad,m] of [[.9,9.4,.32,'white'],[1.7,9.4,.24,'steel'],[.9,8.5,.18,'copper']]){
    const a=along(r.a+1,y,off),b=along(r.b-1,y,off);R(a,b,rad,m,'cyl');
   }
   const [tx,,tz]=along((r.a+r.b)/2,0,1.3);B(tx,10.25,tz,r.axis==='x'?len-2:.9,.08,r.axis==='x'?.9:len-2,'steelDark');
   for(let t=r.a+3;t<r.b-1;t+=6){const [bx,,bz]=along(t,0,1.05);B(bx,9.9,bz,r.axis==='x'?.12:2.1,.12,r.axis==='x'?2.1:.12,'steelDark');}
  }
 }
 // ---------- 4. Murs de la halle (faces intérieures et extérieures), poteaux, bandeau vitré ----------
 const top=eave+TRUSS+.9;
 // Long pans nord et sud ; le sud est percé du portail de l'aube.
 for(const [z,side] of [[z1,1],[z0,-1]]){
  const zi=z,zo=z+side*wall;
  const spans=side<0?[[x0-wall,P.x0],[P.x1,x1+wall]]:[[x0-wall,x1+wall]];
  for(const [a,b] of spans){
   if(side>0){quad('wall',[b,footing,zi],[a,footing,zi],[a,top,zi],[b,top,zi]);quad('clad',[a,footing,zo],[b,footing,zo],[b,top,zo],[a,top,zo]);}
   else {quad('wall',[a,footing,zi],[b,footing,zi],[b,top,zi],[a,top,zi]);quad('clad',[b,footing,zo],[a,footing,zo],[a,top,zo],[b,top,zo]);}
  }
  if(side<0){
   // linteau du portail et seuil sous la dalle de liaison
   quad('wall',[P.x0,P.top,zi],[P.x1,P.top,zi],[P.x1,top,zi],[P.x0,top,zi]);
   quad('clad',[P.x1,P.top,zo],[P.x0,P.top,zo],[P.x0,top,zo],[P.x1,top,zo]);
   quad('wall',[P.x0,footing,zi],[P.x1,footing,zi],[P.x1,12,zi],[P.x0,12,zi]);
   quad('clad',[P.x1,footing,zo],[P.x0,footing,zo],[P.x0,12,zo],[P.x1,12,zo]);
   quad('wall',[P.x0,12,zi],[P.x0,12,zo],[P.x0,P.top,zo],[P.x0,P.top,zi]);quad('wall',[P.x1,12,zo],[P.x1,12,zi],[P.x1,P.top,zi],[P.x1,P.top,zo]);
   quad('wall',[P.x0,P.top,zo],[P.x1,P.top,zo],[P.x1,P.top,zi],[P.x0,P.top,zi]);
  }
  if(side>0)quad('wall',[x0-wall,top,zo],[x1+wall,top,zo],[x1+wall,top,zi],[x0-wall,top,zi]);else quad('wall',[x0-wall,top,zi],[x1+wall,top,zi],[x1+wall,top,zo],[x0-wall,top,zo]);
 }
 // Pignons est et ouest : rectangle jusqu'à la naissance, puis la section chanfreinée des portiques.
 const roofTop=z=>frameUnderside(z)+TRUSS+.4;
 for(const [x,side] of [[x0,-1],[x1,1]]){
  const xi=x,xo=x+side*wall;
  const face=(xx,flip)=>{
   const pts=[[z0,footing],[z1,footing],[z1,roofTop(z1)],[z1-HALL.chamfer,roofTop(z1-HALL.chamfer)],[z0+HALL.chamfer,roofTop(z0+HALL.chamfer)],[z0,roofTop(z0)]];
   const P3=pts.map(([z,y])=>[xx,y,z]),key=xx===xi?'wall':'clad';
   const ord=(a,b,c,d)=>flip?quad(key,a,d,c,b):quad(key,a,b,c,d);
   ord(P3[0],P3[1],P3[2],P3[5]);
   ord(P3[5],P3[2],P3[3],P3[4]);
  };
  face(xi,side<0);face(xo,side>0);
 }
 // Poteaux (pilastres) au droit des portiques, néon vertical un poteau sur deux, bandeau vitré haut.
 for(const [k,x] of plan.frames.entries()){
  for(const [z,side] of [[z1,1],[z0,-1]]){
   if(side<0&&x>P.x0-3&&x<P.x1+3)continue;
   const zf=z-side*.8;
   slab('wall',x-1.5,footing,Math.min(zf-.8,zf+.8)+(side>0?0:0),x+1.5,top,Math.max(zf-.8,zf+.8),side>0?'sewu':'newu');
   if(k%2===0)B(x,(12+top-8)/2,z-side*1.62,.34,top-8-12,.06,'edgePink');
  }
 }
 for(let z=z0+12;z<z1-6;z+=12)for(const [x,side] of [[x0,-1],[x1,1]]){
  const xf=x-side*.7;slab('wall',Math.min(xf-.7,xf+.7),footing,z-1.2,Math.max(xf-.7,xf+.7),top,z+1.2,side>0?'wnsu':'ensu');
 }
 // Bandeau vitré (lumière du jour diffusée) en haut des longs pans, menuiseries tous les 3 m.
 for(const [z,side] of [[z1,1],[z0,-1]]){
  const zi=z-side*.05;
  for(let k=0;k<plan.frames.length-1;k++){
   const a=plan.frames[k]+1.6,b=plan.frames[k+1]-1.6;if(side<0&&b>P.x0-3&&a<P.x1+3)continue;
   if(side>0)quad('glazing',[b,33,zi],[a,33,zi],[a,42,zi],[b,42,zi]);else quad('glazing',[a,33,zi],[b,33,zi],[b,42,zi],[a,42,zi]);
   for(let x=a;x<=b+.01;x+=3)B(x,37.5,zi-side*.08,.18,9,.16,'steelDark');
   B((a+b)/2,37.5,zi-side*.08,b-a,.16,.16,'steelDark');
   stats.skylights++;
  }
 }
 // Côté extérieur : nervures de béton au droit des portiques et des pignons, bandeau vitré éclairé de l'intérieur,
 // feux d'obstacle fixes en rive de toiture (la halle domine la vallée de nuit).
 for(const [k,x] of plan.frames.entries())for(const [z,side] of [[z1,1],[z0,-1]]){
  if(side<0&&x>P.x0-4&&x<P.x1+4)continue;
  const zo=z+side*wall;slab('clad',x-1.2,footing,Math.min(zo,zo+side*1.1),x+1.2,top-.6,Math.max(zo,zo+side*1.1),side>0?'nweu':'sweu');
  if(k%2===0)B(x,top+.25,z+side*wall/2,.5,.5,.5,'red');
 }
 for(let z=z0+12;z<z1-6;z+=12)for(const [x,side] of [[x0,-1],[x1,1]]){const xo=x+side*wall;slab('clad',Math.min(xo,xo+side*1),footing,z-1,Math.max(xo,xo+side*1),frameUnderside(z)+2,z+1,side>0?'ensu':'wnsu');}
 for(const [z,side] of [[z1,1],[z0,-1]]){
  const zo=z+side*(wall+.05);
  for(let k=0;k<plan.frames.length-1;k++){
   const a=plan.frames[k]+1.6,b=plan.frames[k+1]-1.6;if(side<0&&b>P.x0-4&&a<P.x1+4)continue;
   if(side>0)quad('glow',[a,33,zo],[b,33,zo],[b,42,zo],[a,42,zo]);else quad('glow',[b,33,zo],[a,33,zo],[a,42,zo],[b,42,zo]);
   for(let x=a+3;x<b-.1;x+=3)B(x,37.5,zo+side*.08,.2,9,.16,'steelDark');
  }
 }
 for(const [x,z] of [[x0-wall,z0-wall],[x1+wall,z0-wall],[x0-wall,z1+wall],[x1+wall,z1+wall]])B(x,top+.3,z,.6,.6,.6,'red');
 // ---------- 5. Portiques en treillis chanfreinés, pannes, contreventement, toiture et verrières ----------
 const chord=compact?.8:.9,web=compact?.42:.5;
 const section=[];{
  const zs=[];for(let z=z0;z<=z1+1e-6;z+=PANEL)zs.push(Math.min(z,z1));if(zs[zs.length-1]<z1)zs.push(z1);
  for(const z of zs)section.push({z,lo:frameUnderside(z),hi:frameUnderside(z)+TRUSS});
 }
 for(const [k,x] of plan.frames.entries()){
  const inner=k>0&&k<plan.frames.length-1,xf=k===0?x0+.6:k===plan.frames.length-1?x1-.6:x;
  for(let i=1;i<section.length;i++){
   const a=section[i-1],b=section[i];
   R([xf,a.lo,a.z],[xf,b.lo,b.z],chord,'steelDark');R([xf,a.hi,a.z],[xf,b.hi,b.z],chord,'steelDark');stats.members+=2;
   if(inner){R([xf,b.lo,b.z],[xf,b.hi,b.z],web,'steelDark');R(i%2?[xf,a.lo,a.z]:[xf,a.hi,a.z],i%2?[xf,b.hi,b.z]:[xf,b.lo,b.z],web,'steelDark');stats.members+=2;}
  }
  if(inner){
   // plafonniers suspendus sous la membrure inférieure, tous les 12 m dans la partie plate
   for(const s of section)if(Math.abs(s.lo-ceiling)<.01&&Math.round((s.z-z0)/PANEL)%2===0){
    R([xf,s.lo,s.z],[xf,s.lo-5,s.z],.05,'steelDark','cyl');B(xf,s.lo-5.15,s.z,1.6,.28,.62,'steelDark');B(xf,s.lo-5.31,s.z,1.45,.04,.48,'lamp');stats.lamps++;
   }
  }
  stats.frames++;
 }
 // pannes (le long de x) à chaque nœud de membrure haute, toiture en bac acier et verrières
 for(let k=1;k<plan.frames.length;k++){
  const xa=plan.frames[k-1],xb=plan.frames[k];
  for(const s of section)R([xa,s.hi+.6,s.z],[xb,s.hi+.6,s.z],.45,'steelDark');
  for(const s of section)if(Math.round((s.z-z0)/PANEL)%4===2)R([xa,s.lo,s.z],[xb,s.lo,s.z],.35,'steelDark');
  for(let i=1;i<section.length;i++){
   const a=section[i-1],b=section[i],mid=(a.z+b.z)/2;
   const sky=plan.skylights.some(z=>Math.abs(mid-z)<4.5)&&Math.abs(a.hi-b.hi)<.01;
   const y0=a.hi+.85,y1=b.hi+.85;
   if(sky){
    quad('sky',[xa,y0+.6,a.z],[xb,y0+.6,a.z],[xb,y1+.6,b.z],[xa,y1+.6,b.z]);
    for(let x=xa+2.4;x<xb-.1;x+=2.4)R([x,y0+.55,a.z],[x,y1+.55,b.z],.12,'steelDark');stats.skylights++;
   }else{quad('roof',[xa,y0,a.z],[xb,y0,a.z],[xb,y1,b.z],[xa,y1,b.z]);}
  }
  // croix de Saint-André dans les travées de rive
  if(k===1||k===plan.frames.length-1)for(const s of [section[6],section[section.length-7]])if(s){R([xa,s.hi,s.z-3],[xb,s.hi,s.z+3],.3,'steelDark');R([xa,s.hi,s.z+3],[xb,s.hi,s.z-3],.3,'steelDark');}
 }
 // ---------- 6. Portail de l'aube : cadre chanfreiné, vantaux escamotés, filets lumineux ----------
 {
  const zi=z0,cx=(P.x0+P.x1)/2,half=(P.x1-P.x0)/2;
  const frame=[[-half,12],[-half,P.top-4],[-half+4,P.top],[half-4,P.top],[half,P.top-4],[half,12]];
  for(let i=1;i<frame.length;i++){const a=frame[i-1],b=frame[i];stockPortal=true;
   try{R([cx+a[0],a[1],zi+.6],[cx+b[0],b[1],zi+.6],1.2,'steelDark','box',1.4);}finally{stockPortal=false;}
   R([cx+a[0]*.97,a[1]+(i===1||i===5?0:-.5),zi+1.32],[cx+b[0]*.97,b[1]+(i===1||i===5?0:-.5),zi+1.32],.16,'edgePink');}
  for(const s of [-1,1]){stockFlanks=true;try{B(cx+s*(half+2.2),12+(P.top-12)/2,zi-.9,4.4,P.top-12,1.1,'shell');}finally{stockFlanks=false;}B(cx+s*(half+.25),12+(P.top-12)/2,zi-.2,.3,P.top-12,.3,'warm');}
  B(cx,P.top+1.4,zi+.1,P.x1-P.x0+6,1.6,.6,'steelDark');
 }
 // ---------- 7. Cœur de CONVERGENCE : de la fosse au plafond ----------
 stockCore=true;const C=plan.core,ringMats=['flowPink','flowBlue'];
 I('drum','concrete',C.x,pit+1.5,C.z,C.plinth,3,C.plinth);
 I('drum','shell',C.x,(pit+3+ceiling)/2,C.z,C.r,ceiling-pit-3,C.r);
 const fins=compact?16:24;
 for(let i=0;i<fins;i++){const a=i/fins*Math.PI*2,cx=C.x+Math.cos(a)*(C.r+.55),cz=C.z+Math.sin(a)*(C.r+.55);
  for(let y=pit+3;y<ceiling-1;y+=10)I('box','steelDark',cx,y+4.6,cz,1.2,9.2,.34,-a);}
 const strips=compact?6:8;
 for(let i=0;i<strips;i++){const a=(i+.5)/strips*Math.PI*2+Math.PI/fins;I('box',i%2?'flowBlue':'flowPink',C.x+Math.cos(a)*(C.r+.06),(pit+3+ceiling)/2,C.z+Math.sin(a)*(C.r+.06),.12,ceiling-pit-5,.38,-a);}
 let ringIndex=0;for(let y=pit+8;y<ceiling-2;y+=8)I('band',ringMats[ringIndex++%2],C.x,y,C.z,C.r+1.3,.4,C.r+1.3);
 // couronne de raccordement sous le plafond et passerelle annulaire au niveau des plateaux
 I('drum','steelDark',C.x,ceiling-1.6,C.z,C.r+3,1.8,C.r+3);
 I('band','steelDark',C.x,12-.15,C.z,C.r+3.2,.3,C.r+3.2);I('band','steelDark',C.x,13.1,C.z,C.r+3.2,.06,C.r+3.2);
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2;B(C.x+Math.cos(a)*(C.r+3.15),12.55,C.z+Math.sin(a)*(C.r+3.15),.06,1.1,.06,'steelDark');R([C.x+Math.cos(a)*(C.r+.2),11.7,C.z+Math.sin(a)*(C.r+.2)],[C.x+Math.cos(a)*(C.r+3.1),11.7,C.z+Math.sin(a)*(C.r+3.1)],.22,'steelDark');}
 // chemins de câbles rayonnant vers les portiques voisins
 for(const zz of [C.z-30,C.z+30])R([C.x,ceiling-1,C.z],[C.x,ceiling-1.2,zz],.5,'steelDark','box',1.2);
 // ---------- 8. Colonnes de calcul : cuves empilées, réseaux neuronaux, coiffes et faisceaux ----------
 stockCore=false;const module=6.2;
 for(const col of plan.columns){
  stats.columns++;
  const neural=col.tone==='blue'?'neuralBlue':'neuralPink',r=col.r;
  I('drum','concrete',col.x,pit+.7,col.z,r+1.4,1.4,r+1.4);
  let y=pit+1.4,m=0;
  while(y+module<=col.top+.01){
   I('band','steelDark',col.x,y+.3,col.z,r+.22,.6,r+.22);
   I('glass','glass',col.x,y+.6+(module-.6)/2,col.z,r,module-.6,r);
   I('glass','liquid',col.x,y+.6+(module-.6)/2,col.z,r*.9,module-.7,r*.9);
   // tronc et ramifications (graine fixe par colonne et par module)
   const cy=y+.6,hh=module-.6,trunkTop=[col.x,cy+hh*.92,col.z];
   R([col.x,cy+.1,col.z],trunkTop,.12,neural,'tube');
   const branches=compact?3:5;
   for(let b=0;b<branches;b++){
    const a=(b/branches+hash(m,b,col.clear|0)*.3)*Math.PI*2,h0=cy+hh*(.18+.62*hash(b,m,5)),reach=r*(.55+.3*hash(b,m,6));
    const mid=[col.x+Math.cos(a)*reach*.5,h0+hh*.12,col.z+Math.sin(a)*reach*.5],tip=[col.x+Math.cos(a+.4)*reach,h0+hh*.26,col.z+Math.sin(a+.4)*reach];
    R([col.x,h0,col.z],mid,.06,neural,'tube');R(mid,tip,.035,neural,'tube');
    if(!compact)R(mid,[mid[0]+Math.cos(a-.6)*reach*.35,mid[1]-hh*.08,mid[2]+Math.sin(a-.6)*reach*.35],.03,neural,'tube');
   }
   // montants verticaux du berceau de cuve
   for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4;B(col.x+Math.cos(a)*(r+.12),cy+hh/2,col.z+Math.sin(a)*(r+.12),.14,hh,.14,'steelDark');}
   y+=module;m++;
  }
  // coiffe : couronne, machinerie et faisceau vertical vers la charpente
  I('drum','shell',col.x,y+.6,col.z,r+.4,1.2,r+.4);I('drum','steelDark',col.x,y+1.6,col.z,r*.55,.8,r*.55);
  I('band',col.tone==='blue'?'flowBlue':'flowPink',col.x,y+1.25,col.z,r+.42,.12,r+.42);
  R([col.x,y+2,col.z],[col.x,frameUnderside(col.z)-.5,col.z],.55,'steelDark','cyl');
  if(!compact)for(const a of [0,2.1,4.2])R([col.x+Math.cos(a)*.6,y+2,col.z+Math.sin(a)*.6],[col.x+Math.cos(a)*.6,frameUnderside(col.z)-.5,col.z+Math.sin(a)*.6],.14,'shell','tube');
 }
 // faisceaux de câbles en chaînette (colonnes → cœur ou colonne voisine), gainés et balisés
 for(const c of plan.cables){
  const a=c.a,b=c.b,len=Math.hypot(b[0]-a[0],b[2]-a[2]),sag=Math.min(9,len*.08),n=Math.max(5,Math.round(len/(compact?9:6)));
  let prev=a;for(let i=1;i<=n;i++){const t=i/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];
   R(prev,p,.42,'shell','tube');if(i%3===0)R([p[0],p[1]-.05,p[2]],[p[0],p[1]+.05,p[2]],.52,c.to==='coeur'?'flowPink':'flowBlue','tube');prev=p;}
  stats.cables++;
 }
 // ---------- assemblage ----------
 const parts=[];
 for(const [key,q] of buckets){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(q.nor,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));g.computeBoundingSphere();geos.push(g);
  const o=new T.Mesh(g,MAT(key));o.name='M20 / laboratoire / '+key;o.receiveShadow=true;o.castShadow=false;o.userData.noWorldShadow=true;
  o.matrixAutoUpdate=false;o.updateMatrix();group.add(o);parts.push(o);
 }
 let instances=0;const portalFallback=[],flanksFallback=[],coreFallback=[];
 // Les petits lots ne sont pas découpés par zone : un seul appel de dessin chacun.
 const totals=new Map();for(const [key,list] of bag){const k=key.split('|').slice(0,2).join('|');totals.set(k,(totals.get(k)||0)+list.length);}
 for(const key of [...bag.keys()]){const k=key.split('|').slice(0,2).join('|');if(totals.get(k)<700&&!key.endsWith('|all')&&!key.endsWith('|stockPortal')&&!key.endsWith('|stockFlanks')&&!key.endsWith('|stockCore')){const all=k+'|all';if(!bag.has(all))bag.set(all,[]);bag.get(all).push(...bag.get(key));bag.delete(key);}}
 for(const [key,list] of bag){
  const [g,m]=key.split('|'),o=new T.InstancedMesh(G[g],MAT(m),list.length);
  list.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();
  o.name='M20 / laboratoire / '+key;o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;
  if(m==='glass'||m==='liquid')o.renderOrder=2;
  o.matrixAutoUpdate=false;o.updateMatrix();group.add(o);parts.push(o);if(key.endsWith('|stockPortal'))portalFallback.push(o);if(key.endsWith('|stockFlanks'))flanksFallback.push(o);if(key.endsWith('|stockCore'))coreFallback.push(o);instances+=list.length;
 }
 const triangles=parts.reduce((s,o)=>{const g=o.geometry,t=(g.index?g.index.count:g.attributes.position.count)/3;return s+t*(o.isInstancedMesh?o.count:1);},0);
 const portalFrame=loadDawnPortalFrame(group,[(P.x0+P.x1)/2,12,z0],portalFallback);
 const coreKit=loadLabCore(group,C,coreFallback,{pink:M.flowPink,blue:M.flowBlue},loadCoreAsset);
 Object.defineProperty(stats,'blenderCore',{enumerable:true,get:coreKit.loaded});
 const portalFlanks=loadDawnPortalFrame(group,[(P.x0+P.x1)/2,12,z0],flanksFallback,undefined,{url:DAWN_FLANKS_URL,name:'jambages du portail de l’Aube'});
 Object.defineProperty(stats,'blenderFlanks',{enumerable:true,get:portalFlanks.loaded});
 Object.defineProperty(stats,'blenderPortal',{enumerable:true,get:portalFrame.loaded});
 Object.assign(stats,{instances,drawCalls:parts.length,lots:bag.size,merged:buckets.size,triangles:Math.round(triangles)});
 let quiet=false;
 return {plan,stats,group,coreReady:coreKit.ready,
  update(t){
   const k=quiet?.12:1;
   M.flowPink.emissiveIntensity=k*(1.1+.7*Math.max(0,Math.sin(t*1.7)));
   M.flowBlue.emissiveIntensity=k*(1.0+.6*Math.max(0,Math.sin(t*1.7+2.1)));
   M.neuralPink.emissiveIntensity=k*(1.5+.5*Math.sin(t*.9));M.neuralBlue.emissiveIntensity=k*(1.4+.45*Math.sin(t*.9+1.3));coreKit.sync();
  },
  // Quand le canal se ferme, le calcul de CONVERGENCE s'éteint : seuls les plafonniers restent.
  setQuiet(q){quiet=!!q;if(quiet){for(const m of [M.flowPink,M.flowBlue,M.neuralPink,M.neuralBlue])m.emissiveIntensity*=.12;M.liquid.emissiveIntensity=.08;}else M.liquid.emissiveIntensity=.45;coreKit.sync();},
  dispose(){coreKit.dispose();portalFrame.dispose();portalFlanks.dispose();for(const o of parts)o.removeFromParent();group.removeFromParent();for(const g of geos)g.dispose();for(const m of owned)m.dispose();for(const t of textures)t.dispose();}
 };
}
