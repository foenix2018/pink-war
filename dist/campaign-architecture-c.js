// PINK WARS / campaign architecture C, chapters 02–10.
// Actual runtime geometry. Preserve mission collision volumes, access, roof apertures and Blender assets.
import {Assembly,matrix} from './geo.js';
export const ARCHITECTURE_C='pw-architecture-02-10-C';
export function architectureKit(T,parent,M={},low=false){
 const root=new T.Group();root.name='PW / architecture C';parent.add(root);
 const a=new Assembly(),own=[],stats={roofPanels:0,frames:0,facadeBays:0,serviceUnits:0,interiorSets:0,batches:0,triangles:0};
 const mat=(names,c,metalness=.3,roughness=.65)=>{for(const n of names)if(M[n]?.isMaterial)return M[n];const m=new T.MeshStandardMaterial({color:c,metalness,roughness});own.push(m);return m;};
 const steel=mat(['steel','metal'],0x86929c,.7),dark=mat(['dark','black','graphite'],0x282e35,.45),stone=mat(['concrete','stone','brick'],0x82817c,.1,.9),rust=mat(['rust','brick'],0x745343,.45),white=mat(['white','helixWhite','panel'],0xc3cbc9),wood=mat(['wood'],0x66523e,.05,.85),red=mat(['red','helixRed'],0x982b3e,.4),roof0=mat(['corrugated','plate','steel'],0x677682,.6),glass0=mat(['glass'],0x7fabb6,.15,.18),paper=mat(['paper'],0xc7c4a9,.02,.9);
 const roof=roof0.clone(),glass=glass0.clone();roof.side=T.DoubleSide;glass.side=T.DoubleSide;glass.transparent=true;glass.opacity=.28;glass.depthWrite=false;own.push(roof,glass);
 const lamp=new T.MeshBasicMaterial({color:0xdba8cf,toneMapped:false});own.push(lamp);
 const add=(g,m,at=null)=>{a.add(g,m,at,false);g.dispose();};
 const B=(m,p,s)=>{if(s.some(v=>v<=0))return;add(new T.BoxGeometry(...s),m,matrix(p));};
 const rod=(m,A,B,r=.055)=>{const p=new T.Vector3(...A),q=new T.Vector3(...B),v=q.clone().sub(p);if(v.length()<.001)return;const g=new T.CylinderGeometry(r,r,v.length(),low?6:12);add(g,m,new T.Matrix4().compose(p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),new T.Vector3(1,1,1)));};
 const tor=(m,p,r,t,rot=[0,0,0])=>add(new T.TorusGeometry(r,t,low?5:8,low?12:24),m,matrix(p,rot));
 const cyl=(m,p,r1,r2,h,rot=[0,0,0])=>add(new T.CylinderGeometry(r1,r2,h,low?8:16),m,matrix(p,rot));
 const panel=(m,A,B,C,D)=>{const g=new T.BufferGeometry(),v=[...A,...B,...C,...D];g.setAttribute('position',new T.Float32BufferAttribute(v,3));const u=new T.Vector3(...A).distanceTo(new T.Vector3(...B))/2,w=new T.Vector3(...A).distanceTo(new T.Vector3(...D))/2;g.setAttribute('uv',new T.Float32BufferAttribute([0,0,u,0,u,w,0,w],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(g,m);};
 function profile(x1,x2,z1,z2,y,rise,style='gable',{glazing=false,endCaps=true}={}){
  if(!(x2>x1&&z2>z1&&rise>0))throw Error('Invalid roof');
  const P=style==='vault'?[[0,0],[.08,.38],[.23,.75],[.38,.94],[.5,1],[.62,.94],[.77,.75],[.92,.38],[1,0]]:style==='shed'?[[0,0],[.84,1],[1,0]]:style==='saw'?[[0,0],[.29,1],[.33,0],[.62,1],[.66,0],[.95,1],[1,0]]:[[0,0],[.5,1],[1,0]];
  for(let i=0;i<P.length-1;i++){const [u,v]=P[i],[U,V]=P[i+1],x=x1+(x2-x1)*u,X=x1+(x2-x1)*U,Y=y+v*rise,YY=y+V*rise;
   const m=glazing&&(style==='saw'?i%2===1:i===Math.floor(P.length/2)-1)?glass:roof;
   panel(m,[x,Y,z1],[x,Y,z2],[X,YY,z2],[X,YY,z1]);stats.roofPanels++;
   if(m!==glass)panel(roof,[X,YY-.085,z1],[X,YY-.085,z2],[x,Y-.085,z2],[x,Y-.085,z1]);
   if(endCaps&&Math.max(v,V)>.001)for(const z of [z1,z2])panel(roof,[x,y,z],[X,y,z],[X,YY,z],[x,Y,z]);
   rod(steel,[x,Y+.035,z1],[x,Y+.035,z2],.065);
   for(let z=z1;z<=z2+.01;z+=low?7:4){rod(steel,[x,Y+.03,z],[X,YY+.03,z],.065);stats.frames++;}
  }
  for(const x of [x1,x2])rod(dark,[x,y-.06,z1],[x,y-.06,z2],.085);
 }
 function tower(){
  // Upper transit tower, previously one full block. Recessed glazing, load-bearing corner piers and setbacks.
  for(let j=0;j<6;j++){const y=8.3+j*3.2,w=j>=4?22:28,d=j>=4?9.8:11.8,cx=0,cz=-88.1,h=3.2;
   B(stone,[cx,y+.16,cz],[w,.32,d]);
   B(dark,[cx,y+h*.5,cz],[w-.55,h-.32,d-.55]);
   for(const q of [-1,1]){
    for(const t of [-1,1])B(steel,[q*(w/2-.17),y+h*.5,cz+t*(d/2-.17)],[.34,h,.34]);
    const z=cz+q*d/2;
    for(let x=-w/2+1.45;x<w/2-.7;x+=2.9){B(glass,[x,y+1.69,z],[2.35,2.04,.045]);B(steel,[x-1.21,y+1.69,z],[.09,2.18,.18]);B(steel,[x,y+.62,z],[2.52,.15,.23]);B(steel,[x,y+2.77,z],[2.52,.12,.23]);stats.facadeBays++;}
    B(steel,[0,y+h-.15,z],[w,.24,.32]);const x=q*w/2;for(let z=cz-d/2+1.25;z<cz+d/2-1;z+=2.5){B(glass,[x,y+1.69,z],[.05,2.03,1.97]);B(steel,[x,y+1.69,z-1.03],[.18,2.17,.09]);stats.facadeBays++;}
    B(lamp,[0,y+.38,cz+q*(d/2+.02)],[w-.6,.035,.035]);
   }
  }profile(-11,11,-93,-83.2,27.5,2.4,'shed');
 }
 function wallServices(obstacles,chapter){
  // Details only on actual solid wall spans; never on a door or a glass collision hull.
  for(const o of obstacles){const label=String(o.kind||'');
   const valid=chapter===3?/paroi|mur|façade|facade/i.test(label):label==='wall';
   if(!valid||/glass|verrière|fence|wagon|chamber/.test(o.look||'')||o.height<3.1||Math.min(o.hx,o.hz)>.45)continue;
   const along=o.hx>o.hz,len=2*(along?o.hx:o.hz),base=o.y||0;if(len<4.8)continue;
   const inset=(along?o.hz:o.hx)+.07;
   for(const q of [-1,1]){
    const pos=(u,y,t)=>[o.x+(along?u:q*t),base+y,o.z+(along?q*t:u)];
    // Paired rails & cable conduits, clipped at each segment end. No link across door gaps.
    const yy=Math.min(o.height-.30,chapter===5?2.85:3.35);
    rod(steel,pos(-len/2+.28,yy,inset),pos(len/2-.28,yy,inset),chapter===6?.085:.045);
    for(let u=-len/2+1.25;u<len/2-.7;u+=low?5:3.2){B(dark,pos(u,yy,inset),along?[.13,.15,.20]:[.20,.15,.13]);}
    for(let u=-len/2+2.2;u<len/2-1.4;u+=low?11:8){
     const y=Math.min(o.height-.48,chapter===6||chapter===8?4.0:2.70);
     B(dark,pos(u,y,inset+.035),along?[.72,.32,.13]:[.13,.32,.72]);
     for(let j=0;j<5;j++)B(steel,pos(u,y-.10+j*.05,inset+.105),along?[.61,.018,.025]:[.025,.018,.61]);stats.serviceUnits++;
    }
   }
  }
 }
 function deskSets(obstacles,chapter){
  for(const o of obstacles){if(!/^(desk|radio-table|table|workbench|stall|paillasse)$/.test(o.kind)||o.height<.72||o.height>1.25||o.hx<.45||o.hz<.3)continue;
   const y=(o.y||0)+o.height+.045,x=o.x,z=o.z,w=o.hx,d=o.hz;
   // Objects are within the authored countertop footprint; no floor collision changed.
   if(o.kind==='stall'){
    for(let k=0;k<3;k++){const xx=x+(k-1)*w*.48;cyl(steel,[xx,y+.10,z],.075,.09,.20);cyl(dark,[xx,y+.212,z],.075,.075,.025);}
    for(let k=0;k<2;k++)B(wood,[x-w*.43+k*.22,y+.055,z+d*.36],[.16,.11,.17]);
   }else if(o.kind==='workbench'||o.kind==='paillasse'){
    for(let k=0;k<3;k++){const zz=z+(k-1)*d*.46;cyl(steel,[x-w*.32,y+.11,zz],.065,.065,.22);cyl(dark,[x-w*.32,y+.232,zz],.075,.075,.025);}
    rod(steel,[x+w*.16,y+.025,z-d*.25],[x+w*.16,y+.025,z+d*.25],.024);
    B(dark,[x+w*.35,y+.04,z],[Math.min(.28,w*.45),.08,Math.min(.32,d*.7)]);
   }else{
    B(dark,[x-w*.35,y+.035,z],[.20,.07,.16]);rod(steel,[x-w*.35,y+.07,z],[x-w*.35,y+.32,z],.019);rod(steel,[x-w*.35,y+.32,z],[x-w*.18,y+.37,z],.018);B(dark,[x-w*.18,y+.37,z],[.22,.075,.14]);
    for(let j=0;j<3;j++)B(j%2?paper:wood,[x+w*.24,y+j*.018,z+d*.20],[Math.min(.24,w*.55),.018,Math.min(.20,d*.6)]);
   }stats.interiorSets++;
  }
 }
 function hydroponics(obstacles){
  for(const o of obstacles.filter(o=>o.kind==='culture hydroponique')){
   const y=o.y+.4,x=o.x,z=o.z,w=o.hx,d=o.hz;
   // Irrigation and stainless manifolds along the existing crop-bed envelope.
   for(const q of [-1,1]){
    rod(steel,[x-w*.87,y,z+q*d*.82],[x+w*.87,y,z+q*d*.82],.055);
    for(let k=0;k<4;k++){const xx=x+w*(-.70+k*.46);rod(steel,[xx,y,z+q*d*.82],[xx,y+.45,z+q*d*.82],.032);tor(dark,[xx,y+.42,z+q*d*.82],.085,.014,[Math.PI/2,0,0]);}
   }
   rod(steel,[x+w*.82,y,z-d*.82],[x+w*.82,y,z+d*.82],.055);
   for(let k=0;k<2;k++){const zz=z+(k-.5)*d*.8;cyl(white,[x+w*.82,y+.17,zz],.12,.12,.30);tor(red,[x+w*.82,y+.34,zz],.13,.021,[Math.PI/2,0,0]);}
   stats.interiorSets++;
  }
 }
 function finish(){const meshes=a.build(root,{name:'PW / architecture C · assemblage matériaux'});stats.batches=meshes.length;stats.triangles=meshes.reduce((n,o)=>n+(o.geometry.index?.count||o.geometry.attributes.position.count)/3,0);for(const v of a.items)v.geometry.dispose();a.items.length=0;return{root,stats,dispose(){root.removeFromParent();for(const o of meshes)o.geometry.dispose();for(const m of own)m.dispose();}};}
 return {root,stats,steel,dark,stone,rust,white,wood,glass,roof,paper,B,rod,tor,cyl,panel,profile,tower,wallServices,deskSets,hydroponics,finish};
}

// Carve true visual openings into the authored wall segment. Full non-breakable wall collider retained.
export function industrialBays(o,chapter){
 if(o.kind!=='wall'||o.height<7)return [];
 const along=o.hx>o.hz,len=2*(along?o.hx:o.hz),fixed=along?o.z:o.x,mid=along?o.x:o.z;
 if(len<5)return [];
 const yes=chapter===2?o.look==='facade'&&(along&&Math.abs(fixed-80)<.01||along&&Math.abs(fixed-98)<.01||!along&&Math.abs(fixed+30)<.01):chapter===4?o.look==='hangar':chapter===8?o.look==='panel'&&(!along&&Math.abs(fixed-45)<.01||along&&Math.abs(fixed+30)<.01):false;
 if(!yes)return [];
 const count=Math.max(1,Math.floor(len/4.4)),step=len/count,lo=o.height-3.25,hi=o.height-.62;
 return Array.from({length:count},(_,i)=>({u:-len/2+(i+.5)*step,w:Math.min(2.65,step-1.05),lo,hi,along})).filter(p=>chapter!==2||!along||mid+p.u+p.w/2<11.75);
}
export function buildIndustrialWall(o,chapter,mat,box,piece,glass,steel){
 const bays=industrialBays(o,chapter);if(!bays.length)return 0;
 const along=bays[0].along,len=2*(along?o.hx:o.hz),x1=o.x-o.hx,x2=o.x+o.hx,z1=o.z-o.hz,z2=o.z+o.hz;
 const span=(a,b,lo,hi)=>{if(b-a<.001||hi-lo<.001)return;along?box(mat,o.x+a,o.x+b,lo,hi,z1,z2):box(mat,x1,x2,lo,hi,o.z+a,o.z+b);};
 const trim=(m,u,y,w,h,d)=>along?piece(m,o.x+u,y,o.z,w,h,d):piece(m,o.x,y,o.z+u,d,h,w);
 let cursor=-len/2;
 for(const p of bays){const a=p.u-p.w/2,b=p.u+p.w/2;span(cursor,a,0,o.height);span(a,b,0,p.lo);span(a,b,p.hi,o.height);
 trim(glass,p.u,p.lo+.045,p.w-.06,p.hi-p.lo-.09,.055);for(const u of [a,p.u,b])trim(steel,u,p.lo,.09,p.hi-p.lo,.28);
 trim(steel,p.u,p.lo-.05,p.w+.20,.11,.46);trim(steel,p.u,p.hi-.05,p.w+.16,.11,.35);trim(steel,p.u,(p.lo+p.hi)/2,p.w,.065,.10);cursor=b;}
 span(cursor,len/2,0,o.height);return bays.length;
}
