// Planque uniquement. Les sources proviennent des surfaces émissives réellement
// présentes dans le décor Blender; aucun nouveau PointLight ni passe WebGL.
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const distance2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;
// La famille de sources fortes garde le reflet optique V2. Les autres
// luminaires en hauteur reçoivent uniquement un halo local de diffusion.
export const REFUGE_FLARE_POINTS=Object.freeze({
 cour:[
  {id:'projecteur-escalier-est',at:[9.66,-2.77,27.87],aim:[6.8,-3.6,30],intensity:1.0,kind:'projector'},
  {id:'projecteur-escalier-ouest',at:[-8.46,-2.77,26.23],aim:[-4,-3.6,30],intensity:1.0,kind:'projector'}
 ],
 rue:[
  {id:'projecteur-passerelle-est',at:[25.95,1.83,13.88],intensity:.95,kind:'projector'},
  {id:'projecteur-passerelle-centre',at:[-9.97,1.83,16.4],intensity:.95,kind:'projector'}
 ],
 refectoire:[
  {id:'suspension-table-centrale',at:[18.30,-2.52,20.90],intensity:.78,kind:'pendant'}
 ]
});
export const REFUGE_LIGHT_FLOORS=Object.freeze({
 centre:0,ouest:0,est:0,command:0,clinique:0,biblio:0,dortoir:-4.6,refectoire:-4.6,
 repos:-4.6,rue:0,coursives:4.6,terrasse:0,cour:-4.6,grotte:14,couloir:-9.2,armes:-9.2,quai:-9.2,services:-4.6
});
export const MAX_ZONE_SOURCES=128;
export function isRefugeLightColor(r,g,b){
 return r>=230&&g>=160&&b>=85&&r>=g*.92&&g>=b*.90 ||
   Math.min(r,g,b)>=190&&Math.max(r,g,b)>=230;
}
export function elevatedLightKind(lamp,id){
 const floor=id==='campaign'?-Infinity:REFUGE_LIGHT_FLOORS[id],d=lamp.dims,s=lamp.span;
 if(floor===undefined||lamp.y<floor+1.55)return null;
 // Bulbs, pendant globes, lanterns and projectors (including amber).
 if(d[2]<=.60&&d[2]/Math.max(.001,d[1])<=3.2&&d[0]>=.018)return 'bulb';
 // Real horizontal ceiling diffusers, not vertical screens/door trims.
 if(s[1]<=.04&&Math.min(s[0],s[2])>=.045&&d[2]>=.24&&d[2]<=3.2&&lamp.y>=floor+2.10)return 'ceiling';
 // Flat, compact wall lights near eye level; avoid colored indicators.
 if(d[2]>=.16&&d[2]<=.48&&d[1]>=.09&&d[2]/d[1]<=3.2&&lamp.y>=floor+1.75)return 'bulb';
 return null;
}
// Saturated emitter colours count too; this is only used on an emissive
// Blender surface / an explicitly registered fixture, never diffuse albedo.
export const isLitRGB=rgb=>rgb?.length===3&&rgb.every(v=>Number.isFinite(v)&&v>=0&&v<=255)&&Math.max(...rgb)>=80;
export function fixtureOpticalGain(rgb){
 const v=rgb.map(c=>(c/255)**2.2);
 return clamp(Math.sqrt(.2126*v[0]+.7152*v[1]+.0722*v[2])*.72+Math.max(...v)*.28);
}
const MAX_VERTICES=45000, MAX_INDICES=150000;

// Capture à la construction du décor, avant que Three ne libère les couleurs CPU.
// Les triangles d'un même luminaire sont soudés par leurs coordonnées compactes.
export function collectRefugeLamps(zone,lecteur,id){
 const anchors=REFUGE_FLARE_POINTS[id]||[];if(id!=='campaign'&&REFUGE_LIGHT_FLOORS[id]===undefined)return [];
 const groups=new Map(),tmp={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}};
 zone.group.traverse(mesh=>{
  const g=mesh.geometry,p=g?.attributes?.position,t=g?.attributes?.teinte,idx=g?.index?.array;
  if(!mesh.isMesh||!mesh.name.includes(' / lueur ')||!p?.array||!t?.array||!idx||p.count>MAX_VERTICES)return;
  let group=groups.get(p);
  if(!group){group={p,t,g,meshes:[],count:0};groups.set(p,group);}
  if(group.count+idx.length<=MAX_INDICES){group.meshes.push(mesh);group.count+=idx.length;}
 });
 const sources=[];
 for(const {p,t,g,meshes} of groups.values()){
  const read=lecteur(g),pos=p.array,col=t.array,entry=new Map(),par=[],points=[];
  const root=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i];}return i;};
  const vertex=i=>{
   const n=i*t.itemSize,r=col[n],gr=col[n+1],b=col[n+2];
   // Écarter les diodes de signalisation, les pixels de couleur et voyants.
   if(Math.max(r,gr,b)<180)return -1;
   const o=i*p.itemSize,k=pos[o]+','+pos[o+1]+','+pos[o+2];let j=entry.get(k);
   if(j===undefined){j=points.length;entry.set(k,j);par.push(j);const q=read(i,tmp);points.push([q.x,q.y,q.z,r,gr,b]);}
   return j;
  };
  for(const mesh of meshes){const ix=mesh.geometry.index.array;for(let i=0;i+2<ix.length;i+=3){
   const a=vertex(ix[i]),b=vertex(ix[i+1]),c=vertex(ix[i+2]);if(a<0||b<0||c<0)continue;
   par[root(b)]=root(a);par[root(c)]=root(a);
  }}
  const parts=new Map();
  for(let i=0;i<points.length;i++){
   const p=points[i],id=root(i);let a=parts.get(id);
   if(!a){a={min:p.slice(0,3),max:p.slice(0,3),n:0,rgb:[0,0,0]};parts.set(id,a);}
   a.n++;for(let j=0;j<3;j++){a.min[j]=Math.min(a.min[j],p[j]);a.max[j]=Math.max(a.max[j],p[j]);a.rgb[j]+=p[j+3];}
  }
  for(const a of parts.values()){
   const span=a.max.map((v,i)=>v-a.min[i]),d=[...span].sort((a,b)=>a-b);
   // Une source compacte ou une rampe lumineuse réelle, ni panneau géant ni micro-LED.
   if(a.n<4||d[2]<.065||d[2]>3.2||d[1]<.025||d[1]*d[2]>1.5)continue;
   const [x,y,z]=a.min.map((v,i)=>(v+a.max[i])/2),power=clamp(Math.sqrt(d[1]*d[2])/.55,.25,1);
   const candidate={x,y,z,power,rgb:a.rgb.map(c=>Math.round(c/a.n)),dims:d,span,radius:d[2]*.5,meshes:meshes.filter(m=>{const b=m.geometry.boundingBox;return !b||x>=b.min.x-.05&&x<=b.max.x+.05&&y>=b.min.y-.05&&y<=b.max.y+.05&&z>=b.min.z-.05&&z<=b.max.z+.05;})};
   // Éviter les doublons créés par les facettes de réflecteur ou plusieurs diffuseurs voisins.
   const old=sources.find(s=>distance2(s,candidate)<.09**2);
   if(!old)sources.push(candidate);else if(old.power<power)Object.assign(old,candidate);
  }
 }
 const marked=new Set(),strong=anchors.flatMap(anchor=>{
  const [x,y,z]=anchor.at,p={x,y,z};
  const match=sources.filter(s=>distance2(s,p)<.20**2).sort((a,b)=>distance2(a,p)-distance2(b,p))[0];
  if(!match)return [];marked.add(match);return [{...match,...anchor,power:anchor.intensity}];
 });
 const ordinary=sources.filter(l=>!marked.has(l)).flatMap(l=>{
  const kind=elevatedLightKind(l,id);if(!kind)return [];

  const power=kind==='ceiling'?.42:l.radius>=.095?.76:.59;
  return [{...l,kind,power}];
 });
 return [...strong,...ordinary].slice(0,id==='campaign'?384:MAX_ZONE_SOURCES);
}
// Runtime collection of genuine, neutral/amber Blender emitter surfaces.
// No reference to a refuge floor; the campaign filters player-relative distance.
export function collectCampaignLamps(zone,lecteur){
 return collectRefugeLamps(zone,lecteur,'campaign').map(l=>{
   const projector=l.kind==='bulb'&&isRefugeLightColor(...l.rgb)&&l.rgb[2]>=220&&l.radius>=.10&&l.radius<=.25&&l.span[1]>=.12;
   return projector?{...l,id:'projector',kind:'projector',power:.92}:{...l,power:l.kind==='ceiling'?.64:Math.max(.66,l.power)};
 });
}

// Interception des murs et portes par exactement le même test volumique que le jeu.
// Arrêt juste AVANT la surface lumineuse, pour ne pas heurter son propre support.
export function refugeLampBlocked(from,to,walls,trace,candidates=null){
 const d=Math.sqrt(distance2(from,to));if(d<.32)return true;
 const gap=Math.min(.16,d*.18),f=1-gap/d;
 const end={x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f,z:from.z+(to.z-from.z)*f};
 // Optional exact broad phase from the current campaign collision grid.
 // Query the same shortened segment as the final occlusion test.
 const live=candidates?.(from,end)??walls;
 for(const wall of live){
  if(!wall||wall.disabled||wall.passable||wall.solid===false)continue;
  const hit=trace(from,end,wall);if(hit!==null&&hit!==undefined&&hit>=0&&hit<1)return true;
 }
 return false;
}
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function rankRefugeLamp(ndc,d,power){
 if(ndc.z< -1||ndc.z>1||Math.abs(ndc.x)>.97||Math.abs(ndc.y)>.97||d<.5||d>22)return 0;
 const edge=1-smooth(.60,.97,Math.max(Math.abs(ndc.x),Math.abs(ndc.y)));
 return power*edge*(1-smooth(5,22,d))*smooth(.5,1.25,d);
}
export function emitterFacing(lamp,eye){
 if(!lamp.aim)return 1;
 const [ax,ay,az]=lamp.aim,dx=ax-lamp.x,dy=ay-lamp.y,dz=az-lamp.z;
 const ex=eye.x-lamp.x,ey=eye.y-lamp.y,ez=eye.z-lamp.z;
 const dot=(dx*ex+dy*ey+dz*ez)/(Math.hypot(dx,dy,dz)*Math.hypot(ex,ey,ez)||1);
 return smooth(.05,.70,dot); // only in the lit hemisphere of each courtyard projector
}
export function paintRefugeFlare(ctx,x,y,s,rgb,w,h,strength,kind='projector'){
 const a=clamp(strength),v=Math.min(w,h),p=kind==='projector';
 const c=rgb.join(','),white=rgb.map(i=>Math.round(i*.28+255*.72)).join(',');
 const soft=(px,py,rx,ry,alpha,color=c)=>{
  if(alpha<.005)return;
  ctx.save();ctx.translate(px,py);ctx.scale(rx,ry);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba('+color+','+alpha+')');
  g.addColorStop(.24,'rgba('+color+','+alpha*.72+')');
  g.addColorStop(.62,'rgba('+color+','+alpha*.16+')');
  g.addColorStop(1,'rgba('+color+',0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 };
 ctx.globalCompositeOperation='screen';
 // Local glare: intense near the emitting glass, a broad feathered shoulder.
 soft(x,y,v*.112*s,v*.112*s,.44*a);
 soft(x,y,v*.049*s,v*.049*s,.65*a,white);
 soft(x,y,v*.015*s,v*.015*s,.72*a,white);
 // Narrow lens streak for intense projectors only, not a game-style starburst.
 if(p)soft(x,y,v*.22*s,v*.008*s,.37*a,white);
 else soft(x,y,v*.085*s,v*.012*s,.14*a);
 // Optical reflections along the line through the image centre, no fixed HUD marks.
 const dx=w*.5-x,dy=h*.5-y,off=Math.hypot(dx,dy)/v;
 const ghost=a*smooth(.08,.27,off)*(1-smooth(.53,.85,off))*(p?1:.5);
 soft(x+dx*1.35,y+dy*1.35,v*.024*s,v*.024*s,.19*ghost,'166,196,224');
 soft(x+dx*1.86,y+dy*1.86,v*.051*s,v*.051*s,.095*ghost,'201,222,238');
 ctx.globalCompositeOperation='source-over';
}

// A small reusable texture per warm/neutral tone. Drawing a local halo
// involves one cached sprite, rather than a new gradient for every bulb.
export function makeHaloTexture(document,rgb){
 const tile=document.createElement('canvas');tile.width=tile.height=96;
 const ctx=tile.getContext('2d',{alpha:true}),color=rgb.join(',');
 const g=ctx.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'rgba('+color+',.92)');
 g.addColorStop(.20,'rgba('+color+',.76)');
 g.addColorStop(.48,'rgba('+color+',.32)');
 g.addColorStop(.80,'rgba('+color+',.055)');
 g.addColorStop(1,'rgba('+color+',0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 return tile;
}
export function rankRefugeHalo(ndc,d,power){
 if(ndc.z < -1||ndc.z>1||Math.abs(ndc.x)>1.05||Math.abs(ndc.y)>1.05||d<.35||d>30)return 0;
 return power*(1-smooth(8,30,d))*(1-smooth(.94,1.05,Math.max(Math.abs(ndc.x),Math.abs(ndc.y))))*smooth(.35,.8,d);
}
export function haloDimensions(lamp,d,v,fov=54){
 const pxPerMetre=v/(2*Math.tan(fov*Math.PI/360)*Math.max(d,.5));
 const r=clamp(pxPerMetre*lamp.radius*1.9+v*.023,v*.019,v*.070);
 return {r,pxPerMetre};
}
export function createRefugeLensFlares(T,{mobile=false,trace,document=globalThis.document,world:surface=null,campaign=false}={}){
 const layer=document.createElement('canvas');
 layer.id='refuge-lens-flare';layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:auto;mix-blend-mode:screen;display:none';
 const world=surface||document.getElementById('world');world.after(layer);
 const ctx=layer.getContext('2d',{alpha:true}),vector=new T.Vector3(),eye=new T.Vector3(),forward=new T.Vector3(),end1=new T.Vector3(),end2=new T.Vector3();
 let visible=false,disposed=false;
 const allowed=new Map(),haloTiles=new Map();
 const scale=mobile?.55:.72,maxHalos=campaign?(mobile?18:32):(mobile?28:48),checks=mobile?5:8,cadence=mobile?300:220;
 function hide(){if(visible){layer.style.display='none';visible=false;}allowed.clear();}
 function tileFor(lamp){
  const rgb=lamp.rgb.map(n=>Math.min(255,Math.round(n/16)*16)),key=rgb.join(',');
  if(!haloTiles.has(key)){if(haloTiles.size>=24)haloTiles.delete(haloTiles.keys().next().value);haloTiles.set(key,makeHaloTexture(document,rgb));}
  return haloTiles.get(key);
 }
 function update({camera,zones,walls=[],doors=[],wallCandidates=null,enabled=true,floor=null,occluded=null,now=performance.now()}){
  if(disposed||!ctx||!enabled||!camera||!zones){hide();return;}
  camera.getWorldPosition(eye);camera.getWorldDirection(forward);
  const choices=[],strong=[];
  for(const zone of zones.values()){
   if(!zone.group.visible||!zone.refugeLamps)continue;
   for(const lamp of zone.refugeLamps){
    const d2=distance2(eye,lamp);if(d2>900||lamp.active?.(eye)===false)continue;
    if(campaign&&floor!=null&&lamp.y<floor+.70&&Math.abs(lamp.y-eye.y)<2.1&&!lamp.authored)continue;
    const dot=(lamp.x-eye.x)*forward.x+(lamp.y-eye.y)*forward.y+(lamp.z-eye.z)*forward.z;
    if(dot<=0)continue;
    vector.set(lamp.x,lamp.y,lamp.z).project(camera);
    const d=Math.sqrt(d2),halo=rankRefugeHalo(vector,d,lamp.power);
    if(halo<=.018)continue;
    if(lamp.meshes?.length&&!lamp.meshes.some(mesh=>{for(let m=mesh;m;m=m.parent){if(m.visible===false||m.material?.visible===false)return false;if(m===zone.group)break;}return true;}))continue;
    const gain=fixtureOpticalGain(lamp.rgb)*emitterFacing(lamp,eye);
    const flare=rankRefugeLamp(vector,d,lamp.power)*gain*(lamp.id?1:.56);
    const choice={lamp,x:vector.x,y:vector.y,halo:halo*gain,flare,d,priority:gain*halo+flare*2};
    choices.push(choice);if(flare>.12)strong.push(choice);
   }
  }
  choices.sort((a,b)=>b.priority-a.priority);strong.sort((a,b)=>b.flare-a.flare);
  const candidates=choices.slice(0,maxHalos);if(!candidates.length){hide();return;}
  const wanted=new Set(candidates.map(c=>c.lamp));for(const l of allowed.keys())if(!wanted.has(l))allowed.delete(l);
  // A bounded queue of occlusion checks; no full-scene raycast, and no
  // new halo is displayed before its first visibility check.
  const due=candidates.filter(c=>{const state=allowed.get(c.lamp);return !state||now-state.at>=cadence||distance2(eye,state.eye)>.35**2;});
  due.sort((a,b)=> (allowed.get(a.lamp)?.at??-Infinity)-(allowed.get(b.lamp)?.at??-Infinity)||b.priority-a.priority);
  // The strongest flare is always verified first when due.
  const main=strong[0],urgent=main&&due.indexOf(main);
  if(urgent>0){due.splice(urgent,1);due.unshift(main);}
  for(const c of due.slice(0,checks)){
   allowed.set(c.lamp,{at:now,eye:{x:eye.x,y:eye.y,z:eye.z},ok:!(occluded&&occluded(eye,c.lamp))&&!refugeLampBlocked(eye,c.lamp,walls,trace,wallCandidates)&&!refugeLampBlocked(eye,c.lamp,doors,trace)});
  }
  const onscreen=candidates.filter(c=>{const x=allowed.get(c.lamp);return x?.ok&&now-x.at<900&&distance2(eye,x.eye)<.65**2;});
  if(!onscreen.length){if(visible){layer.style.display='none';visible=false;}return;}
  const w=Math.max(1,Math.round(world.clientWidth*scale)),h=Math.max(1,Math.round(world.clientHeight*scale)),v=Math.min(w,h);
  if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
  ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='screen';
  const optical=onscreen.filter(c=>c.flare>.12).sort((a,b)=>b.flare-a.flare)[0];
  for(const c of onscreen){
   if(c===optical)continue;
   const lamp=c.lamp,x=(c.x+1)*w/2,y=(1-c.y)*h/2;
   const {r}=haloDimensions(lamp,c.d,v,camera.fov||54);
   let rx=r,ry=r,angle=0;
   // Follow the silhouette of a ceiling strip rather than a round blotch.
   if(lamp.kind==='ceiling'&&lamp.span&&(!campaign||Math.max(lamp.span[0],lamp.span[2])>Math.min(lamp.span[0],lamp.span[2])*1.65)){
    const axis=lamp.span[0]>=lamp.span[2]?'x':'z',half=lamp.span[axis==='x'?0:2]/2;
    end1.set(lamp.x,lamp.y,lamp.z);end2.copy(end1);end1[axis]-=half;end2[axis]+=half;end1.project(camera);end2.project(camera);
    const dx=(end2.x-end1.x)*w/2,dy=(end1.y-end2.y)*h/2;
    rx=clamp(Math.hypot(dx,dy)/2+v*.018,v*.022,v*.22);ry=campaign?clamp(r*.62,v*.014,v*.038):clamp(r*.38,v*.009,v*.023);angle=Math.atan2(dy,dx);
   }
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=c.halo*(lamp.kind==='ceiling'?(campaign?.86:.65):.91);ctx.drawImage(tileFor(lamp),-rx,-ry,rx*2,ry*2);
   // Subtle sensor streak even on secondary emitters. Reuse the same cached tile.
   if(c.flare>.075){ctx.rotate(-angle);ctx.globalAlpha=Math.min(.18,c.flare*.30);
    ctx.drawImage(tileFor(lamp),-r*1.35,-r*.10,r*2.7,r*.20);}
   ctx.restore();
  }
  ctx.globalAlpha=1;
  if(optical)paintRefugeFlare(ctx,(optical.x+1)*w/2,(1-optical.y)*h/2,.85+optical.flare*.52,optical.lamp.rgb,w,h,optical.flare,optical.lamp.kind);
  ctx.globalCompositeOperation='source-over';
  if(!visible){layer.style.display='block';visible=true;}
 }
 function dispose(){hide();haloTiles.clear();disposed=true;layer.remove();}
 return {update,hide,dispose};
}
