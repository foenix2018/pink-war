// Laboratory prop: visible annular track, geared carriage and open inspection ribs.
// No scene/camera timing or scan-arm transform is owned by this module.
export function addScanGantry(T,A,{std,black,silver,bronze,rubber,olive,box,rail,matrix,textures,compact=false}){
 const tint=document.createElement('canvas'),finish=document.createElement('canvas');
 tint.width=finish.width=320;tint.height=finish.height=144;
 const c=tint.getContext('2d'),r=finish.getContext('2d'),mi=c.createImageData(320,144),ri=r.createImageData(320,144);
 const rand=n=>{const x=Math.sin(n*12.934+28.113)*43758.5453;return x-Math.floor(x);};
 for(let y=0;y<144;y++)for(let x=0;x<320;x++){
  const i=(y*320+x)*4,d=rand(y*9+41),lines=20*(d-.5)+10*(rand(y+12)-.4),spots=(rand(x*83+y*103)-.5)*7;
  const shade=135+lines+spots;mi.data[i]=shade;mi.data[i+1]=shade+2;mi.data[i+2]=shade+5;mi.data[i+3]=255;
  ri.data[i]=ri.data[i+1]=ri.data[i+2]=114+lines*2+spots;ri.data[i+3]=255;
 }
 c.putImageData(mi,0,0);r.putImageData(ri,0,0);
 for(let i=0;i<36;i++){
  const x=rand(i*4+172)*320,y=rand(i*6+31)*144,len=9+rand(i+61)*90;
  c.lineWidth=i%8===0?.85:.40;c.strokeStyle=i%4===0?'#aaa8a1':'#606973';c.globalAlpha=.35+rand(i*7+13)*.32;
  c.beginPath();c.moveTo(x,y);c.lineTo(x+len,y+(rand(i+957)-.5)*2);c.stroke();
 }
 const tags=document.createElement('canvas');tags.width=256;tags.height=128;
 const g=tags.getContext('2d');
 g.fillStyle='#19262c';g.fillRect(0,0,256,128);g.strokeStyle='#93a5af';g.lineWidth=4;g.strokeRect(4,4,248,120);
 g.fillStyle='#e3ece7';g.font='600 25px monospace';g.fillText('AXE / R–04',18,41);
 g.fillStyle='#98a8a9';g.font='600 16px monospace';g.fillText('ACCOUPLEMENT',18,68);g.fillText('CARTER • ACIER',18,91);
 g.fillStyle='#b4945f';g.fillRect(17,105,218,10);
 const map=new T.CanvasTexture(tint),rough=new T.CanvasTexture(finish),badge=new T.CanvasTexture(tags);
 map.colorSpace=badge.colorSpace=T.SRGBColorSpace;map.anisotropy=rough.anisotropy=2;textures.push(map,rough,badge);
 const steel=std(0x869ba7,.62,.40,{map,roughnessMap:rough,bumpMap:rough,bumpScale:.011});
 const cast=std(0x576a78,.87,.27,{map,roughnessMap:rough,bumpMap:rough,bumpScale:.017});
 const machined=std(0xc9d2d3,.48,.56,{map,roughnessMap:rough,bumpMap:rough,bumpScale:.0045});
 const tagsMat=std(0xffffff,.82,.04,{map:badge});
 const B=(...a)=>box(A,...a);
 const cylinder=(m,x,y,z,r,h,rx=0,rz=0,n=compact?16:24)=>{
  const o=new T.CylinderGeometry(r,r,h,n);A.add(o,m,matrix([x,y,z],[rx,0,rz]),false);o.dispose();
 };
 const ring=(m,x,y,z,r,t,rx=0,rz=0,n=compact?24:40)=>{
  const o=new T.TorusGeometry(r,t,compact?5:7,n);A.add(o,m,matrix([x,y,z],[rx,0,rz]),false);o.dispose();
 };
 // Real open race rather than a solid flat cap. The lower ring takes the six ties.
 ring(cast,0,3.636,0,1.392,.103,-Math.PI*.5);
 ring(steel,0,3.428,0,1.463,.058,-Math.PI*.5);
 ring(machined,0,3.511,0,1.498,.021,-Math.PI*.5);
 let ribs=0;
 for(let i=0;i<10;i++){
  const a=i/10*Math.PI*2+.16,x=Math.cos(a),z=Math.sin(a);
  rail(A,steel,[[x*.78,3.676,z*.78],[x*1.12,3.681,z*1.12],[x*1.37,3.48,z*1.37]],.038);
  B(cast,x*1.372,3.647,z*1.372,.191,.268,.185,-a);ribs++;
  cylinder(machined,x*1.473,3.382,z*1.473,.041,.070,0,0,6);
 }
 // Twin longitudinal load rails and crosshead, with clear underside movement space.
 for(const z of [-.40,.17]){
  B(cast,0,3.551,z,2.52,.194,.168);B(steel,0,3.485,z,2.58,.082,.208);
  B(machined,0,3.434,z,2.47,.026,.162);
  for(const x of [-1.12,-.78,-.44,-.10,.24,.58,.92,1.12])B(black,x,3.449,z+.058,.104,.049,.016);
  for(const x of [-1.10,1.10]){B(cast,x,3.724,z,.255,.147,.36);cylinder(machined,x,3.80,z,.045,.080,0,0,6);}
 }
 for(const x of [-.96,-.24,.50,1.02]){
  B(cast,x,3.588,-.115,.148,.118,.794);B(steel,x,3.526,-.124,.164,.043,.773);
 }
 // Motor and reduction pack visibly attached to the rail under flanged collars.
 const motor=[.583,3.180,-.230];
 cylinder(cast,...motor,.184,.706,0,Math.PI*.5);
 for(let i=0;i<7;i++)cylinder(i===0||i===6?machined:steel,.331+i*.073,motor[1],motor[2],.190,.026,0,Math.PI*.5);
 for(const x of [.243,.921]){
  cylinder(cast,x,motor[1],motor[2],.209,.073,0,Math.PI*.5);
  cylinder(machined,x,motor[1],motor[2],.167,.092,0,Math.PI*.5);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2; cylinder(black,x+(x>.6?.062:-.062),motor[1]+Math.cos(a)*.177,motor[2]+Math.sin(a)*.177,.020,.030,0,Math.PI*.5,6);}
 }
 for(const x of [.39,.79]){
  B(cast,x,3.400,-.21,.16,.135,.29);
  rail(A,steel,[[x,3.45,-.39],[x,3.35,-.32],[x,3.293,-.274]],.041);
 }
 B(cast,.366,3.194,-.014,.210,.179,.172);
 const panel=new T.PlaneGeometry(.180,.091);A.add(panel,tagsMat,matrix([.366,3.191,.076]),false);panel.dispose();
 rail(A,rubber,[[.92,3.192,-.22],[1.10,3.24,-.17],[1.16,3.36,.018],[1.13,3.46,.17]],.049);
 rail(A,bronze,[[.93,3.217,-.258],[1.17,3.257,-.19],[1.21,3.398,.02],[1.15,3.5,.165]],.023);
 // Forward service side deliberately exposes two toothed pulleys and belt.
 for(const [x,y,rr] of [[.25,3.184,.154],[-.387,3.222,.113]]){
  cylinder(black,x,y,.245,rr,.098,Math.PI*.5,0);
  cylinder(steel,x,y,.312,rr*.83,.037,Math.PI*.5,0);
  ring(machined,x,y,.333,rr*.75,.013);
  cylinder(bronze,x,y,.342,rr*.37,.068,Math.PI*.5,0);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;const o=new T.BoxGeometry(.035,.025,.060);A.add(o,machined,matrix([x+rr*Math.cos(a),y+rr*Math.sin(a),.292],[0,0,a]),false);o.dispose();
  }
 }
 rail(A,rubber,[[-.389,3.341,.254],[-.146,3.338,.254],[.25,3.346,.254],[.399,3.190,.254],[.251,3.032,.254],[-.13,3.071,.254],[-.393,3.102,.254],[-.506,3.222,.254],[-.389,3.341,.254]],.023);
 B(cast,-.145,3.419,.202,.88,.087,.215);
 B(steel,-.197,3.005,.183,.56,.052,.118);
 for(const x of [-.446,.334])rail(A,cast,[[x,3.442,.27],[x,3.35,.265],[x,3.11,.26],[x,3.01,.188]],.033);
 // Pivot collar and anchor fork meet exactly at the authored joint datum.
 cylinder(cast,-.77,3.588,-.57,.304,.141);cylinder(steel,-.77,3.523,-.57,.238,.101);
 ring(machined,-.77,3.495,-.57,.208,.024,-Math.PI*.5);
 for(const x of [-1.0,-.54]){
  B(cast,x,3.438,-.565,.105,.226,.312);
  cylinder(machined,x,3.456,-.54,.122,.073,0,Math.PI*.5);
  cylinder(black,x+Math.sign(x+.77)*.062,3.456,-.54,.048,.095,0,Math.PI*.5,6);
 }
 for(const x of [-.78,-.68])rail(A,rubber,[[x,3.573,-.81],[x+.11,3.661,-.92],[x+.37,3.705,-.85],[x+.46,3.754,-.66]],.026);
 return {ribs,motors:1,pulleys:2,anchoredPivot:true,textureWidth:tint.width,finishMaps:2};
}
