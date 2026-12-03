// Fixed shaft architecture. The actual cabin and the scripted transfer stay independent.
const X=35,Z=-125, WIDTH=18.6, HALF_DEPTH=6.45, BASE=44, TOP=74.65;
export const LIFT_ATRIUM=Object.freeze({x:X,z:Z,width:WIDTH,halfDepth:HALF_DEPTH,base:BASE,top:TOP});
export function atriumColliders(){
 return [-1,1].flatMap(s=>{
  const z=Z+s*HALF_DEPTH;
  return [{kind:'verrière de la cage',x:X,z,y:BASE,hx:WIDTH/2,hz:.32,height:TOP-BASE,navPad:.08},
   {kind:'glissière de cabine',x:X,z:Z+s*4.22,y:44,hx:.12,hz:.10,height:28,navPad:.05},
   ...[-1,1].flatMap(q=>[44,68].map(y=>({kind:'pied moulé',x:X+q*9.15,z,y,hx:.86,hz:.29,height:1.98,navPad:.05})))];
 });
}
export function renderLiftAtrium(T,{root,mats,geo,inst,box,cyl,beam,sign,light,compact}){
 const tint=new T.MeshStandardMaterial({color:0x366c87,emissive:0x10232e,emissiveIntensity:.13,transparent:true,opacity:.23,roughness:.27,metalness:.18,side:T.DoubleSide,depthWrite:false});
 const night=new T.MeshStandardMaterial({color:0x1f3848,roughness:.45,metalness:.56});
 const brushed=new T.MeshStandardMaterial({color:0x93aeb8,roughness:.40,metalness:.53});
 mats.atriumNight=night;mats.atriumBrush=brushed;
 // Cast foot/column as a single tapered cross-section, not a stack of visible blocks.
 const sh=new T.Shape();
 [[-.83,0],[.83,0],[.71,.23],[.48,.57],[.31,1.98],[-.31,1.98],[-.48,.57],[-.71,.23]].forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();
 const foot=new T.ExtrudeGeometry(sh,{steps:1,depth:.49,bevelEnabled:true,bevelThickness:.045,bevelSize:.034,bevelSegments:1});foot.translate(0,0,-.245);geo.atriumFoot=foot;
 const glazing=new T.PlaneGeometry(1,1);
 const bands=[44.65,50.2,56.15,62.12,68.12,74.55];
 const posts=[-9.15,-3.05,3.05,9.15];
 for(const a of [-1,1]){
  const z=Z+a*HALF_DEPTH;
  for(const u of posts){
   const x=X+u;
   if(Math.abs(u)>9)for(const y of [44,68]){
    inst('atriumFoot','atriumBrush',x,y,z,1,1,1);
    for(const q of [-1,1])cyl(x+q*.5,y+.105,z,.069,.17,'steel');
   }
   beam([x,BASE+.14,z],[x,TOP,z],.35,'atriumNight');
   beam([x+.12,BASE+.31,z+a*.16],[x+.12,TOP,z+a*.16],.10,'atriumBrush');
  }
  for(const h of bands){
   beam([X-9.3,h,z],[X+9.3,h,z],.26,'atriumNight');
   beam([X-9.2,h-.10,z+a*.18],[X+9.2,h-.10,z+a*.18],.075,'atriumBrush');
  }
  for(let i=1;i<bands.length;i++)for(let j=1;j<posts.length;j++){
   const h0=bands[i-1],h1=bands[i],x0=X+posts[j-1],x1=X+posts[j];
   const p=new T.Mesh(glazing,tint);p.position.set((x0+x1)/2,(h0+h1)/2,z);p.scale.set(x1-x0-.22,h1-h0-.20,1);p.name='Verrière levage';root.add(p);
   if(j===1||j===3){
    const from=[j===1?x0:x1,h0+.17,z-a*.08],to=[j===1?x1:x0,h1-.22,z-a*.08];
    beam(from,to,.115,'atriumBrush');
   }else if(!compact){
    beam([x0+.2,h0+.28,z],[x1-.2,h0+.28,z],.04,'steel');
   }
  }
  for(const [y,m] of [[44,'blue'],[68,'pink']]){
   const h=y+4.4;
   box(X,h,z-a*.22,11.8,.22,.21,'atriumNight');
   beam([X-5.7,h-.16,z-a*.26],[X+5.7,h-.16,z-a*.26],.052,m,'cyl');
   light(X,h-.38,z-a*.78,y===44?0x65dffa:0xff589b,94,15);
  }
  for(const u of [-8.85,8.85]){
   const x=X+u;
   for(const [y,m] of [[45,'blue'],[69,'pink']])for(const q of [-1,1]){
    box(x+q*.13,y+1,z,.16,1.38,.29,'atriumNight');
    box(x+q*.128,y+1,z-a*.16,.11,1.23,.035,m);
   }
  }
 }
 // Fixed upper pulley housing and sloping top, open from both approaches below.
 for(const x of [X-8.5,X-4.2,X,X+4.2,X+8.5]){
  const a=[x,TOP,Z-HALF_DEPTH],b=[x,TOP+2.65,Z],c=[x,TOP,Z+HALF_DEPTH];
  beam(a,b,.30,'atriumBrush');beam(b,c,.30,'atriumBrush');beam(a,c,.19,'atriumNight');
 }
 beam([X-9.3,TOP+2.63,Z],[X+9.3,TOP+2.63,Z],.34,'atriumNight');
 for(const z of [Z-3.1,Z+3.1])beam([X-9.2,TOP+1.35,z],[X+9.2,TOP+1.35,z],.20,'atriumBrush');
 for(const [y,side,label,sub,ink] of [[44,-1,'ASCENSEUR CENTRAL','44 M / MONTÉE VERS CONVERGENCE','#9be5ff'],[68,1,'PALIER SUPÉRIEUR','68 M / PASSERELLE PINK','#ffc0df']]){
  const x=X+side*7.3;
  box(x,y+5.01,Z, .26,.91,6.8,'atriumNight');
  sign(label,x+side*.20,y+5.01,Z,6.58,.85,ink,{yaw:side*Math.PI/2,faction:'ordre',sub});
  for(const q of [-1,1])beam([x,y+5.05,Z+q*3.4],[x,y+5.05,Z+q*(HALF_DEPTH-.1)],.135,'atriumBrush');
 }
 return {panels:(bands.length-1)*(posts.length-1)*2,paliers:2};
}
