import {EAST_SERVICE_SHED_IDS,renderEastServiceShed} from './m08-east-corridor.js?v=7';
import {renderQuayViaduct} from './m08-quay-viaduct.js?v=1';
// Fixed art only. No collision, objectives, NPCs or light allocation.
export const JANUS_SKY = './assets/cc0-m08-env/janus-front-orage.webp';
export const JANUS_SKY_FALLBACK = './assets/cc0-m08-env/janus-orage.webp';
const shore = (x,z,halfX,halfZ,height) => Object.freeze({x,z,halfX,halfZ,height});
export const SERVICE_SHEDS = Object.freeze([
  shore(-47,134,22,10,9), shore(9,133,19,12,10), shore(83,141,16,11,8),
  shore(121,48,7,19,11), shore(132,-29,11,14,12), shore(130,-92,12,17,13),
  shore(84,-125,23,10,11), shore(14,-126,17,9,10), shore(-71,-122,23,12,9),
  shore(-127,-56,12,18,8), shore(-130,26,13,16,12),
]);
export const FREIGHT_FRAMES = Object.freeze([
  {x:38,z:112,span:36,height:19},{x:73,z:118,span:32,height:20},
  {x:-14,z:117,span:33,height:17},{x:102,z:-113,span:38,height:18},
  {x:55,z:-153,span:39,height:20},
].map(Object.freeze));

export function installJanusSky(T,scene,loader,result){
  return new Promise(resolve=>{
    const finish=(texture,variant)=>{
      texture.colorSpace=T.SRGBColorSpace;
      texture.mapping=T.EquirectangularReflectionMapping;
      scene.background=texture;
      scene.backgroundIntensity=1;
      result.photoSky=true;result.photoError=false;result.skyVariant=variant;
      resolve();
    };
    const failed=()=>{result.photoError=true;resolve();};
    loader.load(JANUS_SKY,t=>finish(t,'front-orage'),undefined,()=>
      loader.load(JANUS_SKY_FALLBACK,t=>finish(t,'panorama-secours'),undefined,failed));
  });
}

// Upper-wall modules derived from authored wall segments, never from door openings.
export function janusWallBays(obstacles,low){
  const bays=[];
  for(const o of obstacles){
    if(o.kind!=='wall'||o.look==='fence'||o.look==='chamber'||o.look==='glass'||o.height<6)continue;
    const along=o.hx>o.hz, length=2*(along?o.hx:o.hz);
    if(length<4)continue;
    const count=Math.floor(length/(low?4.8:3.6))||1, step=length/count;
    for(let i=0;i<count;i++)bays.push({
      along,index:i,centre:(along?o.x:o.z)+(i+.5-count/2)*step,
      axis:along?o.z:o.x, half:along?o.hz:o.hx, span:step-.32, top:o.height,
      base:o.height>=9?4.2:3.15, panel:o.look==='panel',
    });
  }
  return bays;
}

export const JANUS_TRENCH_DRAINS=Object.freeze([[5,84],[20,88],[34,81],[46,86],[72,79],[90,69],[17,38],[-30,92]].map(Object.freeze));

export function paintJanusDepth({low,obstacles,M,box,quad,piece,floorRect,enhanceEast=false}){
  const bays=janusWallBays(obstacles,low);
  let elements=0, fixtures=0;
  const strip=(...args)=>{elements++;piece(...args)};
  const facet=(...args)=>{elements++;quad(...args)};
  const body=(...args)=>{elements++;box(...args)};
  for(const b of bays){
    for(const side of [-1,1]){
      const face=(material,u,y,w,h,depth=.03,offset=0)=>{
        const fixed=b.axis+side*(b.half+depth/2+offset);
        strip(material,b.along?b.centre+u:fixed,y,b.along?fixed:b.centre+u,b.along?w:depth,h,b.along?depth:w);
      };
      const sideY=Math.min(b.top-1.42,b.base), lip=b.top-.82, w=b.span;
      face(b.panel?M.corrugated:M.concreteDark,0,sideY,w,lip-sideY,.021);
      face(M.plate,0,lip,w+.10,.12,.064);
      face(M.graphite,-w/2+.09,sideY,.12,lip-sideY+.08,.047,.015);
      if(!low)face(M.graphite,w/2-.09,sideY,.12,lip-sideY+.08,.047,.015);
      face(M.dark,0,sideY,w,.12,.045,.009);
      if(b.index%3===0){
        face(M.dark,0,sideY+.34,Math.min(w-.30,1.52),.65,.042,.021);
        for(let j=0;j<4;j+=low?2:1)face(M.steel,0,sideY+.40+j*.14,Math.min(w-.38,1.39),.035,.030,.07);
      }else if(b.index%6===1&&b.top<=12&&b.span>3.1){
        // Frosted maintenance luminaires, set away from door lintels.
        // Emissive lens only; no extra lights or bloom.
        face(M.dark,0,sideY+.68,1.39,.27,.15,.018);
        face(M.steel,0,sideY+.72,1.28,.19,.09,.13);
        face(M.janusUtility,0,sideY+.755,1.13,.098,.025,.21);
        fixtures++;

      }
    }
  }
  // Depot roofs, opaque facades and wire-cut portico shapes. Geometry uses the same
  // quad / solid batches as the rest of the map; no individual meshes to traverse.
  let eastFacades=0;
  for(const shed of SERVICE_SHEDS){
    const {x,z,halfX:a,halfZ:b,height:h}=shed;
    if(enhanceEast&&EAST_SERVICE_SHED_IDS.includes(x+':'+z)&&M.eastDepot){
      eastFacades+=renderEastServiceShed(M,shed,body,facet,strip,low);continue;
    }
    const g=-.21,rise=1.6+a*.11;
    body(M.districtShed,x-a,x+a,g,h,z-b,z+b,{skip:['bottom','top']});
    facet(M.districtRoof,[x-a-.45,h,z+b+.34],[a+.45,rise,0],[0,0,-2*b-.68]);
    facet(M.districtRoof,[x,h+rise,z+b+.34],[a+.45,-rise,0],[0,0,-2*b-.68]);
    // Raised ridge monitor and downturned eave. Full building reads in silhouette.
    body(M.districtTrim,x-.9,x+.9,h+rise-.3,h+rise+.68,z-b*.68,z+b*.68);
    for(const s of [-1,1]){
      body(M.districtTrim,x+s*a-.22,x+s*a+.22,h-.14,h+.09,z-b-.32,z+b+.32);
      for(let j=-Math.floor(b/4);j<=Math.floor(b/4);j++){
        const d=z+j*3.45;
        body(M.districtRoof,x+s*a-.035,x+s*a+.035,h-2.36,h-1.05,d-1.23,d+1.23);
      }
      const c=z+s*b;
      const left=[x-a,h,c], across=[2*a,0,0], ridge=[a,rise,0];
      if(s>0)facet(M.districtShed,left,across,ridge,true);
      else facet(M.districtShed,left,ridge,across,true);
      body(M.districtRoof,x-a-.18,x+a+.18,h-.23,h+.15,c-.26,c+.26);
      for(let j=-1;j<=1;j++){
        const u=x+j*a*.56; body(M.districtTrim,u-1.7,u+1.7,g,3.8,c-.061,c+.061);
      }
    }
  }
  const viaduct=renderQuayViaduct(M,{box,quad,piece,low});
  elements+=viaduct.draw;
  const retained=FREIGHT_FRAMES.filter(f=>f.z<0);
  for(const {x,z,span,height:h} of retained){
    const a=span*.5,y=-.21;
    for(const side of [-1,1]){
      const u=x+side*a;
      body(M.districtTrim,u-.73,u+.73,y,h+.12,z-1.35,z+1.35);
      body(M.districtRoof,u-1.20,u+1.20,y,y+1.15,z-1.82,z+1.82);
      // Triangular knee-braces seen from both directions.
      for(const zn of [-1,1]){
        const v=side*5;
        const p=[u-v,h-.48,z+zn*.93], U=[v,-5.4,0], V=[0,-.55,0];
        if(side*zn<0)facet(M.districtTrim,p,U,V);else facet(M.districtTrim,p,V,U);
      }
    }
    body(M.districtRoof,x-a-1,x+a+1,h-.48,h+.55,z-1.35,z+1.35);
    body(M.districtTrim,x-a,x+a,h-1.23,h-.91,z-1.03,z+1.03);
    body(M.districtTrim,x-a*.31-1.8,x-a*.31+1.8,h-1.95,h-.81,z-1.55,z+1.55);
    body(M.districtTrim,x-a*.31-.12,x-a*.31+.12,h-6.7,h-1.95,z-.12,z+.12);
  }
  // Wet concrete bands on the hardstanding, physically flush, outside floor seams.
  for(const [x,z] of JANUS_TRENCH_DRAINS){
    elements++;floorRect(M.dark,x-1.35,x+1.35,z-.205,z+.205,.009);
    for(let u=-1.24;u<1.26;u+=low?.25:.18){elements++;floorRect(M.grid,x+u,x+u+.061,z-.163,z+.163,.013);}
  }
  return {wallBays:bays.length,sheds:SERVICE_SHEDS.length,eastFacades,frames:retained.length,viaduct,drains:8,fixtures,elements};
}
