import {bevelBox,limb,merge} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';

export const HIDEOUT_BATHROOM_BOUNDS=Object.freeze([4.55,-11.5,10.75,-5]);
export const HIDEOUT_BATHROOM_COLLIDERS=Object.freeze([
 {id:'bath-shower-west',kind:'bath-fixture',x:5.09,z:-9.61,hx:.054,hz:1.26,y:0,height:2.24},
 {id:'bath-shower-east',kind:'bath-fixture',x:7.11,z:-9.63,hx:.055,hz:1.25,y:0,height:2.22},
 {id:'bath-shower-front',kind:'bath-fixture',x:5.30,z:-8.38,hx:.212,hz:.048,y:0,height:2.20},
 {id:'bath-vanity',kind:'bath-fixture',x:8.21,z:-10.69,hx:.909,hz:.335,y:0,height:1.05},
 {id:'bath-toilet',kind:'bath-fixture',x:9.94,z:-9.28,hx:.275,hz:.46,y:0,height:.85},
 {id:'bath-toilet-screen',kind:'bath-fixture',x:9.19,z:-9.14,hx:.059,hz:1.04,y:0,height:1.78},
].map(Object.freeze));

const legacyFixtures=[
 // x min/max, z min/max, y min/max. These windows match the four baked props,
 // not full material groups: the rest of the apartment shares these materials.
 [5.55,6.96,-10.25,-8.56,-.01,2.38], // shower and rails
 [7.90,9.41,-10.87,-9.84,-.01,1.30], // sink and faucet
 [8.02,9.30,-11.17,-10.94,.974,2.22], // mirror, overlapping original frame, and lamp
 [9.58,10.44,-10.32,-9.14,-.01,1.25], // WC
 [8.03,8.58,-9.66,-9.53,.50,1.29], // loose towel/rail
];
const oldMaterials=new Set(['Acier patiné','Métal brossé','Cadres anthracite','Peinture médicale','Verre','Miroir poli','Néon blanc','Néon bleu','Tissu rose']);
const inside=(xyz,box)=>xyz[0]>box[0]&&xyz[0]<box[1]&&xyz[2]>box[2]&&xyz[2]<box[3]&&xyz[1]>box[4]&&xyz[1]<box[5];
export function replaceHideoutBathroom(primitives,layout){
 let removedTriangles=0;
 for(const {material,geometry} of primitives){
  const pos=geometry.getAttribute('position'),index=geometry.index?.array;
  if(!index||!pos)continue;
  const windows=oldMaterials.has(material)?[...legacyFixtures]:[];
  if(material==='Peinture médicale')windows.push([4.99,10.61,-10.82,-5.18,-.01,.082]);
  if(material==='Néon rose')windows.push([5.08,10.52,-10.72,-10.64,2.69,2.76]);
  if(material==='Tissu rose')windows.push([9.64,10.75,-11.002,-10.961,1.98,4.52]);
  if(material==='Néon blanc')windows.push([9.72,10.68,-10.961,-10.931,2.95,4.45]);
  if(!windows.length)continue;
  const keep=[];
  for(let i=0;i<index.length;i+=3){
   const points=[index[i],index[i+1],index[i+2]].map(j=>[pos.getX(j),pos.getY(j),pos.getZ(j)]);
   if(windows.some(box=>points.every(p=>inside(p,box))))removedTriangles++;
   else keep.push(index[i],index[i+1],index[i+2]);
  }
  if(keep.length!==index.length)geometry.setIndex(keep);
 }
 const n=layout.colliders.length;
 layout.colliders=layout.colliders.filter(c=>c.kind!=='Salle de bain'&&c.kind!=='cuvette WC'&&!HIDEOUT_BATHROOM_COLLIDERS.some(b=>b.id===c.id));
 const removedColliders=n-layout.colliders.length;
 layout.colliders.push(...HIDEOUT_BATHROOM_COLLIDERS.map(c=>({...c})));
 return {removedTriangles,removedColliders};
}

export function createHideoutBathroom(T,materials,{low=false}={}){
 const root=new T.Group();root.name='Appartement / salle d’eau rénovée';
 const own=[],geo=[],groups=new Map();
 function material(name,color,roughness=.68,metalness=.1,more={}){
  const m=new T.MeshStandardMaterial({name:'AEGIS bain / '+name,color,roughness,metalness,...more});own.push(m);return m;
 }
 const source=(name,normal=true)=>{const m=materials.get(name);return {map:m?.map??null,roughnessMap:m?.roughnessMap??null,normalMap:normal&&!low?m?.normalMap??null:null,normalScale:new T.Vector2(.29,.29)};};
 const slate=material('ardoise sèche',0x69787b,.91,.01,source('Béton sombre'));
 const dense=material('mosaïque mouillée',0x577d80,.78,.015,source('Peinture médicale'));
 const grout=material('joints d’étanchéité',0x2d3e40,.98,0);
 const porcelain=material('porcelaine émaillée',0xe8e5d7,.28,.035);
 const terracotta=material('bande de céramique',0xb47c63,.73,.02);
 const wood=material('chêne thermotraité',0x795341,.70,.025);
 const bronze=material('bronze brossé',0xac8d61,.44,.74);
 const graphite=material('coque graphite',0x253635,.72,.28);
 const textile=material('toile sèche',0xa2c2bd,.98,0,source('Tissu neutre',false));
 const privacy=material('verre strié satiné',0x6a9694,.44,.30);
 const frost=material('vitrage douche',0x6bb2b8,.33,.06,{transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
 const mirror=material('miroir et patine',0xdae2e2,.082,1,{envMapIntensity:1.30});
 // Reuse the room palette for mobile rather than four new batches.
 const brushedSeal=bronze,hotLine=terracotta,coldLine=dense;
 const light=new T.MeshBasicMaterial({name:'AEGIS bain / diffuseurs opales',color:0xffe6c6,toneMapped:false});own.push(light);
 const tapGreen=light;
 const append=(m,g,x=0,y=0,z=0)=>{g.translate(x,y,z);if(!groups.has(m))groups.set(m,[]);groups.get(m).push(g);};
 const block=(m,x,y,z,w,h,d,r=.02)=>append(m,Math.min(w,h,d)<(low?.060:.036)?new T.BoxGeometry(w,h,d).toNonIndexed():bevelBox(w,h,d,r,1),x,y,z);
 const bolt=(m,x,y,z,r,h,axis='y')=>{const g=new T.CylinderGeometry(r,r,h,low?(r<.07?6:10):16);if(axis==='z')g.rotateX(Math.PI/2);if(axis==='x')g.rotateZ(Math.PI/2);append(m,g,x,y,z);};
 const rod=(m,a,b,r)=>append(m,limb(a,b,r,r,low?5:8));
 const hose=(m,p,r,bellows=0)=>append(m,domesticLine(T,p,r,{low,bellows}));
 const curve=(m,points,r)=>{for(let i=1;i<points.length;i++)rod(m,points[i-1],points[i],r);};
 const oval=(m,x,y,z,rx,ry,rz)=>append(m,new T.SphereGeometry(1,low?12:24,low?7:12).scale(rx,ry,rz),x,y,z);
 // Rim and inner return form a real concave vessel, not a hollow-looking decal.
 function bowl(x,y,z,rx,rz,rim,h,outer=porcelain){
  const g=new T.BufferGeometry(),n=low?20:36,p=[],uv=[],ix=[];
  const profile=[[.70,-h],[.96,-h*.64],[1,-.027],[.99,0],[.92,0],[.80,-.037],[.56,-h*.565],[.19,-h*.71]];
  for(let j=0;j<profile.length;j++){
   const [r,yy]=profile[j];for(let i=0;i<=n;i++){const a=i*6.28318530718/n;p.push(Math.cos(a)*rx*r,yy,Math.sin(a)*rz*r);uv.push(i/n,j/(profile.length-1));}
  }
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,b,b+1,a+1);}
  g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  // Closing disk shows a metal drain near the bottom of the inner basin.
  append(outer,g,x,y,z);oval(outer,x,y-h*.728,z,rx*.199,.009,rz*.199);bolt(rim,x,y-h*.667,z,.033,.007);
 }
 function floorTiles(m,bounds,y,pitch,gap){
  const [x0,z0,x1,z1]=bounds,g=new T.BufferGeometry(),p=[],uv=[],ix=[];
  const nx=Math.ceil((x1-x0)/pitch),nz=Math.ceil((z1-z0)/pitch),w=(x1-x0)/nx,d=(z1-z0)/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const xa=x0+i*w+gap,za=z0+j*d+gap,xb=xa+w-gap*2,zb=za+d-gap*2,a=p.length/3;
   for(const [x,z]of [[xa,za],[xa,zb],[xb,zb],[xb,za]]){p.push(x,y,z);uv.push(x/2,-z/2);}
   ix.push(a,a+1,a+2,a,a+2,a+3);
  }
  g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();append(m,g);
 }
 // Lay two metrically separate finishes over the retained apartment deck.
 const wet=[5.095,-10.92,7.105,-8.39];
 block(grout,7.651,.028,-8.10,6.132,.010,6.134);
 for(const rect of [[4.582,-11.158,10.716,wet[1]],[4.582,wet[3],10.716,-5.046],[4.582,wet[1],wet[0],wet[3]],[wet[2],wet[1],10.716,wet[3]]])floorTiles(slate,rect,.036,.61,.006);
 floorTiles(dense,wet,.038,.255,.005);
 block(bronze,6.10,.046,-8.406,2.02,.022,.053);
 for(const x of [5.13,7.078])block(graphite,x,.042,-9.655,.028,.018,2.45);
 // Physical low-profile drain, return sills and anti-splash glass members.
 block(graphite,6.10,.041,-9.95,1.20,.016,.111);
 for(let i=0;i<12;i++)block(bronze,5.55+i*.100,.052,-9.95,.069,.009,.066);
 for(const x of [5.09,7.11]){
  for(const z of [-10.84,-8.39])block(bronze,x,1.125,z,.095,2.23,.085);
  for(const y of [.088,2.21])block(bronze,x,y,-9.61,.087,.047,2.45);
  block(frost,x,1.14,-9.61,.031,2.10,2.37);
 }
 for(const x of [5.09,5.51])block(bronze,x,1.11,-8.38,.054,2.16,.082);
 for(const y of [.087,2.16])block(bronze,5.30,y,-8.38,.42,.045,.070);
 block(frost,5.30,1.13,-8.38,.397,2.058,.026);
 const x=6.12,z=-10.89;
 block(terracotta,x,1.49,-11.134,1.29,1.94,.057);
 rod(bronze,[x,.97,z],[x,2.33,z],.024);
 curve(bronze,[[x,2.33,z],[x,2.37,z+.10],[x,2.37,z+.36]],.024);
 bolt(bronze,x,2.341,z+.37,.192,.032);
 bolt(graphite,x,2.318,z+.37,.165,.016);
 for(const i of [-2,-1,0,1,2])for(const j of [-2,-1,0,1,2])if(i*i+j*j<=6)bolt(bronze,x+i*.062,2.304,z+.37+j*.060,.007,.008);
 for(const dx of [-.205,.205]){bolt(bronze,x+dx,1.062,z+.026,.063,.040,'z');bolt(graphite,x+dx,1.062,z+.061,.043,.045,'z');}
 // Mixer outlet, hanging U, metal ends and a seated handheld shower head.
 bolt(bronze,x+.205,1.019,z+.077,.037,.087);
 bolt(graphite,x+.205,.977,z+.077,.024,.038);
 hose(brushedSeal,[[x+.205,.96,z+.077],[x+.228,.79,z+.132],[x+.35,.61,z+.178],
  [x+.53,.60,z+.17],[x+.66,.74,z+.136],[x+.67,1.06,z+.112],[x+.60,1.44,z+.103]],.018,.034);
 bolt(bronze,x+.60,1.447,z+.103,.032,.064);
 bolt(graphite,x+.60,1.47,z+.103,.026,.046);
 rod(bronze,[x+.60,1.47,z+.103],[x+.55,1.699,z+.086],.033);
 bolt(bronze,x+.55,1.714,z+.115,.065,.037,'z');
 bolt(graphite,x+.55,1.715,z+.141,.048,.019,'z');
 for(let i=0;i<6;i++)bolt(brushedSeal,x+.55+.029*Math.cos(i*Math.PI/3),1.715+.029*Math.sin(i*Math.PI/3),z+.155,.006,.014,'z');
 block(bronze,x+.555,1.615,z+.048,.101,.105,.069,.015);
 block(graphite,x+.555,1.614,z+.090,.077,.049,.051,.011);
 // Wall shelf contains two distinct dispenser silhouettes.
 block(graphite,6.62,1.265,-10.99,.51,.035,.28);
 for(const [bx,h,c] of [[6.50,.17,porcelain],[6.72,.22,graphite]]){
  bolt(c,bx,1.286+h*.5,-10.925,.060,h);bolt(bronze,bx,1.295+h,-10.925,.037,.024);
  rod(bronze,[bx,1.31+h,-10.926],[bx,1.31+h,-10.874],.012);
 }
 // Dedicated service plate over the tiled wall; separate folded edges, controls
 // and little shelf in the wet zone, all inside the existing shower footprint.
 block(terracotta,5.51,1.58,-11.096,.63,1.28,.046,.017);
 block(graphite,5.54,1.51,-11.066,.53,.49,.038,.020);
 block(bronze,5.54,1.512,-11.039,.475,.411,.026,.016);
 block(graphite,5.54,1.512,-11.021,.390,.334,.010);
 block(porcelain,5.54,1.343,-10.984,.44,.036,.089,.006);
 for(const j of [-1,1]){
  bolt(bronze,5.54+j*.089,1.554,-11.009,.030,.021,'z');
  bolt(graphite,5.54+j*.089,1.554,-10.994,.019,.012,'z');
  block(privacy,5.54+j*.071,1.616,-11.010,.084,.013,.008);
 }
 block(graphite,5.54,1.923,-11.03,.403,.108,.054,.013);
 for(let i=0;i<5;i++)block(terracotta,5.392+i*.074,1.924,-10.999,.050,.020,.012);
 // Vanity case, distinct drawer faces and a real smooth vessel and faucet.
 for(const x of [7.40,9.02])for(const z of [-10.91,-10.46])block(graphite,x,.134,z,.088,.24,.085);
 // The left bay is genuinely open under the bowl. Retain the right-hand
 // drawers and tabletop; all service parts remain within the vanity collider.
 block(wood,8.21,.218,-10.692,1.78,.082,.625,.020);
 block(wood,8.21,.818,-10.692,1.78,.073,.64,.021);
 block(graphite,8.21,.510,-10.963,1.76,.566,.054,.012);
 for(const vx of [7.346,8.49,9.073])block(wood,vx,.519,-10.688,.056,.589,.615,.012);
 block(wood,8.775,.500,-10.70,.537,.564,.58,.020);
 block(porcelain,8.21,.88,-10.68,1.818,.086,.67,.042);
 for(const y of [.416,.663]){
  block(wood,8.775,y,-10.361,.52,.210,.046,.017);
  rod(bronze,[8.615,y+.045,-10.326],[8.93,y+.045,-10.326],.012);
 }
 block(graphite,7.925,.792,-10.364,1.056,.066,.042,.012);
 block(light,7.934,.770,-10.379,.81,.012,.014);
 for(const vx of [7.42,8.446])for(const yy of [.27,.744])bolt(bronze,vx,yy,-10.374,.012,.017,'z');
 // Trap and tee: pipes mate to the basin and to the rear manifold.
 hose(graphite,[[8.15,.84,-10.64],[8.15,.66,-10.64],[8.15,.466,-10.64],[8.04,.389,-10.66],
  [7.94,.468,-10.70],[7.94,.576,-10.76],[7.94,.576,-10.957]],.046);
 bolt(bronze,8.15,.797,-10.64,.061,.053);
 bolt(bronze,7.94,.576,-10.907,.064,.043,'z');
 block(bronze,7.70,.63,-10.896,.49,.13,.078,.016);
 for(const [j,m] of [[-1,coldLine],[1,hotLine]]){
  const px=7.70+j*.11;
  bolt(bronze,px,.638,-10.826,.032,.103,'z');
  bolt(m,px,.638,-10.766,.022,.035,'z');
  hose(m,[[px,.638,-10.755],[px,.512,-10.674],[px+.08,.442,-10.668],
   [px+.173,.51,-10.676],[px+.237,.72,-10.686],[px+.318,.837,-10.728]],.013,.044);
  bolt(brushedSeal,px+.318,.829,-10.728,.026,.045);
 }
 // Two changeable cartridges, retaining band, regulator and its status lamp.
 block(graphite,7.625,.525,-10.756,.327,.072,.260,.016);
 for(const [j,m] of [[-1,coldLine],[1,porcelain]]){
  const px=7.625+j*.092;
  bolt(m,px,.387,-10.655,.061,.231);
  bolt(bronze,px,.507,-10.655,.069,.063);
  bolt(graphite,px,.275,-10.655,.048,.023);
  bolt(brushedSeal,px,.431,-10.655,.062,.025);
 }
 block(wood,7.626,.409,-10.559,.239,.052,.025);
 bolt(tapGreen,7.624,.524,-10.619,.020,.013,'z');
 bowl(8.15,1.046,-10.64,.49,.269,bronze,.135);
 curve(bronze,[[8.61,.927,-10.80],[8.61,1.218,-10.80],[8.52,1.253,-10.75],[8.39,1.219,-10.69]],.024);
 for(const x of [8.65,8.79])bolt(bronze,x,.919,-10.85,.039,.037);
 for(const [x,z,h]of [[7.57,-10.72,.137],[7.74,-10.78,.187]]){bolt(graphite,x,.928+h*.46,z,.065,h);bolt(bronze,x,.913+h,z,.046,.026);}
 // Polished mirror has a dedicated bevel and paired diffusers.
 block(bronze,8.21,1.71,-11.132,1.65,1.20,.082,.043);
 block(mirror,8.21,1.71,-11.079,1.54,1.09,.025,.025);
 for(const x of [7.36,9.06]){
  block(graphite,x,1.78,-11.083,.081,.93,.107,.019);block(light,x,1.78,-11.016,.046,.819,.029);
 }
 for(const x of [5.68,8.85]){
  block(graphite,x,2.61,-10.06,1.32,.081,.115,.029);block(light,x,2.561,-10.06,1.24,.037,.079);
  for(const side of [-1,1])rod(graphite,[x+side*.49,2.63,-10.06],[x+side*.49,2.74,-10.06],.020);
 }
 // East privacy return, real curved WC, flush button and wall-mounted roll.
 for(const z of [-10.15,-8.13])block(bronze,9.19,.88,z,.079,1.73,.083);
 block(privacy,9.19,.898,-9.14,.043,1.67,2.01);
 for(let i=0;i<15;i++)block(graphite,9.158,.89,-10.07+i*.132,.011,1.59,.015);
 for(const y of [.077,1.736])block(bronze,9.19,y,-9.14,.081,.063,2.06);
 const tx=9.94,tz=-9.28;
 oval(porcelain,tx,.217,tz,.228,.217,.34);
 bowl(tx,.462,tz+.09,.267,.345,bronze,.141);
 block(porcelain,tx,.636,tz-.302,.52,.414,.32,.060);
 bolt(bronze,tx,.852,tz-.302,.04,.022);
 rod(bronze,[10.70,.80,-8.84],[10.49,.80,-8.84],.019);
 bolt(porcelain,10.51,.80,-8.84,.084,.144,'x');
 // Wall-mounted towel shelf; hanging textile is formed into separate folds.
 block(wood,10.63,1.41,-7.72,.22,.051,.77,.024);
 for(const z of [-8.04,-7.42])rod(bronze,[10.66,1.29,z],[10.54,1.41,z],.022);
 rod(bronze,[10.51,1.28,-8.04],[10.51,1.28,-7.42],.018);
 for(let i=0;i<7;i++)block(textile,10.506+(i%2?.014:0),1.052,-7.98+i*.069,.039,.413,.085,.013);
 // Paler wall-cladding avoids painting over the physical passage.
 for(const x of [5.37,6.85,7.97,9.19,10.25])block(graphite,x,.092,-11.164,.95,.132,.024);
 for(const [m,source]of groups){
  const g=merge(source);for(const q of source)q.dispose();geo.push(g);
  const mesh=new T.Mesh(g,m);mesh.name=m.name;mesh.receiveShadow=!low;root.add(mesh);
 }
 groups.clear();
 const local=new T.PointLight(0xffddbe,0,6,2);local.name='AEGIS bain / lumière de travail';local.position.set(7.85,2.38,-9.19);root.add(local);
 let disposed=false;
 const snapshot=()=>({version:1,showerServicePlate:true,serviceBay:true,hoseRuns:4,filterCartridges:2,washbasins:1,showers:1,privacyScreens:1,floorFinishes:['ardoise sèche','mosaïque mouillée'],triangles:geo.reduce((a,g)=>a+g.attributes.position.count/3,0)});
 function update(player){
  const y=player?.elevation??player?.y;
  const near=player&&Math.abs(y??99)<1.50&&player.x>4.35&&player.x<10.95&&player.z>-11.5&&player.z<-4.9;
  local.intensity=near?(low?14:22):0;
 }
 return {root,snapshot,update,dispose(){if(disposed)return;disposed=true;root.removeFromParent();for(const g of geo)g.dispose();for(const m of own)m.dispose();}};
}
