import {buildHangarEnvelope} from './m16-hangar-envelope.js?v=baie-1';
import {pavementTone} from './aegis-pavement.js?v=vent-1';
import {renderM16ExitHandoff} from './m16-exit-handoff-art.js?v=1';
import {EVAC_LINK,EVAC_FRONT,EVAC_PAD as P} from './m16-evac-plan.js?v=m16-sans-pancartes-1';
import {renderM16EvacAircraft} from './m16-evac-aircraft.js?v=m16-sans-pancartes-1';
import {attachWaterFilms} from './water-films.js?v=pw-water-2';

export function renderM16Evac(T,{root,mats,box,beam,light,mesh,mounted,compact,webgpu,groundHeight}){
 const owned=[],keep=m=>(owned.push(m),m);
 const B=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 for(const [a,b,n,metal,rough] of [
  ['evacCoffre','concrete',0xb7b9b3,.04,.89],
  ['evacMetal','steel',0x9ca5ab,.25,.72],
  ['evacDark','dark',0x69767b,.16,.87],
  ['evacOlive','steel',0x909284,.16,.85],
 ]){
  const m=keep(mats[b].clone());m.color.setHex(n);m.metalness=metal;m.roughness=rough;mats[a]=m;
 }
 for(const p of EVAC_LINK){
  if(p.kind==='roof'){
   B('evacCoffre',p.x,p.y+p.h/2,p.z,p.w,p.h,p.d);
   for(const s of [-1,1])B('evacMetal',p.x+s*p.w*.473,p.y+.135,p.z,.26,.33,p.d);
  }else{
   B('evacDark',p.x,p.y+p.h/2,p.z,p.w,p.h,p.d);
   B('evacCoffre',p.x,12.24,p.z,p.w+.13,.45,p.d+.19);
   B('evacMetal',p.x,16.59,p.z,p.w+.067,.19,p.d+.12);
  }
 }
 for(const [i,z] of [45.16,50.75,56.74].entries()){
  B('evacDark',105,16.56,z,10.81,.32,.294);
  for(const s of [-1,1]){
   const x=105+s*5.07;
   beam([x,15.51,z],[105+s*3.86,16.57,z],.096,'evacMetal');
  }
  B('evacMetal',105,16.31,z,.46,.24,1.63);
  B(i===0?'blue':'warm',105,16.157,z,.18,.043,1.32);
  light(105,16.04,z,i===0?0xafdcff:0xffd5a5,72,10.8);
 }
 for(const s of [-1,1]){
  const x=105+s*3.73;
  for(const z of [60.2,68.7,77.0,83.8]){
   B('evacDark',x,12.19,z,.27,.39,.27);
   B('evacMetal',x,12.404,z,.31,.095,.34);
   B('blue',x,12.393,z-.176,.15,.046,.032);
  }
 }
 for(const p of EVAC_FRONT){
  const color=p.kind==='cargo'?'evacDark':'evacCoffre';
  B(color,p.x,p.y+p.h/2,p.z,p.w,p.h,p.d);
  if(p.kind==='cargo'){
   for(const s of [-1,1]){
    B('evacMetal',p.x+s*p.w*.402,p.y+p.h*.50,p.z,.128,p.h*.901,p.d+.057);
    B('evacDark',p.x+s*p.w*.432,p.y+.106,p.z,.196,.19,p.d+.031);
   }
   B('evacOlive',p.x,p.y+p.h*.84,p.z,p.w+.043,.098,p.d+.11);
   B('evacMetal',p.x,p.y+p.h*.49,p.z-p.d*.501,.25,.139,.04);
  }
 }
 const envelope=buildHangarEnvelope(T,{box,beam,mesh,light,mats,compact});
 for(const x of [154.43,157.52,160.53,163.44]){
  B('evacDark',x,17.707,108.70,.22,.29,10.14);
  for(const z of [105.15,112.21]){
   B('evacMetal',x,17.37,z,1.51,.21,.35);
   B('warm',x,17.231,z,1.21,.041,.197);
  }
  light(x,17.12,108.71,0xffd4a0,90,10.3);
 }
 for(const z of [103.64,113.80]){
  B('evacDark',159.72,12.23,z,10.84,.43,.25);
  for(const x of [155.73,158.47,161.19,164.07]){
   B('evacMetal',x,14.79,z,.17,5.52,.23);B('evacDark',x,12.24,z,.34,.47,.45);
  }
  B('evacMetal',159.7,15.65,z,10.67,.17,.28);
 }
 // The back wall is not a blank rectangle: a recessed side door, racks and stacked service hardware face the opening.
 for(const z of [103.9,106.34,110.81,113.19]){
  B('evacMetal',164.88,14.63,z,.172,5.16,.22);
  B('evacDark',164.89,12.25,z,.291,.46,.39);
 }
 B('evacDark',165.03,13.71,108.51,.123,3.46,2.62);
 B('evacMetal',164.942,13.62,108.49,.083,3.19,2.24);
 for(const z of [107.38,109.63]){
  B('evacDark',164.87,13.48,z,.12,3,.105);
  B('evacMetal',164.80,13.83,z,.07,.45,.122);
 }
 B('evacDark',164.88,13.53,108.48,.06,3.01,.058);
 B('warm',164.801,15.46,108.54,.054,.083,1.79);
 for(const z of [104.41,105.20,106.08,111.2,112.12,112.86]){
  B('evacDark',163.92,13.02,z,.089,2.04,.067);
  B('evacDark',164.61,13.02,z,.089,2.04,.067);
 }
 for(const z of [105.31,112.10])for(const y of [12.42,13.14,13.95]){
  B('evacMetal',164.29,y,z,.71,.083,2.26);
  for(const s of [-1,1])B('evacOlive',164.42,y+.20,z+s*.53,.46,.31,.76);
 }
 for(const z of [106.9,109.98]){
  B('evacDark',164.90,15.84,z,.141,.49,.59);
  for(let i=0;i<5;i++)B('evacMetal',164.845,15.69+i*.062,z,.035,.02,.47);
 }
 const dish=mesh(keep(new T.SphereGeometry(.83,compact?12:22,10,0,Math.PI*2,0,Math.PI*.45)),mats.hangarMetal,157.40,20.28,104.66);
 dish.rotation.x=-1.05;dish.rotation.z=.43;dish.scale.y=.39;
 beam([157.4,18.86,104.66],[157.4,20.30,104.66],.145,'hangarFrame');
 B('hangarRock',157.4,18.96,104.66,.86,.27,.68);
 for(const side of [-1,1]){
  beam([157.4+side*.36,19.03,104.66],[157.4,19.57,104.66],.060,'hangarMetal');
 }
 const mast=[163.22,112.92];
 B('hangarRock',mast[0],19.00,mast[1],1.22,.42,.90);
 beam([mast[0],19.04,mast[1]],[mast[0],22.32,mast[1]],.128,'hangarFrame');
 for(const s of [-1,1]){
  beam([mast[0]+s*.43,19.20,mast[1]-s*.29],[mast[0],21.33,mast[1]],.054,'hangarMetal');
  B('hangarMetal',mast[0]+s*.31,21.60,mast[1],.474,.062,.10);
 }
 B('hangarRed',mast[0],22.36,mast[1],.193,.081,.174);
 const random=(()=>{let s=1629;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);})();
 function texture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const a=keep(new T.CanvasTexture(c));a.colorSpace=T.SRGBColorSpace;a.anisotropy=compact?2:6;return a;
 }
 // The original building identifier is painted on the concrete, not a directional board.
 const inkRandom=(()=>{let s=1671;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);})();
 const mark=texture(440,384,(c,w,h)=>{
  c.scale(w/440,h/384);
  c.fillStyle='#dedbd4';c.beginPath();c.moveTo(91,178);c.lineTo(220,25);c.lineTo(349,178);
  c.lineTo(295,178);c.lineTo(220,88);c.lineTo(145,178);c.closePath();c.fill();
  c.fillStyle='#ad6a85';c.beginPath();c.moveTo(194,156);c.lineTo(262,156);c.lineTo(278,172);c.lineTo(182,172);c.closePath();c.fill();
  c.fillStyle='#dedbd4';c.font='800 79px sans-serif';c.textAlign='center';c.fillText('AEGIS',220,260);
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<1300;i++){
   c.globalAlpha=.10+inkRandom()*.42;
   c.fillRect(inkRandom()*440,inkRandom()*384,.3+inkRandom()*1.7,.33+inkRandom()*4);
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
 });
 const plate=keep(new T.MeshStandardMaterial({map:mark,transparent:true,opacity:.91,alphaTest:.16,depthWrite:false,roughness:.94,metalness:.015,emissive:0x384759,emissiveIntensity:.23}));
 const billboard=mesh(keep(new T.PlaneGeometry(5.47,4.76)),plate,152.578,15.46,98.61);billboard.rotation.y=-Math.PI*.5;billboard.receiveShadow=true;billboard.userData.noWorldShadow=true;billboard.name='AEGIS / emblème peint sur béton';
 // Keep the accepted paving and reflection artwork on its original random stream.
 for(let i=0;i<895*4;i++)random();
 const paving=texture(compact?640:1016,compact?490:780,(c,w,h)=>{
  const left=117.4,right=158.8,a=92.12,b=132.73,fx=x=>(x-left)/(right-left)*w,fz=z=>(z-a)/(b-a)*h;
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#686d74');g.addColorStop(.52,'#575d62');g.addColorStop(1,'#656567');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<13000;i++){
   const k=random()>.35?33:216;c.fillStyle='rgba('+k+','+k+','+k+','+(.04+random()*.13)+')';
   c.fillRect(random()*w,random()*h,.65+random()*2,.4+random()*2);
  }
  // Imperfect repair lips, runoff and fine cracks rather than regular slabs.
  for(const [x,z,r,d,rot,alpha] of [
   [120.4,101.2,2.4,4.7,-.31,.27],[148.6,119.7,4.4,2.8,.18,.28],
   [129.8,120.8,3.8,1.3,-.56,.26],[154.2,109,3.3,4.0,.29,.26],
   [137.2,97.7,4.9,1.46,.12,.19],[119.3,126.1,2.1,3.7,.34,.23],
  ]){
   c.save();c.translate(fx(x),fz(z));c.rotate(rot);c.scale(r*w/41.4,d*h/40.61);
   const patch=c.createRadialGradient(0,0,.1,0,0,1.18);patch.addColorStop(0,'rgba(15,24,31,'+alpha+')');patch.addColorStop(1,'rgba(22,28,34,0)');c.fillStyle=patch;c.beginPath();
   for(let j=0;j<=31;j++){const a=j*Math.PI/15.5,k=.91+.105*Math.cos(a*3+rot)+.07*Math.sin(a*7);j?c.lineTo(Math.cos(a)*k,Math.sin(a)*k):c.moveTo(k,0);}
   c.fill();c.restore();
  }
  for(const [x,z,dx,dz] of [[121.4,128.8,4.7,-1.7],[142.4,96.7,2.4,1.34],[153.4,115.9,-4.8,2.45]]){
   c.beginPath();c.moveTo(fx(x),fz(z));c.strokeStyle='#363a3c95';c.lineWidth=.85;
   for(let j=1;j<=9;j++)c.lineTo(fx(x+dx*j/9+(random()-.5)*.24),fz(z+dz*j/9+(random()-.5)*.27));
   c.stroke();
  }
  c.strokeStyle='#e7ae56';c.lineWidth=6.9;c.beginPath();
  const r=P.r;
  for(let i=0;i<=8;i++){const a=i/8*2*Math.PI+Math.PI/8,x=fx(P.x+Math.cos(a)*r),z=fz(P.z+Math.sin(a)*r);i?c.lineTo(x,z):c.moveTo(x,z);}
  c.stroke();c.fillStyle='#c9ccc5';
  for(const x of [P.x-2.0,P.x+1.23])c.fillRect(fx(x),fz(P.z-2.17),w*.0185,h*.107);
  c.fillRect(fx(P.x-2.0),fz(P.z-.36),w*.0966,h*.022);
  for(let j=0;j<190;j++){c.fillStyle=j%3?'#3c474937':'#c3aea832';c.fillRect(random()*w,random()*h,2.1+random()*7.2,.7+random()*4);}
  const raw=c.getImageData(0,0,w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=Math.min(1,x/15,(w-x-1)/17,y/18,(h-y-1)/18);const i=(y*w+x)*4,t=pavementTone(left+(right-left)*x/w,a+(b-a)*y/h);
   for(let j=0;j<3;j++)raw.data[i+j]*=t;
   raw.data[i+3]=255*Math.max(0,k);
  }
  c.putImageData(raw,0,0);
 });
 const ground=keep(new T.MeshStandardMaterial({map:paving,bumpMap:paving,bumpScale:.023,roughness:.86,metalness:.026,transparent:true,opacity:.99,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 const pavement=mesh(keep(new T.PlaneGeometry(41.4,40.61)),ground,138.1,12.063,112.425);pavement.rotation.x=-Math.PI/2;pavement.receiveShadow=true;pavement.renderOrder=1;
 const ring=[];
 for(let i=0;i<16;i++){
  const a=i/16*2*Math.PI,x=P.x+Math.cos(a)*10.89,z=P.z+Math.sin(a)*10.89;
  B('evacDark',x,12.127,z,.44,.227,.39);
  B('evacMetal',x,12.263,z,.52,.081,.43);
  B('red',x,12.228,z-.207,.31,.11,.050);
  B('warm',x,12.226,z+.207,.21,.056,.031);
  ring.push({x,z});
 }
 for(const x of [123.59,145.71])for(const z of [95.12,126.43]){
  B('evacCoffre',x,12.217,z,.45,.43,.42);B('evacMetal',x,12.44,z,.614,.09,.55);
  B('red',x,12.37,z-.29,.268,.122,.034);
 }
 const glints=texture(compact?544:800,compact?416:615,(c,w,h)=>{
  const x=a=>(a-117.4)/41.4*w,z=a=>(a-92.12)/40.61*h;
  for(const p of ring){
   for(let i=0;i<33;i++){
    const u=(random()-.5),v=random(),q=.13+v*.74;c.globalAlpha=(1-v)*(.08+random()*.36);c.fillStyle='#ff4878';
    c.fillRect(x(p.x+u*q),z(p.z+v*1.72),w*(.003+random()*.011),h*(.002+random()*.005));
   }
  }
  for(let i=0;i<120;i++){
   const xx=151+(random()-.5)*4,zz=108.65+(random()-.5)*8;c.globalAlpha=.07+random()*.24;c.fillStyle='#ffc286';c.fillRect(x(xx),z(zz),w*(.003+random()*.012),h*.0033);
  }
 });
 const refl=keep(new T.MeshBasicMaterial({map:glints,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.97}));
 const sheen=mesh(keep(new T.PlaneGeometry(41.4,40.61)),refl,138.1,12.069,112.425);sheen.rotation.x=-Math.PI/2;sheen.renderOrder=3;sheen.userData.noWorldShadow=true;
 const wet=attachWaterFilms(T,root,{webgpu,low:compact,tone:0x33404c,sky:0x9aabc1,lightColor:0xe9aa9f,flow:.12,opacity:.39,exposure:.30,name:'N16 / flaques de l’aire AEGIS',sites:[
  {x:126.98,z:106.02,rx:1.04,rz:.46},{x:133.6,z:99.67,rx:1.69,rz:.62},{x:138.5,z:99.92,rx:1.23,rz:.53},
  {x:128.97,z:117.9,rx:1.89,rz:.52},{x:142.05,z:113.96,rx:1.27,rz:.67},{x:148.73,z:109.79,rx:1.91,rz:.67},
  {x:150.1,z:103.44,rx:1.59,rz:.64},{x:147.71,z:121.82,rx:1.78,rz:.76},{x:152.31,z:115.51,rx:1.51,rz:.45},
  {x:125.7,z:122.13,rx:1.57,rz:.85},{x:136.51,z:124.1,rx:1.22,rz:.61},{x:129.03,z:111.4,rx:1.7,rz:.64},
 ].map((site,i)=>({...site,y:12.071,angle:.26*Math.sin(i*1.9)}))});
 // The forested ridge is anchored beyond the active apron, not on the route or the helipad.
 const needles=keep(new T.MeshStandardMaterial({color:0x33423f,roughness:.96,metalness:0}));
 const rng=(()=>{let s=9621;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);})();
 const positions=[],indices=[];
 if(typeof groundHeight==='function')for(let k=0,n=compact?33:61;k<n;k++){
  const x=151+rng()*23,z=135.2+rng()*17.4;
  if(x<159&&z>138.6)continue;
  const h=3.0+rng()*4.1,y=groundHeight(x,z);
  if(!Number.isFinite(y))continue;
  const nSeg=compact?6:9;
  for(let j=0;j<3;j++){
   const radius=h*(.184-j*.037)*(.78+rng()*.49),top=positions.length/3, base=y+h*(.18+j*.21);
   positions.push(x+(rng()-.5)*.24,base+h*.52,z+(rng()-.5)*.14);
   for(let i=0;i<nSeg;i++){
    const a=2*Math.PI*i/nSeg+j*.28, r=radius*(.75+rng()*.42);
    positions.push(x+Math.cos(a)*r,base+(rng()-.5)*h*.11,z+Math.sin(a)*r);
   }
   for(let i=0;i<nSeg;i++)indices.push(top,top+1+(i+1)%nSeg,top+1+i);
  }
 }
 if(indices.length){
  const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
  const o=mesh(g,needles,0,0,0);o.receiveShadow=true;o.userData.noWorldShadow=true;o.name='AEGIS / lisière du massif';
 }
 const handoff=renderM16ExitHandoff(T,{root,mats,box,beam,light,mesh,compact,webgpu});
 const craft=renderM16EvacAircraft(T,{root,mats,compact});
 const fill=new T.DirectionalLight(0xc0c8d9,0),aim=new T.Object3D();
 fill.position.set(132.3,25.9,102.2);aim.position.set(150,13.2,118);root.add(fill,aim);fill.target=aim;
 const spill=new T.SpotLight(0xffceac,0,24,.61,.75,1.89);spill.position.set(152.23,17.61,109.01);
 spill.target.position.set(147.86,12.48,110.36);root.add(spill,spill.target);
 const inside=new T.PointLight(0xffdfc5,0,15.8,1.84);inside.position.set(161.43,16.30,108.56);root.add(inside);
 return {update(time,player){wet.update(time);handoff.update(time);const on=player&&player.x>119&&player.z>92&&player.z<138;fill.intensity=on?(compact?.41:.52):0;spill.intensity=on?(compact?350:625):0;inside.intensity=on?(compact?78:131):0;},stats:()=>({handoff:handoff.stats(),aircraft:craft.stats(),beacons:ring.length,water:true,hangar:true,envelope:envelope.stats}),dispose(){handoff.dispose();craft.dispose();wet.dispose();envelope.dispose();fill.removeFromParent();aim.removeFromParent();spill.target.removeFromParent();spill.removeFromParent();spill.dispose?.();inside.removeFromParent();for(const o of owned)o.dispose();}};
}
