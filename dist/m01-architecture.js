// M01 architecture: add actual shaped roofs and weather-protection details; keep authored walls and gameplay.
import {Assembly,matrix} from './geo.js';
export const M01_ARCHITECTURE_REV='M01-ARCHITECTURE-2026-11-B';
function builder(T,parent,materials,low){
 const root=new T.Group();root.name='M01 / architecture fonctionnelle';parent.add(root);const a=new Assembly(),owned=[];
 const mat=(k,c,m=.25,r=.8)=>materials[k]||(()=>{const x=new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});owned.push(x);return x;})();
 const steel=mat('steel',0x727f82,.75),dark=mat('dark',0x303b3e,.4),stone=mat('stone',0xa6a093),paint=mat('red',0x8b3028),glass0=materials.glass||mat('glass',0x91acb2),roof0=materials.corrugated||steel;
 const glass=glass0.clone(),roof=roof0.clone();owned.push(glass,roof);glass.side=T.DoubleSide;roof.side=T.DoubleSide;
 const B=(m,p,s)=>{const g=new T.BoxGeometry(...s);a.add(g,m,matrix(p),!low);g.dispose();};
 const rod=(m,A,B,r=.055)=>{const p=new T.Vector3(...A),q=new T.Vector3(...B),v=q.clone().sub(p),g=new T.CylinderGeometry(r,r,v.length(),low?6:10);a.add(g,m,new T.Matrix4().compose(p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),new T.Vector3(1,1,1)),!low);g.dispose();};
 const panel=(m,A,B,C,D)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C,...D],3));const u=new T.Vector3(...A).distanceTo(new T.Vector3(...B))/2,v=new T.Vector3(...A).distanceTo(new T.Vector3(...D))/2;g.setAttribute('uv',new T.Float32BufferAttribute([0,0,u,0,u,v,0,v],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();a.add(g,m,null,!low&&!m.transparent);g.dispose();};
 const stats={roofSections:0,roofPanels:0,windowFittings:0,serviceDetails:0,batches:0,triangles:0};
 function finish(){const meshes=a.build(root,{name:'M01 / architecture · maillages groupés'});stats.batches=meshes.length;stats.triangles=meshes.reduce((n,o)=>n+(o.geometry.index?.count||o.geometry.attributes.position.count)/3,0);for(const v of a.items)v.geometry.dispose();a.items.length=0;return{root,stats,dispose(){root.removeFromParent();for(const o of meshes)o.geometry.dispose();for(const m of owned)m.dispose();}};}
 return {root,steel,dark,stone,paint,glass,roof,B,rod,panel,stats,finish};
}
export function createM01ExtensionArchitecture(T,parent,M,{low=false}={}){
 const k=builder(T,parent,M,low),{steel,dark,stone,paint,glass,roof,B,rod,panel,stats}=k;
 function cover(x1,x2,z1,z2,y,rise,style){
  const span=x2-x1,P=style==='lean'?[[0,1],[1,0]]:style==='saw'?[[0,0],[.24,1],[.28,.08],[.52,1],[.56,.08],[.80,1],[.84,.08],[1,0]]:style==='vault'?[[0,0],[.12,.58],[.29,.88],[.5,1],[.71,.88],[.88,.58],[1,0]]:[[0,0],[.5,1],[1,0]];
  stats.roofSections++;
  for(let i=0;i<P.length-1;i++){const [u,v]=P[i],[U,V]=P[i+1],x=x1+u*span,X=x1+U*span,Y=y+v*rise,YY=y+V*rise;
   const m=style==='greenhouse'||(style==='saw'&&i%2===1)?glass:roof;
   panel(m,[x,Y,z1],[x,Y,z2],[X,YY,z2],[X,YY,z1]);stats.roofPanels++;
   if(m!==glass)panel(roof,[X,YY-.10,z1],[X,YY-.10,z2],[x,Y-.10,z2],[x,Y-.10,z1]);
   for(const z of [z1,z2])if(Math.max(v,V)>.01)panel(style==='greenhouse'?glass:roof,[x,y,z],[X,y,z],[X,YY,z],[x,Y,z]);
   rod(steel,[x,Y+.025,z1],[x,Y+.025,z2],.055);
   for(let z=z1;z<=z2+.01;z+=(low?4:2.4)){rod(steel,[x,Y+.03,z],[X,YY+.03,z],.05);if(style==='greenhouse'){rod(dark,[x,Y-.09,z],[X,YY-.09,z],.035);}}
  }
  for(const x of [x1,x2])rod(dark,[x,y-.08,z1],[x,y-.08,z2],.075);
 }
 // Station: folded industrial roof on the apparatus bay; archive roof is separate from its greenhouse.
 cover(-97,-80,74,96,7.65,2.1,'saw');
 // Existing west facade is 7.6 m, east facade 3.4 m. The roof must meet both.
 cover(-97,-80,44,74,3.45,4.20,'lean');
 cover(-30,14,-97,-68,6.48,2.3,'vault');
 cover(14,42,-97,-68,10.08,3.4,'greenhouse');
 // Exposed greenhouse trusses above the existing floor and door openings.
 for(let z=-95;z<-69;z+=4){rod(steel,[14.25,10.02,z],[41.75,10.02,z],.10);rod(steel,[14.25,10.02,z],[28,13.25,z],.075);rod(steel,[28,13.25,z],[41.75,10.02,z],.075);rod(steel,[28,10.02,z],[28,13.25,z],.065);for(const q of [-1,1])rod(steel,[28+q*7,10.02,z],[28,13.25,z],.055);}
 // Wall-mounted services, deliberately above traversable areas.
 for(const z of [47,55,63,69]){B(dark,[-83.78,2.67,z],[.12,.21,.55]);for(let i=0;i<4;i++)B(steel,[-83.70,2.61+i*.04,z],[.025,.018,.47]);stats.serviceDetails++;}
 for(const z of [77,83,89,95]){rod(steel,[-96.65,5.9,z],[-80.35,5.9,z],.075);for(const x of [-96.5,-88.5,-80.5])rod(steel,[x,5.9,z],[x,6.95,z],.035);stats.serviceDetails++;}
 return k.finish();
}
export function createM01UrbanArchitecture(T,parent,M,parts,{low=false}={}){
 const k=builder(T,parent,M,low),{steel,dark,stone,B,rod,stats}=k;let selected=0;
 for(const p of parts){if(!p.window||p.broken||p.y<3.6)continue;
  // Preserve every broken opening and ground-floor sightline. External drip caps and metal sill profiles on a subset of intact upper windows.
  if(selected++%3!==0)continue;const along=p.axis==='x',side=p.side||1,y=p.y,lo=y-p.h/2,hi=y+p.h/2;
  if(along){const z=p.z+side*.15;B(stone,[p.x,lo-.055,z],[p.w+.12,.11,.27]);B(dark,[p.x,hi+.07,z],[p.w+.16,.14,.34]);for(const x of [p.x-p.w*.48,p.x+p.w*.48])rod(steel,[x,lo,z],[x,hi,z],.026);}
  else{const x=p.x+side*.15;B(stone,[x,lo-.055,p.z],[.27,.11,p.d+.12]);B(dark,[x,hi+.07,p.z],[.34,.14,p.d+.16]);for(const z of [p.z-p.d*.48,p.z+p.d*.48])rod(steel,[x,lo,z],[x,hi,z],.026);}
  stats.windowFittings++;
 }
 return k.finish();
}

// Real openings in existing facade wall segments, never across an authored door.
// Collision remains the full wall because panes are non-breakable.
export function facadeWindows(o){
 if(o.kind!=='wall'||!['facade','stone'].includes(o.look))return [];
 const along=o.hx>o.hz,fixed=along?o.z:o.x,len=2*(along?o.hx:o.hz);
 const station=o.look==='facade';
 if(station&&!( !along&&(Math.abs(fixed+97)<.01||Math.abs(fixed+80)<.01) || along&&Math.abs(fixed-96)<.01))return [];
 if(!station&&!(along&&Math.abs(fixed+68)<.01||!along&&Math.abs(fixed+30)<.01))return [];
 if(len<3.3)return [];
 const count=Math.max(1,Math.floor(len/(station?4.0:4.5))),step=len/count,windows=[];
 for(let i=0;i<count;i++){
  const u=-len/2+(i+.5)*step,world=(along?o.x:o.z)+u;
  const high=station&&(along||world>74);
  const lo=high?4.65:1.12,hi=high?Math.min(6.75,o.height-.55):Math.min(station?2.65:3.55,o.height-.45);
  if(hi-lo<.85)continue;
  const w=Math.min(station?1.7:2.05,step-1.1);
  if(w<.6)continue;
  windows.push({u,w,lo,hi,arch:station?0:Math.min(w/2,.75),along});
 }
 return windows;
}
export function createM01LifeDetails(T,parent,M,{low=false}={}){
 const k=builder(T,parent,M,low),{steel,dark,stone,paint,glass,roof,B,rod,panel,stats}=k;
 const wood=M.wood||stone,paper=M.paper||stone,white=M.white||stone,led=M.helix||paint;
 // Apparatus-bay truss bracing, beneath the actual folded roof, not a ceiling slab.
 for(const z of [76,81,86,91,95]){
  rod(steel,[-96.85,7.08,z],[-80.15,7.08,z],.11);
  for(let x=-96.6;x<-81;x+=3.9){const X=Math.min(x+3.9,-80.4);rod(steel,[x,7.08,z],[X,7.59,z],.062);rod(steel,[x,7.59,z],[X,7.08,z],.062);}
  for(const x of [-96.7,-88.5,-80.3])rod(steel,[x,7.08,z],[x,7.68,z],.065);
  stats.serviceDetails++;
 }
 // Weatherproof the shared elevation above the six-metre archive wall.
 for(let z=-97;z<-68;z+=2.4){const Z=Math.min(z+2.4,-68);panel(glass,[14,6.44,z],[14,6.44,Z],[14,10.08,Z],[14,10.08,z]);rod(steel,[14,6.44,z],[14,10.08,z],.075);}
 rod(steel,[14,6.48,-97],[14,6.48,-68],.085);rod(steel,[14,10.08,-97],[14,10.08,-68],.085);
 // Gutter and downpipe assemblies; pipes below head height remain immediately against solid walls.
 for(const [x,z1,z2,y] of [[-97.22,44,96,7.5],[-79.80,44,74,3.4],[-79.8,74,96,7.5],[-30.22,-97,-68,6.4],[42.20,-97,-68,10.0]]){
  rod(steel,[x,y,z1],[x,y,z2],.095);
  for(const z of [z1+.45,z2-.45]){rod(dark,[x,y,z],[x,Math.min(2.75,y-.25),z],.065);for(let yy=3;yy<y;yy+=1.4)B(steel,[x,yy,z],[.17,.06,.15]);}
 }
 // Archive entry surround, real segmented stone arch; keep the original automatic door and its clear aperture.
 const cx=6,cy=3.05,cz=-67.77,r=2.18;
 for(let j=0;j<12;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12,A=[cx+Math.cos(a)*r,cy+Math.sin(a)*r,cz],C=[cx+Math.cos(b)*r,cy+Math.sin(b)*r,cz];rod(stone,A,C,.145);}
 for(const q of [-1,1]){B(stone,[cx+q*2.20,1.48,cz],[.27,2.96,.24]);B(stone,[cx+q*2.20,.18,cz],[.39,.36,.32]);}
 // Wall-bound functional objects: ventilation, information boards, notice sheets and cable trays.
 function board(x,y,z,axis='x',w=1.35){const along=axis==='x';B(dark,[x,y,z],along?[w,.73,.05]:[.05,.73,w]);B(wood,[x,y,z+(along?.031:0)],along?[w-.08,.64,.015]:[.015,.64,w-.08]);for(let j=0;j<4;j++){const u=(j-1.5)*w*.21;B(paper,[x+(along?u:.038),y+.04*(j%2),z+(along?.043:u)],along?[w*.16,.37,.012]:[.012,.37,w*.16]);}stats.serviceDetails++;}
 board(-96.79,2.05,54.6,'z',1.3);board(-86.8,2.05,64.17,'x',1.4);board(-23,2.1,-68.2,'x',1.6);board(9.3,2.25,-79.8,'x',1.4);
 // Hall desk lamps and archive book stacks sit inside the previously authored desk envelopes.
 for(const [x,y,z] of [[6,1.14,-74.4],[-27.2,.84,-70],[-4,.86,-81.1],[-12.2,.84,-71.5]]){
  B(dark,[x,y+.025,z],[.20,.05,.17]);rod(steel,[x,y+.05,z],[x,y+.33,z],.017);rod(steel,[x,y+.33,z],[x+.16,y+.38,z],.016);B(dark,[x+.16,y+.38,z],[.21,.06,.13]);B(white,[x+.16,y+.345,z],[.18,.018,.10]);
  for(let j=0;j<3;j++)B(j%2?paper:wood,[x-.28+j*.08,y+.015+j*.021,z+.12],[.19,.025,.13]);
  stats.serviceDetails++;
 }
 // Magenta identity accents, protected strips on solid facade above doors, not fake floating lights.
 for(const [x,y,z] of [[-79.76,4.72,82.8],[-79.76,4.72,89.2],[3.5,3.75,-67.78],[8.5,3.75,-67.78]]){const side=x<-70;B(dark,[x,y,z],side?[.10,.58,.18]:[.18,.58,.10]);B(led,[x+(side?.065:0),y,z+(side?0:.065)],side?[.022,.42,.07]:[.07,.42,.022]);}
 return k.finish();
}
