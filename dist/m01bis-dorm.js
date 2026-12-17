import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {DORM_FRAME as F,DORM_WALLS,DORM_BUNKS,DORM_STORAGE} from './m01bis-dorm-plan.js?v=1';

export function makeM01Dorm(T,{low=false}={}){
 const root=new T.Group();root.name='Caserne · dortoir (quatre couchages)';
 const a=new Assembly(),M={};
 const material=(k,color,metalness=0,roughness=.83,extra={})=>M[k]=new T.MeshStandardMaterial({color,metalness,roughness,...extra});
 material('wall',0x819097,.025,.92);material('lower',0x3c5056,.18,.81);material('facing',0x4f6168,.43,.69);
 material('floorA',0x41494e,.09,.82);material('floorB',0x4b5357,.10,.80);material('seam',0x272d30,.08,.91);
 material('frame',0x333e47,.58,.67);material('steel',0x94a2a4,.72,.44);material('locker',0x596e77,.48,.72);
 material('cover',0x547489,.01,.95);material('cover2',0x617d80,.01,.95);material('pillow',0xb7c0bf,0,.91);
 material('sheet',0x8d9ba0,0,.90);material('rubber',0x23282c,.02,.94);material('personal',0x9c6f58,.13,.86);
 material('diffuser',0xffffff,.07,.63,{emissive:0xffe6c6,emissiveIntensity:.75});
 for(const k of ['cover','cover2','pillow','sheet']){
  const N=32,data=new Uint8Array(N*N*4);
  for(let i=0;i<N*N;i++){
   const x=i%N,y=i/N|0,v=Math.round(219+11*Math.cos(x*Math.PI/2)+7*Math.cos(y*Math.PI/2)+6*Math.sin(x*2.7+y*.8));
   data.set([v,v,v,255],4*i);
  }
  const t=new T.DataTexture(data,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3.2,2.4);t.needsUpdate=true;M[k].map=t;
 }
 const b=(m,x,y,z,w,h,d,r=0)=>{
  const g=r>0?bevelBox(w,h,d,r,1):new T.BoxGeometry(w,h,d);
  a.add(g,M[m],matrix([x,y,z]));g.dispose();
 };
 const l=(m,p,q,r=.022,n=8)=>{const g=limb(p,q,r,r,low?Math.min(n,6):n);a.add(g,M[m]);g.dispose();};
 // D65 01 · Partition skins, robust portal, folds and skirtings. West uses the existing real wall.
 for(const w of DORM_WALLS){
  const alongX=w.w>w.d;
  b('wall',w.x,F.head*.5,w.z,w.w,F.head,w.d);
  b('lower',w.x,.556,w.z,w.w+.003,1.08,w.d+.003);
  b('facing',w.x,.059,w.z,w.w+.012,.108,w.d+.012);
  b('facing',w.x,1.10,w.z,w.w+.012,.045,w.d+.012);
  const L=alongX?w.w:w.d;
  for(let v=-L/2+.92;v<L/2-.16;v+=1.13)
   b('facing',w.x+(alongX?v:0),2.20,w.z+(alongX?0:v),alongX?.014:w.w+.005,2.14,alongX?w.d+.005:.014);
 }
 const Z=(F.doorZ1+F.doorZ2)/2,W=F.doorZ2-F.doorZ1;
 b('wall',F.x2,(F.head+F.doorH)/2,Z,.134,F.head-F.doorH,W);
 for(const s of [-1,1])b('facing',F.x2,F.doorH/2,s<0?F.doorZ1-.033:F.doorZ2+.033,.168,F.doorH,.065);
 b('frame',F.x2,F.doorH+.044,Z,.169,.088,W+.132);
 b('steel',F.x2,.018,Z,.20,.027,W-.06,.010);
 // D65 02 · Individual gray anti-slip tiles; joints remain flush.
 const w=F.x2-F.x1,d=F.z2-F.z1;
 b('seam',(F.x1+F.x2)/2,.010,(F.z1+F.z2)/2,w,.021,d);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  const start=(i+j)%3,x=F.x1+(i+.5)*w/5,z=F.z1+(j+.5)*d/4;
  b(start===2?'floorB':'floorA',x,.022,z,w/5-.019,.019,d/4-.019);
 }
 // D65 03 · Four bed places with welded frames, mesh rails, mattresses and made bedding.
 for(const [number,R] of DORM_BUNKS.entries()){
  const {x,z,w,d}=R,ends=[x-w/2+.049,x+w/2-.048],sides=[z-d/2+.044,z+d/2-.044];
  for(const X of ends)for(const Z of sides){
   b('rubber',X,.071,Z,.075,.075,.071);
   b('frame',X,1.056,Z,.046,1.976,.049);
   b('steel',X,2.051,Z,.051,.041,.052);
  }
  for(const Y of [.442,1.478]){
   for(const Z of sides)b('frame',x,Y,Z,w-.052,.081,.052);
   for(const X of ends)b('frame',X,Y,z,.048,.077,d-.06);
   b('sheet',x,Y+.13,z,w-.122,.176,d-.124,.027);
   b(number?'cover2':'cover',x+.225,Y+.219,z,w-.632,.052,d-.113,.022);
   b('pillow',x-.701,Y+.286,z,.455,.154,.702,.069);
   b('sheet',x-.425,Y+.248,z,.065,.028,d-.125,.008);
   for(let j=0;j<5;j++)b('cover2',x+.817-j*.058,Y+.25,z,.019,.019,d-.208,.006);
  }
  for(const X of ends)for(const Y of [.784,1.817])l('frame',[X,Y,sides[0]],[X,Y,sides[1]],.021);
  const E=ends[1]-.136;
  for(const Z of sides)l('steel',[E,.151,Z],[E,1.785,Z],.022);
  for(const Y of [.29,.54,.79,1.04,1.29])l('steel',[E,Y,sides[0]+.021],[E,Y,sides[1]-.021],.019);
  l('frame',[x-.34,1.77,sides[1]],[ends[1],1.77,sides[1]],.021);
 }
 // D65 04 · Numbered private lockers, bench, recessed handles and bedside table.
 const K=DORM_STORAGE[0];
 for(let i=0;i<4;i++){
  const X=K.x+(i-1.5)*.484;
  b('frame',X,1.035,K.z,.47,1.99,.512);
  b('locker',X,1.115,K.z+.221,.420,1.71,.064,.011);
  for(let j=0;j<4;j++)b('rubber',X,1.604+j*.045,K.z+.256,.285,.019,.008);
  b('steel',X+.125,1.163,K.z+.255,.043,.19,.021,.006);
  for(let n=0;n<i+1;n++)b('sheet',X-.086+n*.043,1.86,K.z+.255,.020,.038,.010);
 }
 const S=DORM_STORAGE[1];
 for(const X of [S.x-.72,S.x+.72])for(const Z of [S.z-.164,S.z+.164])b('frame',X,.234,Z,.045,.416,.043);
 b('cover',S.x,.475,S.z,1.784,.095,.483,.022);
 b('frame',S.x,.175,S.z,1.63,.042,.38);
 const N=DORM_STORAGE[2];
 b('locker',N.x,.405,N.z,.44,.73,.468,.016);
 b('steel',N.x,.805,N.z,.451,.055,.488,.015);
 b('frame',N.x,.49,N.z+.235,.397,.287,.013);
 b('steel',N.x,.52,N.z+.247,.16,.04,.034);
 // D65 05 · Warm task lights and restraint on the personal items, out of the doorway.
 for(const R of DORM_BUNKS){
  b('frame',F.x1-.004,1.205,R.z,.116,.16,.30,.012);
  b('diffuser',F.x1+.056,1.186,R.z,.012,.057,.225);
  b('steel',F.x1-.004,.944,R.z,.102,.049,.11);
 }
 b('frame',-11.24,3.239,-1.69,1.52,.14,.42,.016);
 b('diffuser',-11.24,3.151,-1.69,1.41,.039,.334,.010);
 l('personal',[N.x,.834,N.z],[N.x,1.034,N.z],.067,10);
 l('steel',[N.x,1.034,N.z],[N.x,1.060,N.z],.063,10);
 b('cover2',S.x-.44,.563,S.z+.019,.39,.10,.38,.023);
 b('personal',S.x-.42,.622,S.z+.023,.328,.04,.31,.015);
 for(const mesh of a.build(root)){mesh.castShadow=false;mesh.receiveShadow=true;}
 for(const item of a.items)item.geometry.dispose();
 a.items.length=0;
 const light=new T.PointLight(0xffe6c3,17,5.6,2);light.position.set(-11.25,2.91,-1.83);root.add(light);
 return {root,update(x,z){root.visible=x<-1.35&&z>-12.5&&z<6.2;light.visible=root.visible&&x<-7.46&&z>=F.z1-.8&&z<=F.z2+.8;}};
}

// D65 06 · Small service objects make the existing watch and kit rooms look used.
export function addM01ShiftDetails(T,{watch,lockers,low=false}){
 const a=new Assembly(),b=new Assembly();
 const rubber=new T.MeshStandardMaterial({color:0x27323a,roughness:.88});
 const coat=new T.MeshStandardMaterial({color:0x536d78,roughness:.89});
 const metal=new T.MeshStandardMaterial({color:0x858f91,metalness:.61,roughness:.63});
 const paint=new T.MeshStandardMaterial({color:0x95816e,roughness:.84});
 const box=(g,m,x,y,z,w,h,d)=>{const o=new T.BoxGeometry(w,h,d);g.add(o,m,matrix([x,y,z]));o.dispose();};
 // Note cassettes on the existing radio-bay's shelves, staggered rather than repeated all over.
 for(const [j,Y] of [.75,1.255,1.746].entries())for(const k of [-1,1]){
  const X=-13.92+.135,Z=-5.85+k*(.08+j*.023);
  box(a,k>0?coat:paint,X,Y+.055,Z,.241,.077,.131);
  box(a,metal,X+.113,Y+.055,Z,.014,.026,.076);
 }
 // Radio charger and retained equipment stand on a wall bracket, clear of the locker aisle.
 box(b,metal,13.933,1.468,-2.628,.312,.061,.67);
 for(const Z of [-2.856,-2.407])box(b,metal,14.149,1.356,Z,.142,.227,.072);
 box(b,rubber,13.936,1.533,-2.625,.242,.082,.513);
 for(const Z of [-2.787,-2.620,-2.453]){
  box(b,coat,13.945,1.622,Z,.118,.15,.105);
  box(b,metal,13.939,1.720,Z,.042,.076,.044);
 }
 for(const [g,p] of [[a,watch],[b,lockers]]){for(const m of g.build(p))m.receiveShadow=true;for(const it of g.items)it.geometry.dispose();g.items.length=0;}
}

