import {controlDesk} from './m01-creuset-control-desk-data.js?v=1';
import {createControlReadout} from './m01-creuset-control-readout.js?v=4';
// Fixed equipment traced from the 1536px master. All coordinates remain in that
// drawing's u,v space. Nothing in this layer is a trigger, route or collider.
export function fitFactoryCompletion(T,{low,rooms,m,wx,wz,wh,BUV,bar}){
  const layers=new Map(),pal=new Map();let draw=0,triangles=0;
  const skin=m.steel.clone();skin.color.setHex(0xffffff);skin.vertexColors=true;skin.roughness=.76;skin.metalness=.38;skin.side=T.DoubleSide;
  const materials={cast:skin}; const S=Math.abs(wz(1)-wz(0));
  const graphite=0x25292e, iron=0x30353b, chrome=0x41464c, joint=0x1e2227, bronze=0x33363b, oxide=0x303236, rose=0x292d33;
  function face(i,pts,color,layer='cast',tex=null){
    const id=i+'-'+layer,b=layers.get(id)||{i,layer,p:[],c:[],t:[],ix:[]};layers.set(id,b);
    let col=pal.get(color);if(!col){col=new T.Color(color);pal.set(color,col);}
    const off=b.p.length/3, a=pts[0], e=pts[1], f=pts.at(-1), A=new T.Vector3((e[0]-a[0])*S,e[2]-a[2],(e[1]-a[1])*S),B=new T.Vector3((f[0]-a[0])*S,f[2]-a[2],(f[1]-a[1])*S),norm=A.cross(B);
    pts.forEach(([u,v,y],k)=>{b.p.push(wx(v),y,wz(u));if(layer!=='screen')b.c.push(col.r,col.g,col.b);
      if(tex)b.t.push(...tex[k]);else if(Math.abs(norm.y)>Math.max(Math.abs(norm.x),Math.abs(norm.z)))b.t.push(u*.095,v*.095);else b.t.push((Math.abs(norm.x)>Math.abs(norm.z)?v:u)*.095,y*.40);
    });for(let j=1;j<pts.length-1;j++)b.ix.push(off,off+j,off+j+1);
  }
  // Lofted, chamfered cast housing. Separate clear faces for eight sides, shoulders and caps.
  function casting(i,u,v,sections,angle=0){const cs=Math.cos(angle),sn=Math.sin(angle);let prev;
    for(const [h,w,d,bev,col] of sections){const x=w*.5,z=d*.5,b=Math.min(bev,x*.88,z*.88);
      const ring=[[-x+b,-z],[x-b,-z],[x,-z+b],[x,z-b],[x-b,z],[-x+b,z],[-x,z-b],[-x,-z+b]].map(([U,V])=>[u+U*cs-V*sn,v+U*sn+V*cs,h]);
      if(prev)for(let k=0;k<8;k++)face(i,[prev[k],prev[(k+1)%8],ring[(k+1)%8],ring[k]],col);
      else face(i,ring,col);
      prev=ring;
    }
    face(i,[...prev].reverse(),sections.at(-1)[4]);
  }
  // Oriented profiled casting, not a row of cylinders: flared sockets, cooling ribs
  // and a continuous inner axis even when its endpoints differ in all three axes.
  function sleeve(i,a,b,profile,N=low?8:12){
    const D=new T.Vector3((b[0]-a[0])*S,(b[1]-a[1])*S,b[2]-a[2]).normalize();
    const E=new T.Vector3().crossVectors(D,Math.abs(D.z)>.85?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize(),F=new T.Vector3().crossVectors(D,E);let p;
    for(const [t,r,c] of profile){const row=[];for(let j=0;j<N;j++){const h=j*Math.PI*2/N,co=r*Math.cos(h),si=r*Math.sin(h);row.push([a[0]+(b[0]-a[0])*t+(E.x*co+F.x*si)/S,a[1]+(b[1]-a[1])*t+(E.y*co+F.y*si)/S,a[2]+(b[2]-a[2])*t+E.z*co+F.z*si]);}
      if(p)for(let j=0;j<N;j++)face(i,[p[j],p[(j+1)%N],row[(j+1)%N],row[j]],c);
      else face(i,row,c);p=row;
    }face(i,[...p].reverse(),profile.at(-1)[2]);
  }
  function flange(i,a,b,r,c,thin=false){sleeve(i,a,b,thin?[[0,r,c],[1,r,c]]:[[0,r*1.12,c],[.085,r*1.12,chrome],[.10,r,c],[.88,r,c],[.90,r*1.13,iron],[1,r*1.13,c]]);}
  // 01: the sloping stair is anchored into the rock on both sides. The large
  // ribs are two wall-side half arches, never a ceiling across the player's view.
  const stations=[[38,145],[55,175],[76,213],[91,247],[103,282]];
  stations.forEach(([u,v],k)=>{const a=stations[Math.max(0,k-1)],c=stations[Math.min(k+1,stations.length-1)],L=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=(c[1]-a[1])/L,ny=(a[0]-c[0])/L;
    for(const s of [-1,1]){const pt=(d,z)=>[u+nx*s*d,v+ny*s*d,wh(u+nx*s*d,v+ny*s*d)+z];
      const p=pt(10,.02),q=pt(11.9,2.1),r=pt(14.5,2.62);casting(0,p[0],p[1],[[p[2],3.7,5.1,.65,0x1b2025],[p[2]+.32,3.8,5.1,.6,0x252a30],[p[2]+.48,2.6,4,.48,0x262b30]]);
      flange(0,p,q,.18,0x2b3136,true);flange(0,q,r,.24,0x22262b,true);
    }
  });
  // 02: recess and the two suspended ORDRE pennants in the north bay.
  for(const u of [165,182]){const v=263;
    casting(1,u,v,[[0,13,6,1.3,graphite],[.46,14,7,1.4,iron],[.85,10.8,5.6,.6,graphite],[4.9,10.8,5.6,.6,iron],[5.3,12,6.1,.65,chrome]]);
    flange(1,[u-5.7,v+1.9,5.22],[u+5.7,v+1.9,5.22],.092,chrome,true);
    // Cloth facets give the two hems a shallow curl and a visible V-notch.
    const top=[[u-4.9,v+2,5.12],[u,v+2.7,5.10],[u+4.9,v+2.1,5.12]],end=[[u-4.9,v+9.0,1.92],[u,v+7.5,2.4],[u+4.9,v+9.4,1.88]];
    face(1,[top[0],top[1],end[1],end[0]],0xa03b5c);face(1,[top[1],top[2],end[2],end[1]],0x88334f);
    face(1,[[u-1.6,v+5.8,3.79],[u+1.6,v+5.8,3.79],[u,v+6.6,3.13]],0xbcb2b6);
  }
  // The six booth roofs and shelves are already integrated in the Blender kit.
  // Central workpiece, cradle and clamps now share the Blender assembly cell.
  for(const [u,v] of [[270,341],[463,277],[465,528]]){
    casting(2,u,v,[[.12,18.3,21,2.9,joint],[.44,18.3,21,3.1,iron],[.65,16.9,20.0,2.8,graphite]]);
    for(const s of [-1,1]){
      const U=u+s*7.0;casting(2,U,v,[[.60,3.1,17,1.1,graphite],[.94,3.1,17,1.0,iron],[1.03,2,15,.65,chrome]]);
      for(const d of [-6.6,6.6])flange(2,[U,v+d,.99],[U,v+d,1.12],.13,bronze,true);
    }
  }
  // 04: the heavy angled feed duct behind the existing tipped vessel. Its
  // lip, suspension yoke and trunnions are bolted to the original supports.
  sleeve(3,[568,186,8.4],[578,257,8.1],[[0,2.0,graphite],[.03,2.24,iron],[.065,2.24,chrome],[.09,1.68,graphite],[.30,1.59,iron],[.31,1.83,bronze],[.36,1.83,iron],[.39,1.58,graphite],[.61,1.61,iron],[.65,1.98,bronze],[.70,1.98,graphite],[.72,1.67,iron],[.95,1.91,graphite],[1,2.24,iron]]);
  for(const [u,U] of [[555,562],[596,590]]){
    casting(3,u,253,[[.05,8,13,1.7,joint],[.65,8.8,14,1.8,iron],[1.0,5.8,11,1,bronze],[5.55,5.4,9.8,1,graphite],[6.36,6.4,10,1.4,iron]]);
    flange(3,[u,253,5.95],[U,272,6.1],.54,iron);flange(3,[U,272,6.1],[576,277,5.8],.37,chrome);
  }
  for(const [u,v] of [[745,539],[780,537]]){
    sleeve(3,[u,v,5.70],[u,v,6.15],[[0,2.47,iron],[.5,2.50,bronze],[.62,2.32,joint],[1,2.26,graphite]],low?14:20);
    flange(3,[u-4,v-1,6.14],[u-4,v-1,6.34],.55,iron,true);
    flange(3,[u+7,v+4,5.95],[u+11,v+6,5.56],.19,chrome);
  }
  // The main channel follows the same authored centerline as the cast.
  // Connecting the two mitered sides removes gaps in the rim at its elbows.
  const sidesFor=path=>{
    const normals=path.slice(1).map(([U,V],i)=>{
      const [u,v]=path[i],L=Math.hypot(U-u,V-v);return [-(V-v)/L,(U-u)/L];
    });
    for(const side of [-1,1]){
      const rim=path.map(([u,v],i)=>{
        const a=normals[Math.max(0,i-1)],b=normals[Math.min(normals.length-1,i)],d=Math.hypot(a[0]+b[0],a[1]+b[1]),x=(a[0]+b[0])/d,y=(a[1]+b[1])/d;
        const w=5.2*side/Math.max(.69,x*a[0]+y*a[1]);return [u+w*x,v+w*y];
      });
      for(let j=1;j<rim.length;j++){
        bar(3,'coal',rim[j-1],rim[j],.051,.15,.41);
        bar(3,'trim',rim[j-1],rim[j],.126,.049,.46);
      }
    }
  };
  sidesFor([[591,343],[611,353],[631,373],[631,411]]);
  sidesFor([[630,523],[629,565],[628,575],[616,589]]);
  // 05: one tiny shared screen atlas for the curved control bank and its desk
  // displays. It is intentionally not an image pasted onto the level floor.
  const readout=createControlReadout(T);
  materials.screen=new T.MeshBasicMaterial({map:readout.texture,side:T.DoubleSide,toneMapped:false});
  const screen=(p,detail=false)=>{const a=detail?.502:.002,b=detail?.998:.498;face(4,p,0xffffff,'screen',[[a,1],[b,1],[b,0],[a,0]]);};
  // The actual shutdown desk is one welded skin and a recessed meter.
  // Bake both in the existing Control draws, not as a second screen or trigger.
  let deskDisplay;
  {
    const [p,t,c,idx,display]=controlDesk,u=708,v=162,base=wh(u,v);
    const plan=(x,y,z)=>[u+(.78-x)/S,v-(.30+z)/S,base+y];
    const id='4-cast',batch=layers.get(id)||{i:4,layer:'cast',p:[],c:[],t:[],ix:[]};
    layers.set(id,batch);
    const offset=batch.p.length/3;
    for(let n=0;n<p.length;n+=3){
      const [U,V,Y]=plan(p[n],p[n+1],p[n+2]);batch.p.push(wx(V),Y,wz(U));
      batch.c.push(c[n]*.083,c[n+1]*.083,c[n+2]*.084);
    }
    batch.t.push(...t);batch.ix.push(...idx.map(i=>i+offset));
    deskDisplay=[2,3,0,1].map(n=>{const [x,y,z]=display[n];return plan(x,y,z-.004);});
  }
  for(const [u,v,angle] of [[647,134,-.78],[658,124,-.43],[674,118,-.20],[690,115,0],[708,115,0],[726,115,0],[743,119,.20],[758,124,.41],[774,135,.67]]){
    const ct=Math.cos(angle),st=Math.sin(angle),p=(x,z,h)=>[u+ct*x-st*z,v+st*x+ct*z,h];
    // Black stepped steel shroud, seated against the cabinet. The display is
    // inset, but its entire active area clears the original cabinet front.
    const corners=(w,top,bottom,zTop,zBottom)=>[
      p(-w,zTop,top),p(w,zTop,top),p(w,zBottom,bottom),p(-w,zBottom,bottom)];
    const socket=corners(7.02,4.52,3.21,-.85,2.4);
    const shell=corners(7.24,4.67,3.17,.64,4.51);
    const lip=corners(6.70,4.61,3.24,1.04,4.5);
    const inset=corners(6.47,4.57,3.30,.98,4.26);
    for(let k=0;k<4;k++){
      const n=(k+1)%4;
      face(4,[socket[k],socket[n],shell[n],shell[k]],k===0?iron:joint);
      face(4,[shell[k],shell[n],lip[n],lip[k]],k===0?chrome:iron);
      face(4,[lip[k],lip[n],inset[n],inset[k]],graphite);
    }
    screen(inset);
  }
  // The secondary displays are flush with the rack doors. They show flow,
  // not extra buttons or interactions.
  for(const [u,v,a] of [[658,124,-.43],[690,115,0],[726,115,0],[758,124,.41]]){
    const c=Math.cos(a),s=Math.sin(a),p=(x,z,h)=>[u+c*x-s*z,v+s*x+c*z,h];
    face(4,[p(-4.3,2.77,2.76),p(4.3,2.77,2.76),p(4.3,2.77,1.89),p(-4.3,2.77,1.89)],iron);
    screen([p(-3.88,2.83,2.68),p(3.88,2.83,2.68),p(3.88,2.83,1.97),p(-3.88,2.83,1.97)],true);
  }
  screen(deskDisplay);
  for(const {i,layer,p,c,t,ix} of layers.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(c.length)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();const ob=new T.Mesh(g,materials[layer]);ob.name=['Descente · ancrages','Sécurité · contrôle','Assemblage · bâti et charge','Fonderie · alimentation','Contrôle · consoles'][i]+(layer==='screen'?' / affichage':'');rooms[i].add(ob);triangles+=ix.length/3;draw++;}
  return {draw,triangles,setFoundryReadout:readout.setActive};
}
