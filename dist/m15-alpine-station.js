// The folded weather roofs start above the existing structural decks.
// Ranges and heights describe visible outer shells; they never become walk surfaces.
const PROFILES={
 lab:{ring:[[0,.16],[.27,1.28],[.48,4.0],[.57,2.38],[.81,1.56],[1,.16]],skyline:.74,taper:1.55,strip:2,accent:'blue'},
 archives:{ring:[[0,.16],[.24,2.95],[.42,3.8],[.49,2.20],[.74,2.80],[1,.19]],skyline:.32,taper:2.1,strip:2,accent:'pink'},
 data:{ring:[[0,.19],[.24,2.56],[.45,3.85],[.52,2.20],[.79,4.65],[1,.19]],skyline:1.25,taper:.82,strip:2,accent:'blue'},
 destruct:{ring:[[0,.14],[.28,1.15],[.59,2.35],[.66,.97],[.87,.77],[1,.14]],skyline:.51,taper:.68,strip:2,accent:'warm'},
};
const lerp=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x));
export function alpineRoofProfile(r,t,v){
 const spec=PROFILES[r.id];if(!spec)return null;
 t=clamp(t);v=clamp(v);
 const arch=Math.sin(Math.PI*t),end=Math.abs(t-.5)*2,sweep=Math.sin(2*Math.PI*t);
 const depth=r.d+.12-spec.taper*end;
 const floor=r.height+r.h+.36,z=r.z+(v-.5)*depth+.52*sweep;
 const j=spec.ring.findIndex(k=>k[0]>=v);
 let height=j<1?spec.ring[0][1]:lerp(spec.ring[j-1][1],spec.ring[j][1],(v-spec.ring[j-1][0])/(spec.ring[j][0]-spec.ring[j-1][0]));
 height=height*(.45+.55*arch)+spec.skyline*arch*(.33+.67*Math.sin(Math.PI*v));
 return [r.x+(t-.5)*(r.w-.06),floor+height,z];
}

export function alpineActualHeight(r,x,z){
 if(!PROFILES[r.id])return r.height+r.h+.36;
 const t=clamp((x-r.x)/(r.w-.06)+.5),a=alpineRoofProfile(r,t,0),b=alpineRoofProfile(r,t,1);
 return alpineRoofProfile(r,t,(z-a[2])/(b[2]-a[2]))[1];
}

export function buildAlpineStation(T,rooms,{root,mats,box,beam,compact=false}){
 const skins={caps:new T.MeshStandardMaterial({name:'béton alpin lavé',color:0x9ca9af,roughness:.89,metalness:.035,vertexColors:true,map:mats.concrete.map,normalMap:mats.concrete.normalMap,normalScale:new T.Vector2(.29,.29)}),
 black:mats.dark,case:mats.steel,glaze:new T.MeshStandardMaterial({name:'verre fumé des lanterneaux',color:0x355261,roughness:.22,metalness:.38,emissive:0x143040,emissiveIntensity:.23})};
 const stats={roofs:0,triangles:0,lanterns:0,gate:true};
 function emitter(name){
  const batches=new Map();
  function quad(m,a,b,c,d,shade=1){
   if(!batches.has(m))batches.set(m,{p:[],uv:[],col:[]});
   const e=batches.get(m);
   for(const v of [a,b,c,a,c,d]){
    e.p.push(...v);e.uv.push((v[0]+v[1]*.27)/4,(v[2]+v[1]*.23)/4);
    e.col.push(shade,shade,shade);
   }
  }
  function finish(){
   for(const [m,e] of batches){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(e.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(e.uv,2));
    if(m==='caps')g.setAttribute('color',new T.Float32BufferAttribute(e.col,3));g.computeVertexNormals();
    const o=new T.Mesh(g,skins[m]??mats[m]);o.name=name+' / '+m;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);stats.triangles+=e.p.length/9;
   }
  }
  return {quad,finish};
 }
 const M=compact?10:17;
 for(const r of rooms){
  const p=PROFILES[r.id];if(!p)continue;
  const {quad,finish}=emitter('N15 / Toit alpin '+r.id),base=r.height+r.h+.36,sill=a=>[a[0],base,a[2]];
  const n=p.ring.length-1;
  for(let i=0;i<M;i++){
   const a=i/M,b=(i+1)/M;
   const C=k=>alpineRoofProfile(r,a,p.ring[k][0]),D=k=>alpineRoofProfile(r,b,p.ring[k][0]);
   for(let j=0;j<n;j++){
    const isLantern=j===p.strip&&i>0&&i<M-1;
    const k=j===0?.97:j===n-1?.92:1.0;
    if(isLantern){
     // No opaque plane behind the glazing band. The sills, jambs and roof panels form its perimeter.
     const aa=C(j),bb=D(j),cc=D(j+1),dd=C(j+1),inset=(t,u)=>aa.map((v,l)=>lerp(lerp(v,bb[l],t),lerp(dd[l],cc[l],t),u)-(l===1?.12:0));
     quad('glaze',inset(.060,.07),inset(.060,.93),inset(.94,.93),inset(.94,.07));
     quad('case',aa,dd,inset(.060,.93),inset(.060,.07));quad('case',inset(.94,.07),inset(.94,.93),cc,bb);
     quad('case',aa,inset(.060,.07),inset(.94,.07),bb);quad('case',inset(.060,.93),dd,cc,inset(.94,.93));
     stats.lanterns++;
    }else{
     quad('caps',C(j),C(j+1),D(j+1),D(j),k*(.89+.10*Math.sin(i*12.23+j*7.6)));
    }
   }
   quad('black',C(0),D(0),sill(D(0)),sill(C(0)));
   quad('black',D(n),C(n),sill(C(n)),sill(D(n)));
   // Thin snow-retaining standing seams follow each folded sheet.
   if(i%2===0)for(let j of [0,1,n-1]){
    const a0=C(j),a1=C(j+1);beam([a0[0],a0[1]+.065,a0[2]],[a1[0],a1[1]+.065,a1[2]],.10,'dark','box');
   }
  }
  for(const [t,side] of [[0,-1],[1,1]]){
    for(let i=0;i<n;i++){
      const a=alpineRoofProfile(r,t,p.ring[i][0]),b=alpineRoofProfile(r,t,p.ring[i+1][0]);
      if(side<0)quad('black',a,sill(a),sill(b),b);
      else quad('black',sill(a),a,b,sill(b));
    }
  }
  // Slim rebated lighting marks the actual roof flap, not an unattached neon bar.
  for(let i=1;i<M-1;i+=2){
    const a=alpineRoofProfile(r,(i+.16)/M,1),b=alpineRoofProfile(r,(i+.84)/M,1);
    beam([a[0],a[1]-.12,a[2]+.012],[b[0],b[1]-.12,b[2]+.012],.048,p.accent,'box');
  }
  finish();stats.roofs++;
  if(r.id==='lab'||r.id==='archives'){
   // Weather portal: the existing 10 m passage and both directions' plates remain untouched.
   const arch=emitter('N15 / Portail décaissé '+r.id),center=r.z+r.d*.5,y=r.height;
   const frames=r.id==='lab'?
       [[-8.5,0,-5.05,0,.24],[-8.1,3.8,-5.05,3.05,.72],[-6.3,7.2,-4.78,4.7,1.52],
        [-2.4,8.68,-2.05,4.93,2.4],[2.65,7.62,2.31,4.93,2.13],[6.7,6.45,4.75,4.74,1.37],[8.0,3.4,5.05,3.05,.50],[8.45,0,5.05,0,.24]]:
       [[-7.5,0,-5.05,0,.24],[-7.55,3.15,-5.05,3.04,.65],[-6.60,6.3,-4.75,4.60,1.36],
        [-3.02,7.80,-2.35,4.92,1.95],[3.25,8.31,2.28,4.92,2.18],[6.12,6.6,4.77,4.67,1.42],[7.54,3.66,5.05,3.10,.66],[7.6,0,5.05,0,.24]];
   const A=(q,at)=>[r.x+q[0],y+q[1],center+at];
   const B=(q,at)=>[r.x+q[2],y+q[3],center+at];
   for(let i=0;i<frames.length-1;i++){
    const a=frames[i],b=frames[i+1],ap=A(a,a[4]),ai=B(a,a[4]),bp=A(b,b[4]),bi=B(b,b[4]);
    arch.quad('caps',ap,ai,bi,bp,.85+.15*Math.sin(i*3.1)**2);
    arch.quad('case',ai,B(a,-.045),B(b,-.045),bi);
    arch.quad('caps',A(a,-.045),ap,bp,A(b,-.045),.76);
    if(i>1&&i<5)beam([ai[0],ai[1]+.12,ai[2]+.025],[bi[0],bi[1]+.12,bi[2]+.025],.075,r.id==='lab'?'blue':'pink','box');
   }
   arch.finish();
  }
 }
 {
  const {quad,finish}=emitter('N15 / Sas-tranche du massif'),X=-110,Z=90;
  // A cut-rock profile joins the two existing jambs above the lintel/plates.
  const stations=[[-5.65,11.74,12.43],[-4.5,12.0,13.55],[-2.65,12.34,14.22],[-.3,12.40,14.52],[2.5,12.34,14.03],[4.4,12.00,13.17],[5.65,11.74,12.43]];
  const front=i=>Z+(.55+1.68*Math.sin(Math.PI*i/(stations.length-1))),back=Z-.68;
  function corner(i,j,side){const p=stations[i];return[X+p[0],p[j],side===1?front(i):back];}
  for(let i=0;i<stations.length-1;i++){
   const a=corner(i,2,-1),b=corner(i,2,1),c=corner(i+1,2,1),d=corner(i+1,2,-1),e=corner(i,1,1),f=corner(i+1,1,1);
   quad('caps',a,b,c,d,.92+.08*Math.sin(i*12));
   quad('caps',b,e,f,c,.85+i*.02);
   quad('black',e,corner(i,1,-1),corner(i+1,1,-1),f);
   quad('black',d,corner(i+1,1,-1),corner(i,1,-1),a);
  }
  const e=stations.length-1;
  quad('black',corner(0,1,1),corner(0,2,1),corner(0,2,-1),corner(0,1,-1));
  quad('black',corner(e,1,-1),corner(e,2,-1),corner(e,2,1),corner(e,1,1));
  for(const i of [1,2,3,4]){
   const lite=j=>{const p=stations[j];return [X+p[0],lerp(p[1],p[2],.70),front(j)+.012];};
   beam(lite(i),lite(i+1),.115,'pink','box');
  }
  // Join the old lintel and jambs to the new cover at the original wall plane.
  const profileY=x=>{
    const i=stations.findIndex(q=>q[0]>=x);
    if(i<=0)return stations[0][1]+.018;
    const a=stations[i-1],b=stations[i];return lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]))+.018;
  };
  const closures=[-5.65,-4.5,-2.65,-2.32,-.3,2.32,2.5,4.4,5.65];
  for(let i=1;i<closures.length;i++){
    const a=closures[i-1],b=closures[i],base=Math.abs((a+b)*.5)<2.321?12.23:11.72;
    const topA=profileY(a),topB=profileY(b);
    const f=Z+.239,bk=Z-.16;
    quad('black',[X+a,topA,f],[X+a,base,f],[X+b,base,f],[X+b,topB,f]);
    quad('black',[X+b,topB,bk],[X+b,base,bk],[X+a,base,bk],[X+a,topA,bk]);
  }
  for(const q of [-1,1])box(X+q*4.68,11.85,Z,.42,.34,.31,'steel');
  finish();
 }
 return stats;
}
