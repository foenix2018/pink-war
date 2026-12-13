import {pavementTone} from './aegis-pavement.js?v=vent-1';
import {attachWaterFilms} from './water-films.js?v=pw-water-2';
import {EXIT_HALF,EXIT_Y,EXIT_PIPE,EXIT_DRAINS,EXIT_EDGE_LAMPS,exitRoute} from './m16-exit-handoff-plan.js';
export function renderM16ExitHandoff(T,{root,mats,box,beam,light,mesh,compact,webgpu}){
 const y=EXIT_Y,route=exitRoute(),owned=[],keep=m=>(owned.push(m),m);
 const B=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 for(const [key,base,color,metal,rough] of [
  ['exitCoffrage','concrete',0xb7b9b7,.03,.91],['exitZinc','steel',0x9ca5a6,.31,.76],
  ['exitCast','dark',0x646e72,.21,.9],['exitPink','redPaint',0xc27b8a,.11,.73],
  ['exitDirt','concrete',0x76746c,.02,.94],
 ]){
  const m=keep(mats[base].clone());m.color.setHex(color);m.metalness=metal;m.roughness=rough;mats[key]=m;
 }
 // Tunnel cast face, joined to the original canopy rather than a floating portal.
 for(const s of [-1,1]){
  const x=105+s*4.97;
  B('exitCoffrage',x,y+1.173,42.96,.464,2.34,.81);
  B('exitZinc',x-s*.18,y+.152,43.05,.34,.30,.67);
  B('exitCoffrage',x+s*.21,y+2.728,43.01,.71,.83,.88);
  B('exitDirt',x+s*.13,y+2.25,43.405,.57,.07,.03);
  B('exitCast',x-s*.17,y+2.71,43.43,.235,.65,.14);
  B('blue',x-s*.17,y+2.73,43.507,.105,.29,.023);
  light(x-s*.22,y+2.64,43.7,0xa9d9fb,53,6.8);
 }
 const shell=[],shellUv=[],shellIdx=[],N=compact?16:27;
 const rings=[[42.61,4.84,3.55],[43.24,4.89,3.51],[43.84,4.98,3.13],[44.26,5.13,2.99]];
 for(const [j,[z,w,r]] of rings.entries())for(let i=0;i<=N;i++){
  const a=Math.PI*i/N,x=105+w*Math.cos(a),h=y+2.31+r*Math.sin(a);
  shell.push(x,h,z);shellUv.push(a*3.1,z*.52);
  if(j&&i){const k=j*(N+1)+i,j0=k-N-1;shellIdx.push(j0-1,j0,k,k,k-1,j0-1);}
 }
 const shellGeo=keep(new T.BufferGeometry());
 shellGeo.setAttribute('position',new T.Float32BufferAttribute(shell,3));shellGeo.setAttribute('uv',new T.Float32BufferAttribute(shellUv,2));shellGeo.setIndex(shellIdx);shellGeo.computeVertexNormals();
 const shutterMat=keep(mats.exitCoffrage.clone());shutterMat.side=T.DoubleSide;
 const shoulder=mesh(shellGeo,shutterMat,0,0,0);shoulder.name='N16 / couronne du raccord tunnel-auvent';shoulder.receiveShadow=true;shoulder.castShadow=!compact;
 // Real brackets and bolts where older utilities cross the portal.
 const pipePath=new T.CatmullRomCurve3(EXIT_PIPE.map(p=>new T.Vector3(...p)),false,'centripetal');
 const pipe=mesh(keep(new T.TubeGeometry(pipePath,compact?30:54,.239,compact?10:14,false)),mats.exitPink,0,0,0);
 pipe.name='N16 / conduite humide du tunnel à la trappe';pipe.receiveShadow=true;pipe.castShadow=!compact;
 for(const z of [43.94,45.21,48.42,50.92,52.67,54.56]){
  const yy=z>51.8?13.34:13.63;
  B('exitCast',109.66,yy,z,.32,.46,.13);
  B('exitZinc',109.40,yy-.24,z,.399,.093,.173);
  B('exitZinc',109.63,yy+.293,z,.27,.078,.16);
 }
 B('exitCast',110.15,12.28,55.82,.83,.56,.86);
 B('exitZinc',110.12,12.569,55.82,.90,.09,.91);
 B('exitCoffrage',110.18,12.10,55.78,1.08,.22,1.05);
 for(const z of [45.55,50.75,56.72]){
  B('exitZinc',100.43,15.78,z,.31,.11,.28);
  beam([100.4,15.81,z],[99.91,16.58,z],.086,'exitCast');
 }
 B('exitCast',100.45,15.84,50.84,.17,.22,10.96);
 B('exitZinc',100.43,15.88,50.84,.09,.047,10.82);
 // A flush welded drainage rail takes the tunnel outfall through the covered bays.
 for(const [x,a,b] of EXIT_DRAINS){
  const z=(a+b)*.5,d=b-a;
  B('exitCast',x,y+.068,z,.53,.022,d);
  for(const s of [-1,1])B('exitZinc',x+s*.244,y+.080,z,.049,.021,d);
  for(let i=a+.14;i<b-.08;i+=compact?.215:.141)B('exitZinc',x,y+.088,i,.418,.022,.035);
 }
 // The pavement follows the actual two existing bends and fades into the apron.
 const XYZ=[],UV=[],RGBA=[],tri=[],off=[-EXIT_HALF,-3.56,-2.61,0,2.62,3.57,EXIT_HALF];
 const length=route.at(-1).d, sat=(v)=>Math.max(0,Math.min(1,v));
 for(const [i,p] of route.entries())for(const [k,s] of off.entries()){
  const x=p.x+p.nx*s,z=p.z+p.nz*s;
  const shelter=sat((62-z)/16),tone=(.61+.17*shelter)*pavementTone(x,z);
  const a=Math.min(sat((p.d-.05)/2.18),sat((length-p.d)/3.3),k===0||k===off.length-1?0:1);
  XYZ.push(x,y+.059,z);UV.push(x*.137,-z*.137);
  RGBA.push(tone*(.96+shelter*.044),tone,tone*(1.025-shelter*.049),a);
  if(i&&k){const k1=i*off.length+k,p0=k1-off.length;tri.push(p0-1,k1-1,p0,p0,k1-1,k1);}
 }
 const pGeo=keep(new T.BufferGeometry());
 pGeo.setAttribute('position',new T.Float32BufferAttribute(XYZ,3));pGeo.setAttribute('uv',new T.Float32BufferAttribute(UV,2));
 pGeo.setAttribute('color',new T.Float32BufferAttribute(RGBA,4));pGeo.setIndex(tri);pGeo.computeVertexNormals();
 // Continuous trowelled finish. The wall scan contains regular formwork joints,
 // so it does not belong on this wet road.
 const c=document.createElement('canvas'),Ntex=compact?256:512;c.width=c.height=Ntex;
 const ctx=c.getContext('2d'),im=ctx.createImageData(Ntex,Ntex);
 const hash=(i,j,k)=>{let h=Math.imul(i+37*k+185,374761393)+Math.imul(j+71*k+201,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
 const noise=(x,z,n,s)=>{
  const u=x*n,v=z*n,X=Math.floor(u),Z=Math.floor(v),a=u-X,b=v-Z,k=a*a*(3-2*a),f=b*b*(3-2*b);
  const c=(i,j)=>hash((i+n)%n,(j+n)%n,s);
  return ((1-k)*c(X,Z)+k*c(X+1,Z))*(1-f)+((1-k)*c(X,Z+1)+k*c(X+1,Z+1))*f;
 };
 for(let j=0;j<Ntex;j++)for(let i=0;i<Ntex;i++){
  const u=i/Ntex,v=j/Ntex,wide=noise(u,v,17,21),rim=noise(u+wide*.09,v,31,28),grain=noise(u,v,83,31);
  const pore=Math.max(0,hash(i,j,7)-.932)*177,streak=.6+.4*Math.sin((u+v)*Math.PI*2+rim*3.4);
  const k=(j*Ntex+i)*4,level=149+(wide-.44)*12+(rim-.5)*14+(grain-.5)*21-pore*.58;
  im.data[k]=level+streak*6;im.data[k+1]=level+streak*3;im.data[k+2]=level+1;im.data[k+3]=255;
 }
 ctx.putImageData(im,0,0);
 const patina=keep(new T.CanvasTexture(c));patina.wrapS=patina.wrapT=T.RepeatWrapping;patina.colorSpace=T.SRGBColorSpace;patina.anisotropy=compact?2:4;
 const lane=keep(new T.MeshStandardMaterial({color:0xa1a3a4,map:patina,bumpMap:patina,bumpScale:.022,vertexColors:true,transparent:true,depthWrite:false}));lane.side=T.DoubleSide;lane.roughness=.91;lane.metalness=.025;lane.polygonOffset=true;lane.polygonOffsetFactor=-2;
 const pavement=mesh(pGeo,lane,0,0,0);pavement.name='N16 / voie continue de l’extraction';pavement.receiveShadow=true;pavement.renderOrder=1;
 // Visible low fixtures rather than signs. Warm to red only near the apron.
 for(const [x,z,c] of EXIT_EDGE_LAMPS){
  B('exitCoffrage',x,y+.12,z,.36,.23,.38);
  B('exitCast',x,y+.25,z,.31,.084,.33);
  B(c===0xbae1f4?'blue':c<0xfc0000?'red':'warm',x,y+.296,z,.214,.018,.194);
  light(x,y+.42,z,c,c===0xbae1f4?21:29,4.5);
 }
 const wet=attachWaterFilms(T,root,{webgpu,low:compact,tone:0x374850,sky:0xa7b2c4,lightColor:0xf0b596,flow:.12,opacity:.35,exposure:.33,name:'N16 / traces de pluie au seuil',sites:[
  [106.3,43.1,1.28,.53],[103.2,47.14,.85,.58],[107.4,50.63,1.08,.73],[104.2,54.33,1.39,.51],
  [107.6,58.4,.74,1.0],[103.4,63.9,.85,.74],[105.81,75.2,1.25,1.29],
  [106.4,81.62,.92,.78],[118.7,88.78,1.77,.68],[131.76,92.4,1.52,.62],[135.18,97.37,1.49,.47],
 ].map(([x,z,rx,rz],i)=>({x,z,rx,rz,y:12.083,angle:.28*Math.sin(i*1.6)}))});
 return {update:t=>wet.update(t),stats:()=>({meters:Math.round(length),drains:EXIT_DRAINS.length,edgeFixtures:EXIT_EDGE_LAMPS.length,continuous:true}),dispose(){wet.dispose();for(const o of owned)o.dispose();}};
}
