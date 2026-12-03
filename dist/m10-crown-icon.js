import {loft,limb,merge} from './geo.js';
const TAU=Math.PI*2;
export const CROWN_HUB=Object.freeze({
  x:0,y:12,z:-64,cageTop:13.05,plinthTop:4.08,ringBottom:12.18,outerRadius:13.22,
  prongs:9,helixStart:4.89,helixTop:12.34,
});
export const CROWN_LAB_PODS=Object.freeze([
  Object.freeze({id:'laboratoires',x:-18.5,z:-70.0,y:16.19,rx:8.10,rz:10.45,h:6.14,levels:1}),
  Object.freeze({id:'archives',x:18.5,z:-70.0,y:16.19,rx:8.45,rz:10.48,h:9.55,levels:3}),
]);
const pos=(r,a,y,rz=r)=>[Math.sin(a)*r,y,Math.cos(a)*rz];
const op=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
function kit(T,parent){
  const bins=new Map(),output=[];let triangles=0;
  function add(m,g){if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);return g;}
  const block=(m,p,w,h,d)=>add(m,new T.BoxGeometry(w,h,d).translate(...p));
  const bar=(m,a,b,r1,r2=r1,segments=6)=>add(m,limb(a,b,r1,r2,segments));
  const body=(m,rings,n=20,x=0,z=0)=>add(m,loft(rings,n).translate(x,0,z));
  const hoop=(m,r,y,t=.10,n=48)=>add(m,new T.TorusGeometry(r,t,5,n).rotateX(-Math.PI/2).translate(0,y,0));
  function panel(m,p){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(m,g);
  }
  function finish(name){
    for(const [m,source] of bins){
      const parts=source.map(p=>p.index?p.toNonIndexed():p);
      const g=merge(parts),o=new T.Mesh(g,m);
      source.forEach(p=>p.dispose());parts.forEach((p,i)=>{if(p!==source[i])p.dispose();});
      triangles+=g.attributes.position.count/3;o.name=name;o.userData.noWorldShadow=true;parent.add(o);output.push(o);
    }
    bins.clear();return{triangles,batches:output.length};
  }
  function dispose(){for(const o of output){o.removeFromParent();o.geometry.dispose();}}
  return {add,block,bar,body,hoop,panel,finish,dispose};
}

function fin(T,a,y,M,K){
  const p=(u,v,w)=>[u*Math.cos(a)+w*Math.sin(a),v+y,w*Math.cos(a)-u*Math.sin(a)];
  const face=(m,points)=>K.panel(m,points.map(q=>p(...q)));
  const A=[-.85,0,12.41],B=[.85,0,12.41],C=[.46,5.92,12.10],D=[-.34,7.23,11.38];
  const a0=[-.60,.52,10.94],b0=[.60,.52,10.94],c0=[.28,5.72,10.98],d0=[-.32,7.16,11.21];
  face(M.dark,[A,B,C,D]);face(M.trim,[a0,A,D,d0]);face(M.metal,[B,b0,c0,C]);
  face(M.trim,[b0,a0,d0,c0]);face(M.white,[D,C,c0,d0]);face(M.dark,[a0,b0,B,A]);
  const led1=p(-.205,1.12,12.31),led2=p(-.18,6.42,11.665);
  K.bar(M.dark,p(-.205,1.05,12.32),p(-.18,6.45,11.69),.136,.09);
  K.bar(M.phase,led1.map((v,i)=>i===1?v:v*1.012),led2.map((v,i)=>i===1?v:v*1.012),.052,.048,5);
}

export function buildHelixCrownIcon(T,anchor,{M,low}){
  const group=new T.Group();group.name='HELIX / Couronne taillée et chambre optique';anchor.add(group);
  const K=kit(T,group),C=CROWN_HUB,steps=low?24:36,N=low?24:32;
  // A continuous octagonal pedestal supports the glass chamber and the edge fins.
  // Shallow, flat receiver pocket across the front of the pedestal.
  // Keep the entire opaque stone behind Kessler's front panel at z=+6.90.
  const pedestal=loft([[.02,6.78,6.73,0],[.46,7.38,7.38,0],[2.65,7.48,7.45,0],[3.57,7.08,7.04,0],[4.02,6.11,6.06,0]],32);
  const pts=pedestal.attributes.position;
  for(let i=0;i<pts.count;i++)if(pts.getZ(i)>6.64)pts.setZ(i,6.64);
  pedestal.computeVertexNormals();K.add(M.dark,pedestal);
  K.block(M.dark,[0,2.1,6.64],3.24,3.8,.22);
  K.body(M.metal,[[3.64,6.95,6.95,0],[4.18,6.18,6.16,0],[4.59,5.68,5.68,0]],24);
  K.hoop(M.phase,6.25,4.145,.047,48);
  for(let i=0;i<12;i++){
    const a=TAU*(i+.50)/12;
    K.bar(M.metal,pos(6.75,a,4.0),pos(5.89,a,12.73),.16,.135);
    if(i%3===0)K.bar(M.white,pos(7.05,a,4.05),pos(6.84,a,11.92),.20,.27);
  }
  const chamberGlass=M.glass.clone();chamberGlass.opacity=low?.18:.22;chamberGlass.side=T.DoubleSide;
  for(let i=0;i<steps;i++){
    const a=i/steps*TAU,b=(i+1)/steps*TAU;
    const ring=(r,y)=>[pos(r,a,y),pos(r,b,y)];
    const skin=(m,lo,hi,r0,r1)=>{const [pa,pb]=ring(r0,lo),[qa,qb]=ring(r1,hi);K.panel(m,[pa,pb,qb,qa]);};
    skin(chamberGlass,4.64,12.27,5.98,5.91);
    // Rim is an actual hollow band with visible soffit, not a second disk
    // through the sculpture. All of it sits over the collision volume.
    const v0=13.09,v1=C.outerRadius;
    skin(M.trim,12.18,12.65,11.45,v0);
    skin(M.dark,12.65,14.18,v0,v1);
    skin(M.white,14.18,14.55,v1,12.65);
    K.panel(M.metal,[pos(6.02,b,12.15),pos(11.45,b,12.18),pos(11.45,a,12.18),pos(6.02,a,12.15)]);
    K.panel(M.trim,[pos(12.65,b,14.55),pos(6.13,b,14.55),pos(6.13,a,14.55),pos(12.65,a,14.55)]);
    if(i%2===0)skin(M.ice,12.35,12.44,12.00,12.25);
    if(i%3!==1)skin(M.phase,13.13,13.19,13.22,13.23);
  }
  for(let n=0;n<12;n++){
    const a=TAU*(n+.50)/12;
    // Radial ridges and real fastenings in the visible lower crown.
    K.bar(M.trim,pos(6.10,a,12.05),pos(11.62,a,12.16),.14,.095);
    K.bar(M.metal,pos(6.19,a,10.94),pos(10.49,a,12.11),.19,.13);
    if(n%2===0)K.bar(M.ice,pos(8.35,a,12.015),pos(9.92,a,12.042),.044,.048,5);
  }
  for(const y of [5.06,8.48,11.8])K.hoop(M.metal,5.99,y,.064,48);
  K.body(M.dark,[[14.28,8.22,8.22,0],[15.4,7.15,7.19,0],[20.0,5.50,5.50,0],[24.68,4.32,4.32,0]],N);
  K.hoop(M.ice,5.58,20.0,.07,48);
  for(let i=0;i<C.prongs;i++)fin(T,TAU*i/C.prongs+.17,14.50,M,K);
  const structure=K.finish('HELIX / Couronne · enveloppe et ailerons');
  const optic=new T.Group();optic.name='HELIX / Double hélice · chambre optique';group.add(optic);
  const light=new T.MeshBasicMaterial({color:0xff59c7,toneMapped:false,transparent:true,opacity:.94,depthWrite:false});
  const light2=new T.MeshBasicMaterial({color:0xffb3e7,toneMapped:false,transparent:true,opacity:.83,depthWrite:false});
  const O=kit(T,optic);
  const helix=(t,phase=0)=>pos(2.14+.15*Math.sin(t*Math.PI),phase+t*TAU*1.66,C.helixStart+t*(C.helixTop-C.helixStart));
  for(const [m,a] of [[light,0],[light2,Math.PI]]){
    const cp=[];for(let i=0;i<=32;i++)cp.push(new T.Vector3(...helix(i/32,a)));
    const cv=new T.CatmullRomCurve3(cp);
    O.add(m,new T.TubeGeometry(cv,low?64:100,.106,6,false));
  }
  for(let i=0;i<17;i++){const t=i/16;O.bar(light2,helix(t),helix(t,Math.PI),.033,.033,5);}
  const lights=O.finish('HELIX / Chambre optique · hélice');
  return {
    update(t,power){optic.visible=power>.05;optic.rotation.y=t*.27;light.opacity=.91*power;light2.opacity=.78*power;},
    dispose(){K.dispose();O.dispose();group.removeFromParent();chamberGlass.dispose();light.dispose();light2.dispose();},
    stats:()=>({prongs:C.prongs,glassPanels:steps,helixTurns:1.66,batches:structure.batches+lights.batches,triangles:structure.triangles+lights.triangles}),
  };
}

export function buildHelixLabPods(T,parent,M,{low}){
  const group=new T.Group();group.name='HELIX / Coiffes des laboratoires et des archives';parent.add(group);
  const K=kit(T,group),n=low?20:28;
  // These are roof-level mechanical/optical housings, not extra walkable floors.
  // Their elevation follows the two existing lab slabs and their bases do not
  // cross those footprints. Window strips have real mullions and solid cores.
  const pane=new T.MeshStandardMaterial({color:0x72788b,roughness:.36,metalness:.28,emissive:0x68444e,emissiveIntensity:.42});
  let strips=0;
  for(const p of CROWN_LAB_PODS){
    const {x,z,y,rx,rz,h,levels}=p;
    const shell=(m,rings)=>K.body(m,rings.map(([dy,s])=>[y+dy,rx*s,rz*s,0]),n,x,z);
    shell(M.dark,[[0,.87],[.72,1],[h-.66,.85],[h,.47]]);
    shell(M.trim,[[.38,.995],[.66,1.018],[.88,1.008],[1.13,.984]]);
    for(let i=0;i<levels;i++){
      const y0=1.09+i*(h-2.42)/levels;
      const scl=1-(y0-.73)*.15/(h-1.37), dw=levels===1?2.16:1.34;
      const inner=(y,h0)=>1-(y-.73)*.15/(h-1.37)+h0;
      // A sloped convex front band extends into the roof's own frame, with
      // spacer material behind each piece to avoid a flat window decal.
      shell(pane,[[y0,scl+.019],[y0+dw,inner(y0+dw,.023)]]);
      shell(M.metal,[[y0-.025,scl+.038],[y0+.11,scl+.037]]);
      shell(M.white,[[y0+dw-.075,inner(y0+dw,.046)],[y0+dw+.07,inner(y0+dw+.12,.038)]]);
      strips++;
      for(let j=0;j<n;j++){
        const a=TAU*j/n;
        const r0=scl+.029,r1=inner(y0+dw,.031);
        const point=(r,y)=>op(pos(rx*r,a,y,rz*r),x,0,z);
        K.bar(M.trim,point(r0,y+y0+.04),point(r1,y+y0+dw-.02),.061,.048,5);
        if(j%4===0)K.bar(M.ice,point(r1+.006,y+y0+dw-.51),point(r1+.006,y+y0+dw-.105),.042,.042,4);
      }
    }
    if(levels===3){
      // A sealed roof grille and two canted exhausts distinguish the archive vault.
      for(const s of [-1,1]){
        K.bar(M.metal,[x+s*1.60,y+h-.75,z-1.8],[x+s*2.00,y+h+.76,z-1.70],.52,.40,12);
        K.bar(M.ice,[x+s*2.00,y+h+.73,z-1.70],[x+s*2.04,y+h+.82,z-1.70],.32,.30,10);
      }
    }
  }
  const stats=K.finish('HELIX / Volumes techniques courbes');
  return {dispose(){K.dispose();group.removeFromParent();pane.dispose();},stats:()=>({...stats,pods:CROWN_LAB_PODS.length,strips})};
}

export function buildHelixLobbyCanopy(T,parent,M,{low}){
  const K=kit(T,parent);
  K.body(M.dark,[[13.50,8.05,2.38,-13.75],[13.62,9.12,3.10,-13.83],[14.12,9.44,3.34,-13.92],[14.48,8.97,3.01,-14.35],[14.63,7.07,2.84,-14.94]],low?22:34);
  K.body(M.trim,[[13.93,9.37,3.29,-13.90],[14.06,9.45,3.35,-13.91],[14.18,9.36,3.27,-14.00]],low?22:34);
  for(const s of [-1,1]){
    K.bar(M.metal,[s*6.92,13.73,-14.33],[s*7.58,14.83,-17.35],.24,.23);
    K.bar(M.white,[s*7.58,14.75,-17.35],[s*7.65,15.40,-20.47],.23,.20);
  }
  const stats=K.finish('HELIX / Marquise taillée');
  return {dispose:()=>K.dispose(),stats:()=>stats};
}
