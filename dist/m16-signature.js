import {SIGNATURE_CASING} from './m16-fixed-plaques.js';
// M16 signature architecture: distinct silhouettes, illuminated circulation and PINK refuge identity.
const themes={
 access:['REFUGE PINK','SAS / ACCUEIL','pink'],archives:['ARCHIVES FAMILIALES','PINK / SOUVENIRS','warm'],medical:['QUARTIERS MÉDICAUX','SOINS / TRANSFERT','blue'],memory:['CE QUI RESTE DE NOUS','REFUGE / MÉMOIRES','pink'],maintenance:['GALERIE TECHNIQUE','FLUIDES / ÉNERGIE','warm'],security:['SAS DE SÉCURITÉ','CONTRÔLE / ORDRE','red'],arena:['ZONE DE CAPTURE','ORDRE / ASSAUT','red'],tunnel:['TUNNELS DE SECOURS','REPLI / AEGIS','blue'],evac:['EXTRACTION AEGIS','EMBARQUEMENT / SECOURS','warm']
};
export function planSignature(L,base){
 const frames=[],solids=[],points=[];
 const paths=[...L.GUIDES,...L.EXPLORATION.map(e=>e.points.map(([x,z,y])=>({x,z,y})))];
 for(const p of paths)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5));for(let j=0;j<=n;j++)points.push({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n});}
 const clear=(p)=>![...base,...solids].some(c=>c.y<p.y+p.height&&p.y<c.y+c.height&&Math.abs(c.x-p.x)<c.hx+p.hx+.25&&Math.abs(c.z-p.z)<c.hz+p.hz+.25)&&!points.some(q=>Math.abs(p.x-q.x)<p.hx+1.6&&Math.abs(p.z-q.z)<p.hz+1.6);
 const fbox=(f,u,v,t,w,h,d)=>({id:f.id+'-solid-'+solids.length,kind:'m16-signature',x:f.x+(f.alongX?t:u),z:f.z+(f.alongX?u:t),y:f.y+v-h/2,hx:(f.alongX?d:w)/2,hz:(f.alongX?w:d)/2,height:h,navPad:.08});
 function add(f,roof=true){
  const half=f.span/2,parts=[...[-1,1].map(q=>fbox(f,q*half,2.4,0,.40,4.8,.64)),fbox(f,0,4.66,0,f.span+.4,.38,.80)];
  if(!parts.slice(0,2).every(clear))return false;
  if(roof){const p=fbox(f,0,5.04,0,f.span+.8,.22,f.depth);parts.push(p);}
  frames.push(f);solids.push(...parts);return true;
 }
 // Broad iconic entries. Search the real circulation geometry for paired post positions.
 for(const f of L.FLOORS){
  const [title,sub,color]=themes[f.id];
  const horizontal=['archives','maintenance','arena'].includes(f.id);
  for(const off of [6,-6,9,-9,12,-12,3,-3,0]){
   const g={id:'m16-portal-'+f.id,sector:f.id,x:f.x+(horizontal?off:0),z:f.z+(horizontal?0:off),y:f.height,alongX:horizontal,span:9,depth:3.4,title,sub,color,main:true};
   if(add(g))break;
  }
 }
 for(const f of L.BRIDGES){
  const alongX=f.w>f.d,len=alongX?f.w:f.d;
  for(let i=0;i<Math.max(1,Math.floor(len/9));i++){
   const off=-len/2+4+i*9;
   const g={id:'m16-gallery-'+f.id+'-'+i,sector:f.id,x:f.x+(alongX?off:0),z:f.z+(alongX?0:off),y:f.height,alongX,span:8.7,depth:7.8,title:f.label.toUpperCase(),sub:'PINK / LIAISON',color:f.id.includes('med')?'blue':'pink',main:false};
   add(g);
  }
 }
 return {frames,solids};
}
export function renderSignature(plan,{box,beam,tube,sign,banner,light,wayfinding=true}){
 for(const f of plan.frames){
  const {x,y,z,span,alongX,depth,color}=f,half=span/2;
  const F=(u,v,t)=>[x+(alongX?t:u),y+v,z+(alongX?u:t)];
  const B=(u,v,t,w,h,d,m)=>box(...F(u,v,t),alongX?d:w,h,alongX?w:d,m);
  for(const q of [-1,1]){
   B(q*half,2.4,0,.40,4.8,.64,'steel');B(q*half,.15,0,.40,.30,.64,'dark');
   B(q*half,3.8,0,.34,.19,.67,'dark');B(q*half,1.8,0,.34,.13,.67,'dark');
   beam(F(q*half,4.15,0),F(q*(half-.7),4.65,0),.14,'steel','box');
  }
  B(0,4.66,0,span+.4,.38,.80,'steel');B(0,5.04,0,span+.8,.22,depth,'dark');
  // Standing seams, suspended utility lines and real tubular lamps on both sides.
  for(const q of [-1,1]){
   beam(F(q*(half-.25),4.84,-depth/2),F(q*(half-.25),4.84,depth/2),.12,'copper','cyl');
   tube(F(-half+.5,4.42,q*.32),F(half-.5,4.42,q*.32),color==='red'?'pink':color);
   if(f.main){
    // Two-sided hanging fabric, above head height with a recognizable PINK emblem.
    B(q*(half-1.08),4.49,-.43,1.53,.08,.105,'steel');
    for(const u of [-.54,.54])B(q*(half-1.08)+u,4.52,-.30,.11,.14,.41,'steel');
    banner?.(F(q*(half-1.08),3.7,-.43),1.45,1.58,alongX,f.sector==='evac'?'AEGIS':f.sector==='arena'||f.sector==='security'?'ORDRE':'PINK');
   }
  }
  if(f.main&&wayfinding){
   const c=SIGNATURE_CASING;
   B(0,c.y,0,c.w,c.h,c.d,'dark');
   for(const t of [1,-1])sign(f.title,...F(0,c.y,t*c.face),c.plateW,c.plateH,'#ffd9e8',{yaw:alongX?t*Math.PI/2:t>0?0:Math.PI,sub:f.sub,mounted:true});
  }
 }
}
