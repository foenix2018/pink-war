import {avoidResidentThreshold} from './aegis-lylu-dorm-layout.js?v=1';
// Fabrication en mètres. Mobilier suspendu, parements et plantations suivent
// les murs porteurs et le bac existant, sans ajouter de volumes navigables.
import {Assembly,limb,matrix,bevelBox} from './geo.js';
import {REFUGE_STRUCTURE,REFUGE_DOORS} from './aegis-refuge-layout.js?v=refuge-versant-v1';
import {RESISTANCE_ROOMS} from './aegis-resistance-layout.js';

export function rearForumPosts(){
 return Array.from({length:8},(_,i)=>avoidResidentThreshold(-9.2+i*2.52));
}

export function createLanterns(T,{low,wood,dark,metal,cloth,lamps}){
 const root=new T.Group(),zones=[],owned=[],textures=[];
 root.name='AEGIS / Jardins suspendus et lumière des ateliers';
 let seed=730654;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function material(opts,basic=false){
  const m=basic?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial(opts);
  owned.push(m);return m;
 }
 const copper=material({color:0xc8814a,metalness:.64,roughness:.36,map:metal.map});
 const trim=material({color:0x263244,metalness:.47,roughness:.46,map:dark.map});
 const leaf=material({color:0x68964a,side:T.DoubleSide,roughness:.76});
 const amber=material({color:0xffe6a3,toneMapped:false},true);
 const ice=material({color:0x9be8ff,toneMapped:false},true);
 const rose=material({color:0xff528c,toneMapped:false},true);
 const tau=2*Math.PI;
 function print(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.push(t);return t;
 }
 const glow=material({map:print(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);
  for(const [k,v] of [[0,'#fff6bb'],[.12,'#ffb252bb'],[.38,'#ff832d51'],[1,'#ff5b1200']])g.addColorStop(k,v);
  c.fillStyle=g;c.fillRect(0,0,64,64);
 }),blending:T.AdditiveBlending,transparent:true,opacity:.67,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,toneMapped:false},true);
 // Screen-printed Vesper landscapes, two different plates for the suites.
 function skyline(cool){
  const map=print(512,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   g.addColorStop(0,cool?'#0c294d':'#3e1837');g.addColorStop(.64,cool?'#6bd4dd':'#ff796b');g.addColorStop(1,'#efbc82');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   c.fillStyle=cool?'#cafaf1':'#ffe6b0';c.beginPath();c.arc(cool?154:350,113,68,0,tau);c.fill();
   for(let i=0;i<3;i++){
    c.fillStyle=['#55325366','#29213dcc','#15152a'][i];
    for(let x=0;x<w;){
     const y=114+41*i-rand()*54+Math.sin(x*.021)*19,b=7+rand()*27;
     c.fillRect(x,y,b,h-y);if(rand()>.5)c.fillRect(x+b*.5,y-23,1.7,25);
     for(let j=0;j<7;j++){
      c.fillStyle=rand()>.42?'#ffc894bd':'#98eaffab';
      c.fillRect(x+3+rand()*(b-6),y+rand()*(h-y),2,3);
     }
     c.fillStyle=['#55325366','#29213dcc','#15152a'][i];x+=b;
    }
   }
   for(let i=0;i<1800;i++){c.fillStyle='#eee4c222';c.fillRect(rand()*w,rand()*h,1,1);}
  });
  return material({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.48,roughness:.6});
 }
 const dusk=skyline(false),dawn=skyline(true);
 // Six individual pieces of pupil work on recycled paper.
 const papers=Array.from({length:6},(_,i)=>{
  const map=print(128,128,c=>{
   c.fillStyle=['#fff2bb','#e1efda','#f7dec8'][i%3];c.fillRect(0,0,128,128);
   c.strokeStyle='#364b6644';c.lineWidth=1;
   for(let j=12;j<128;j+=10){c.beginPath();c.moveTo(5,j);c.lineTo(123,j);c.stroke();}
   c.lineWidth=3;c.strokeStyle='#38556b';c.strokeRect(17,44,94,58);
   if(i%3===0){
    c.fillStyle='#be393b';c.fillRect(58,52,13,39);c.fillRect(45,65,39,13);
    c.strokeRect(52,30,24,14);
   }else if(i%3===1){
    for(let j=0;j<7;j++){c.fillStyle=j%2?'#b85c33':'#355645';c.fillRect(22+j*12,56+rand()*22,8,19);}
    c.fillStyle='#f8b337';c.beginPath();c.arc(34,24,14,0,tau);c.fill();
   }else{
    c.strokeRect(42,44,30,29);c.strokeRect(89,71,22,31);
    c.strokeStyle='#c13e3a';c.beginPath();c.moveTo(30,55);c.lineTo(31,83);c.lineTo(79,83);c.lineTo(79,53);c.lineTo(123,53);c.stroke();
   }
   c.fillStyle='#843f36';c.beginPath();c.arc(64,7,4,0,tau);c.fill();
  });
  return material({map,roughness:.98});
 });
 const crest=material({map:print(192,384,(c,w,h)=>{
  c.fillStyle='#9e214d';c.fillRect(0,0,w,h);
  c.strokeStyle='#e99c72';c.lineWidth=3;c.strokeRect(9,8,174,369);
  c.strokeStyle='#f9dfc2';c.lineWidth=11;c.beginPath();c.moveTo(37,161);c.lineTo(96,58);c.lineTo(155,161);c.lineTo(96,132);c.closePath();c.stroke();
  c.fillStyle='#f9dfc2';c.textAlign='center';c.font='bold 39px sans-serif';c.fillText('AEGIS',96,217);
  for(let i=0;i<3;i++)c.fillRect(86+i*8,243,4,36);
  for(let i=0;i<3200;i++){c.fillStyle='#160b221d';c.fillRect(rand()*w,rand()*h,2,3);}
 }),side:T.DoubleSide,normalMap:cloth.normalMap,roughness:.94,emissive:0x47061b,emissiveIntensity:.38});
 const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry(),bulb=new T.SphereGeometry(1,8,5);
 let batch;
 function zone(name,x,y,z,reach,build){
  const group=new T.Group();group.name='AEGIS / '+name;batch=new Assembly();build();
  batch.build(group);root.add(group);zones.push({group,x,y,z,reach});batch=null;
 }
 function box(m,x,y,z,w,h,d,angle=0){batch.add(cube,m,matrix([x,y,z],[0,angle,0],[w,h,d]),false);}
 function pipe(m,a,b,r,r2=r){batch.add(limb(a,b,r,r2,low?6:9),m,null,false);}
 function plane(m,x,y,z,w,h,angle=0){batch.add(quad,m,matrix([x,y,z],[0,angle,0],[w,h,1]),false);}
 function lamp(x,y,z,color,intensity){lamps.push({x,y,z,color,intensity});}
 function screen(m,x,y,z,w,h,turn=0){
  box(trim,x,y,z,w+.14,h+.14,.053,turn);
  const s=Math.sin(turn),c=Math.cos(turn);
  box(copper,x+s*.032,y,z+c*.032,w+.047,h+.047,.02,turn);
  plane(m,x+s*.044,y,z+c*.044,w,h,turn);
 }
 function pendant(x,y,z,top,r,lit=true){
  pipe(trim,[x,top,z],[x,y+.19,z],.014);
  pipe(copper,[x,y+.22,z],[x,y+.13,z],r*.35,r*.45);
  pipe(trim,[x,y+.14,z],[x,y+.03,z],r*.32,r);
  pipe(copper,[x,y+.03,z],[x,y+.012,z],r,r);
  pipe(lit?amber:trim,[x,y+.011,z],[x,y-.012,z],r*.9);
  batch.add(bulb,lit?amber:trim,matrix([x,y,z],[0,0,0],[r*.5,r*.41,r*.5]),false);
  if(lit)plane(glow,x,y-.03,z,r*5,r*4);
 }
 function vine(x,y,z,len){
  const count=low?5:9;
  for(let i=0;i<count;i++){
   const k=i/count,b=x+.073*Math.sin(10*k),u=y-k*len,s=i%2?1:-1;
   pipe(leaf,[b,u,z],[x+.073*Math.sin(10*(k+1/count)),u-len/count,z],.013);
   const v=new T.PlaneGeometry(.21,.32,2,2),p=v.attributes.position;
   for(let j=0;j<9;j++)p.setXYZ(j,p.getX(j)*(j<3?.36:j>5?.04:1),p.getY(j),j%3===1?.06:0);
   v.computeVertexNormals();batch.add(v,leaf,matrix([b+s*.08,u-.12,z],[rand()*.65,rand()*1.7-.85,s*.65]),false);
  }
 }
 function flag(x,y,z,reverse=false){
  const g=new T.PlaneGeometry(1.48,3,14,9),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),f=(1.5-b)/3;
   p.setXYZ(i,a,b+Math.abs(a)*.37*f**6,.074*Math.sin(a*16)+f*.22*Math.cos(4*a+f));
  }
  g.computeVertexNormals();batch.add(g,crest,matrix([x,y-1.5,z],[0,reverse?Math.PI:0,0]),false);
  pipe(copper,[x-.92,y,z],[x+.92,y,z],.045);
 }
 // The abrasion-resistant cables run between the balcony edge and the
 // opposite roof. The lowest lamp clears the player and the stair run.
 zone('Cour / guirlandes de la veillée',0,-2,30,53,()=>{
  for(const s of [-1,1]){
   const x=s*9.2;
   pipe(trim,[x,-.21,16.9],[x,2.52,16.9],.073);
   pipe(trim,[x,-.86,43.18],[x,2.52,43.18],.073);
   for(const z of [16.9,43.18]){
    pipe(copper,[x,2.18,z],[x,2.56,z],.096);
    pipe(amber,[x,2.56,z],[x,2.69,z],.09);
   }
  }
  for(const [a,b,n,sag] of [[-9.2,-9.2,22,1.45],[9.2,9.2,22,1.45],[-9.2,9.2,26,.47],[9.2,-9.2,26,.74]]){
   const f=t=>[a+(b-a)*t,2.4-4*sag*t*(1-t),16.9+26.28*t];
   for(let i=0;i<n;i++){
    const [x,y,z]=f(i/n);pipe(trim,[x,y,z],f((i+1)/n),.016);
    if(!i||low&&i%2)continue;
    pipe(copper,[x,y,z],[x,y-.13,z],.036);
    batch.add(bulb,amber,matrix([x,y-.187,z],[0,0,0],[.062,.084,.062]),false);
    plane(glow,x,y-.19,z,.98,.98,a===b?Math.PI*.5:0);
   }
  }
  for(const [x,w] of [[-11.05,31.2],[17.64,18.3]]){
   box(trim,x,-.24,17.04,w,.44,.17);
   box(copper,x,-.45,17.135,w,.043,.039);
   for(let k=0;k<w-2;k+=2.6){
    const u=x-w/2+k+1;
    box(amber,u,-.36,17.145,1.84,.045,.02);
    if(k%5.2<2)vine(u,-.04,17.19,.47+rand()*1.24);
   }
  }
  for(const x of [-7.3,2.5]){
   flag(x,-.29,17.29);for(const d of [-.86,.86])pipe(copper,[x+d,-.29,17.03],[x+d,-.29,17.29],.03);
  }
  for(const r of RESISTANCE_ROOMS){
   const w=r.right-r.left,x=(r.right+r.left)/2;
   box(trim,x,-.61,42.96,w,.35,.55);
   box(copper,x,-.76,42.66,w-.02,.063,.071);
   for(const s of [-1,1]){
    const u=r.x+s*1.63;
    box(trim,u,-2.62,42.89,.32,3.92,.28);
    pipe(copper,[u,-4.55,42.71],[u,-.74,42.71],.056);
    box(amber,u,-2.25,42.64,.046,1.47,.044);
    pipe(trim,[u,-.78,42.75],[u+s*.94,-1.7,42.9],.068);
    for(let j=0;j<5;j++)vine(r.x+s*(2.5+j*.54),-.59,42.63,.32+rand()*1.08);
   }
   lamp(r.x,-1.92,41.64,0xffac68,12);
  }
  for(const x of [-14.8,-3.25,8]){
   flag(x,-.61,42.48,true);
   for(const s of [-.83,.83])pipe(copper,[x+s,-.61,42.84],[x+s,-.61,42.48],.04);
  }
  // Tie the overhanging steel lintels into the rear wall, under the stair deck.
  for(const x of rearForumPosts()){
   box(trim,x,-2.47,13.21,.29,4.14,.16);
   pipe(copper,[x,-4.5,13.36],[x,-.44,13.36],.053);
   pipe(trim,[x,-1.82,13.36],[x,-.42,16.76],.089);
   box(amber,x,-1.77,13.45,.066,1.38,.05);
   box(trim,x,-.49,15.04,.21,.23,3.91);
   box(amber,x,-.615,15.04,.092,.032,2.25);
  }
  for(const side of [-1,1]){
   const x=6.5+side*1.79;
   pipe(copper,[x,.04,17],[x,-4.52,29.13],.047);
   for(let i=0;i<27;i+=3)box(amber,x-side*.18,-.116-i*4.6/27,17.42+i*12.2/27,.29,.041,.092);
  }
  for(const x of [-6,0,6])lamp(x,-1.53,15.7,0xffb05e,37);
  for(const x of [-3.6,3.6])lamp(x,-2.42,30,0xff7299,17);
 });
 for(const [name,z] of [['GHJU',-11.19],['LYLU',-3.34]]){
  zone('Alcôve de '+name,-6.38,1,z+3,14,()=>{
   for(const side of [-1,1]){
    const x=-6.38+side*1.25;
    for(let i=-4;i<=4;i++)box(wood,x+i*.114,1.77,z+.05,.089,3.54,.085);
    box(copper,x-side*.55,1.81,z+.083,.04,3.42,.054);
    box(trim,x-side*.52,1.88,z+.096,.019,2.52,.025);
    pendant(x,1.89,z+.44,3.64,.204,false);
    for(let i=0;i<8;i++){
     const a=i*tau/8;
     pipe(copper,[x+Math.sin(a)*.202,1.91,z+.44+Math.cos(a)*.202],[x+Math.sin(a)*.138,1.66,z+.44+Math.cos(a)*.138],.008);
    }
   }
   box(trim,-6.38,3.29,z+.14,3.47,.22,.29);
   box(trim,-6.38,3.176,z+.205,3.32,.022,.097);
   screen(trim,-4.712,1.75,z+2.94,2.5,1.25,-Math.PI/2);
   for(const sign of [-1,1]){
    const x=-6.38+sign*1.69;
    box(wood,x,3.25,z+3.82,.094,.36,7.36);
    box(trim,x-sign*.05,3.17,z+3.81,.024,.021,7.24);
   }
   for(let j=0;j<4;j++)vine(-7.87+j*.14,3.21,z+.31,.33+rand()*.65);
  });
 }
 // Individual elevation lines follow a single continuous ridge profile.
 const ridge=print(768,256,(c,w,h)=>{
  const wash=c.createLinearGradient(0,0,w,h);
  wash.addColorStop(0,'#1c3550');wash.addColorStop(1,'#37162f');c.fillStyle=wash;c.fillRect(0,0,w,h);
  for(let i=0;i<41;i++){
   c.strokeStyle=i%6?'#f1aba597':'#f9d79e';c.lineWidth=i%6?1:2.5;c.beginPath();
   for(let x=0;x<w;x+=3){
    const t=x*.012+i*.047,y=43+i*6+Math.sin(t)*35+Math.cos(t*2.7)*21+Math.sin(t*7.1)*6;
    c.lineTo(x,y);
   }
   c.stroke();
  }
  c.fillStyle='#ffe2bd';c.font='bold 30px sans-serif';c.fillText('A E G I S   /   0 7',28,43);
 });
 const chart=material({map:ridge,roughness:.65,emissiveMap:ridge,emissive:0xffffff,emissiveIntensity:.28});
 zone('Gym / portique de récupération',-7.5,1,7.88,12,()=>{
  screen(chart,-10.51,1.93,7.97,5.63,2.77,Math.PI/2);
  for(let j=0;j<20;j++){
   const x=-10.26+j*.273;
   box(trim,x,1.79,4.629,.222,3.54,.079);
   if(j%4===0)box(copper,x,1.78,4.68,.04,3.42,.022);
  }
  for(const z of [5.08,10.87]){
   box(trim,-7.72,3.18,z,5.96,.29,.26);
   box(ice,-7.72,3.024,z,5.61,.043,.115);
   for(const x of [-10.45,-4.88])pipe(metal,[x,3.18,z],[x,3.64,z],.081);
  }
  for(const z of [6.24,9.85]){
   box(copper,-10.41,1.76,z,.15,3.51,.1);
   box(rose,-10.31,1.74,z,.05,3.4,.046);
  }
  lamp(-9.51,2.7,8.5,0xff658b,14);
 });
 zone('Repos / bibliothèque murale',-18.5,-3,32,14,()=>{
  // The timber wall at the end of the lounge carries three book ledges.
  for(const z of [29.47,35.22]){
   for(let j=0;j<3;j++){
    const y=-3.76+j*.51;
    box(wood,-25.5,y,z,.33,.06,1.29);
    for(let b=0;b<11;b++){
     const h=.24+rand()*.16;
     box([wood,copper,trim,metal][(j+b)%4],-25.49,y+.03+h/2,z-.53+b*.097,.225,h,.082);
     box(copper,-25.366,y+.11,z-.53+b*.097,.019,.016,.072);
    }
   }
  }
  for(const x of [-23,-15]){
   for(const s of [-1,1]){
    pendant(x+s*1.65,-2.36,35.31,-.76,.31);
    lamp(x+s*1.65,-2.56,35.16,0xffaf68,8);
   }
   box(wood,x,-1.34,35.91,4.89,.18,.36);
   box(amber,x,-1.45,35.88,4.63,.045,.18);
   for(let j=0;j<7;j++)vine(x-2.27+j*.73,-1.33,35.73,.41+rand()*.73);
  }
 });
 zone('Salon / charpente acoustique',0,1,-3,19,()=>{
  for(const s of [-1,1]){
   const x=s*2.7;
   for(let i=0;i<9;i++)box(wood,x+s*i*.18,3.18,-.22,.091,.28,21.73);
   box(copper,x-s*.12,3.14,-.22,.091,.24,21.73);
   box(amber,x-s*.12,3.01,-.22,.046,.026,21.62);
   for(const z of [-4.03,.82]){
    pendant(s*2.35,2.32,z,3.65,.27);
    lamp(s*2.34,2.14,z,0xffac62,9);
   }
  }
  for(const z of [3.05,6.88,10.77]){
   box(trim,0,3.11,z,8.92,.17,.185);
   for(const side of [-1,1]){
    pipe(copper,[side*2.39,3.12,z],[side*3.47,3.6,z],.054);
    box(amber,side*1.91,3.012,z,1.15,.053,.11);
    for(let j=0;j<6;j++)vine(side*(2.91+j*.218),3.12,z+.14,.26+.55*rand());
   }
  }
  lamp(0,2.76,6.88,0xffba78,17);
  for(const z of [-2.86,-.38]){
   box(trim,-2.765,2.795,z,.088,.59,.071);
   box(copper,-2.765,2.576,z,.13,.106,.114);
  }
  screen(dusk,-2.765,1.74,-1.62,3.32,1.49,Math.PI/2);
  for(const x of [-2.46,2.46])for(let i=0;i<5;i++)vine(x+i*.17*Math.sign(x),3.12,-4.65,.46+rand()*.85);
 });
 zone('Atelier / collecteurs de la forge',7,1,7,15,()=>{
  // Sidewall-mounted patch racks, strain relief loops and fluid lines.
  for(const side of [-1,1]){
   const x=side<0?4.776:10.515;
   for(let i=0;i<3;i++){
    const z=4.75+i*.91;
    box(trim,x+side*.04,1.81,z,.202,2.88,.84);
    box(copper,x-side*.068,1.81,z-.374,.029,2.69,.041);
    for(let j=0;j<9;j++)box(metal,x-side*.066,2.81-j*.063,z,.039,.028,.54);
    for(let j=0;j<4;j++){
     box(j===i?ice:amber,x-side*.068,2.08-j*.103,z+.214,.038,.045,.089);
     pipe(j%2?copper:metal,[x-side*.11,.4,z-.28+j*.12],[x-side*.11,1.44,z-.28+j*.12],.036);
    }
    for(const y of [.42,1.43])box(trim,x-side*.093,y,z,.17,.13,.69);
   }
  }
  for(const x of [5.24,9.98]){
   for(let j=0;j<3;j++){
    const u=x+.18*j;
    pipe(j===1?copper:trim,[u,.05,3.43],[u,3.46,3.43],.069);
    for(let k=0;k<4;k++)pipe(metal,[u,.27+k*.92,3.43],[u,.35+k*.92,3.43],.094);
   }
   box(trim,x+.18,2.45,3.55,.75,.93,.085);
   for(let j=0;j<6;j++)box(j===0?ice:metal,x+.18,2.72-j*.12,3.605,.59,.041,.045);
  }
  for(const x of [5.55,9.74])pipe(trim,[x,2.8,5.24],[x,3.65,5.24],.035);
  batch.add(bevelBox(4.53,.22,.39,.042,1),trim,matrix([7.64,2.84,5.24]),false);
  for(let i=0;i<6;i++)box(ice,5.79+i*.74,2.72,5.24,.65,.044,.27);
  for(let j=0;j<5;j++)pipe(j%2?copper:metal,[5,3.25-j*.1,3.41],[10.45,3.25-j*.1,3.41],.04);
  lamp(7.5,2.51,5.67,0x76daff,15);lamp(9.8,2.38,7.6,0xff9e56,13);
 });
 zone('Réfectoire / suspensions en laiton',18,-3,22,18,()=>{
  for(const {kind,x,z,w} of REFUGE_STRUCTURE)if(kind==='dining'){
   box(trim,x,-1.21,z,w+.14,.12,.17);
   for(const u of [-.86,.86])pipe(copper,[x+u,-1.21,z],[x+u,-.75,z],.028);
   for(const u of [-.84,0,.84])pendant(x+u,-2.25,z,-1.22,.284);
   lamp(x,-2.47,z,0xffae60,8);
  }
  for(let i=0;i<37;i++)box(wood,25.69,-2.66,16.9+i*.298,.11,3.66,.196);
  screen(dawn,25.58,-2.72,19.06,3.54,1.7,-Math.PI/2);
  screen(dusk,25.58,-2.72,24.26,3.54,1.7,-Math.PI/2);
  for(const z of [17.02,21.59,26.36]){
   box(trim,25.51,-2.63,z,.18,2.62,.27);
   box(amber,25.41,-2.63,z,.042,2.41,.128);
   for(let j=0;j<5;j++)vine(25.28,-1.23,z+j*.11,.45+rand()*.63);
  }
  box(trim,18.34,-1.52,18.36,12.23,.25,.32);
  box(amber,18.34,-1.66,18.36,12.06,.042,.13);
  for(let j=0;j<8;j++){
   pipe(copper,[13+j*1.53,-1.52,18.36],[13+j*1.53,-.75,18.36],.021);
   if(j===0||j===7)for(let k=0;k<6;k++)vine(12.54+j*1.52+k*.17,-1.43,18.56,.42+rand()*.63);
  }
 });
 zone('Forum / table de projection',-18,-3,22,19,()=>{
  // The forum has an open ceiling beyond the balcony. A cantilever
  // attached to the rear truss carries the light over the briefing desk.
  for(const x of [-20,-16]){
   box(trim,x,-1.03,17.92,.17,.22,9.6);
   pipe(copper,[x,-2.22,13.16],[x,-1.04,16.9],.068);
   pipe(trim,[x,-1,22.4],[x,-1.72,22.4],.042);
  }
  box(trim,-18,-1.75,22.4,4.7,.25,.43);
  box(ice,-18,-1.89,22.4,4.41,.039,.29);
  for(let j=0;j<24;j++)box(copper,-20.22+j*.194,-1.75,22.63,.042,.183,.035);
  lamp(-18,-2.12,22.4,0x6abaff,20);
  for(const x of [-23.9,-17.4,-10.4])lamp(x,-1.94,16,0xffbd80,21);
 });
 zone('École / mur des travaux',-20.7,-3,47,14,()=>{
  for(const side of [-1,1]){
   const x=-20.75+side*4.48;
   for(let i=-7;i<=7;i++)box(wood,x+i*.17,-2.72,50.99,.129,3.67,.091);
   // Pinned drawings and notebooks, clear of the board.
   for(let i=0;i<3;i++)batch.add(quad,papers[i+(side>0?3:0)],matrix(
    [x+(i%2?.32:-.24),-2.14-i*.59,50.882],[0,Math.PI,(i-1)*.12],[.62,.68,1]),false);
   box(amber,x-side*1.26,-2.71,50.89,.044,3.18,.042);
   lamp(x,-2.22,49.94,0xffb971,10);
  }
  for(const z of [45.25,47.02])for(const x of [-24.55,-21.65,-18.75]){
   pendant(x,-2.08,z,-.75,.215);
  }
 });
 zone('Sas / conduites du niveau technique',0,-7.5,31,32,()=>{
  for(const x of [20.51,26.48]){
   const s=x>23?-1:1;
   for(const z of [22.9,25.2,27.5,29.8]){
    box(trim,x,-7.48,z,.24,3.43,.31);
    pipe(copper,[x,-6.53,z],[x+s*.74,-5.61,z],.081);
    box(amber,x+s*.131,-7.4,z,.036,1.69,.11);
    box(trim,x+s*1.55,-5.66,z,3.06,.17,.26);
    box(ice,x+s*1.77,-5.76,z,1.6,.045,.13);
   }
  }
  lamp(23.48,-6.8,25.24,0xffac61,18);
  for(const d of REFUGE_DOORS.filter(d=>d.y===-9.2)){
   const z=d.z+.34;
   for(const s of [-1,1]){
    const x=d.x+s*(d.width*.5+.29);
    for(let j=0;j<2;j++){
     const u=x+j*s*.205;
     pipe(j?trim:copper,[u,-9.16,z],[u,-5.43,z],.082);
     for(const y of [-8.85,-7.05,-5.9])pipe(metal,[u,y,z],[u,y+.1,z],.106);
    }
    box(ice,x,-6.52,z+.09,.043,.82,.039);
   }
   lamp(d.x,-6.58,z+1.4,d.manual?0xff955a:0x85cbff,25);
  }
 });
 // Petals and drifting pollen share one dynamic instance buffer, including XR.
 const count=low?42:112,petal=material({color:0xffafc9,side:T.DoubleSide,emissive:0xff5d8e,emissiveIntensity:.42});
 const shape=new T.CircleGeometry(1,6),drift=new T.InstancedMesh(shape,petal,count);
 const o=new T.Object3D(),seeds=Array.from({length:count},()=>[rand()*tau,rand(),rand()]);
 drift.instanceMatrix.setUsage(T.DynamicDrawUsage);drift.frustumCulled=false;root.add(drift);
 let last=-1,cut=false;
 function update(t,p){
  for(const {group,x,y,z,reach} of zones){
   group.visible=!cut&&(!p||((y>=0?p.elevation>-3:y<-6?p.elevation<-5:p.elevation>-7.4)
    &&Math.hypot(p.x-x,p.z-z,(p.elevation-y)*2)<reach*(low?.87:1)));
  }
  drift.visible=zones[0].group.visible&&(!p||p.z>10&&Math.abs(p.elevation+4.6)<6);
  if(!drift.visible||Math.abs(t-last)<(low?.05:.025))return;
  last=t;
  for(let i=0;i<count;i++){
   const [a,k,b]=seeds[i],f=(k+t*(.074+b*.062))%1,r=1.44+2.54*b+.43*Math.sin(f*6+a);
   o.position.set(Math.cos(a)*r+.63*f,-.12-f*4.41,29.7+Math.sin(a)*r+.36*Math.cos(t+a));
   o.rotation.set(t*1.8+a,a+t*.7,f*13);o.scale.set(.019+b*.019,.013+b*.01,1);
   o.updateMatrix();drift.setMatrixAt(i,o.matrix);
  }
  drift.instanceMatrix.needsUpdate=true;
 }
 return {root,update,setCutaway(on){cut=on;},dispose(){
  root.removeFromParent();drift.dispose();root.traverse(m=>m.geometry?.dispose());
  for(const m of owned)m.dispose();for(const t of textures)t.dispose();
  for(const g of [cube,quad,bulb])g.dispose();
 }};
}
