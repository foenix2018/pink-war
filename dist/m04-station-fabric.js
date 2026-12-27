import {CONTAINMENT_ROOF} from './m04bis-layout.js?v=janus-station-2';
import {matrix,loft} from './geo.js';

// The drone is on the bridge crane's existing hook. Its stabilisers and lifting
// eyes sit above the work aisle, in the gap between the two rack banks.
export function suspendedSurveyDrone({T,M,b,pipe,region,low=false},x,y,z){
 const batch=region('hangar').a;
 const put=(geometry,material,position,rotation)=>{
  if(material===M.surveyShell&&geometry.attributes.uv){
   const {uv,position:p}=geometry.attributes;
   for(let i=0;i<uv.count;i++)uv.setXY(i,p.getZ(i)*.83+p.getX(i)*.41,p.getY(i)*.86+p.getX(i)*.3);
  }
  batch.add(geometry,material,matrix(position,rotation));geometry.dispose();
 };
 const skin=loft([[0,.05,.06],[.55,.29,.26],[1.6,.47,.42],[2.5,.51,.44],[3.36,.40,.32],[3.85,.29,.23]],low?10:14);
 put(skin,M.surveyShell??M.ivory,[x+2.03,y+.60,z],[0,0,Math.PI/2]);
 for(const side of [-1,1]){
  const X=x-.16,Z=z+side*1.52;
  const outline=new T.Shape();
  for(const [i,[u,v]] of [[.98,.25],[.04,1.95],[-1.28,2.50],[-1.64,2.30],[-.93,.36]].entries()){
   if(i===0)outline.moveTo(u,-v*side);else outline.lineTo(u,-v*side);
  }
  outline.closePath();
  const wing=new T.ExtrudeGeometry(outline,{depth:.085,bevelEnabled:true,bevelSegments:1,bevelThickness:.04,bevelSize:.045});
  put(wing,M.surveyShell??M.ivory,[x,y+.56,z],[-Math.PI/2,0,0]);
  pipe(M.iron,[X-.68,y+.56,Z],[X+.61,y+.56,Z],.245,.19,batch);
  pipe(M.black,[X+.61,y+.56,Z],[X+.65,y+.56,Z],.157,.143,batch);
  pipe(M.steel,[X-.69,y+.56,Z],[X-.61,y+.56,Z],.223,.235,batch);
  // 05: each existing sling ends in a pin and a bolted lifting plate on the shell.
  for(const [u,v] of [[-.64,.27],[.71,.245]]){
   const zz=z+side*v,Y=y+.827;
   b(M.iron,x+u,Y-.019,zz,.237,.065,.187,0,batch);
   pipe(M.steel,[x+u,Y+.061,zz-.052],[x+u,Y+.061,zz+.052],.050,.050,batch);
   pipe(M.black,[x+u,Y+.060,zz],[x,6.683,z],.021,.021,batch);
  }
  pipe(M.iron,[x-.58,y+.37,z+side*.27],[x-.85,y+.07,z+side*.62],.065,.044,batch);
  b(M.rubber,x-.85,y+.09,z+side*.62,.44,.17,.13,0,batch);
 }
 pipe(M.iron,[x+.82,y+.39,z],[x+.82,y+.22,z],.19,.15,batch);
 b(M.glass,x+.94,y+.24,z,.19,.15,.23,0,batch);
}

export function buildStationFabric({T,M,remodel=false,masonry,pink,enamel,low,b,pipe,light,region,select}){
 const halfTurn=Math.PI/2;
 function add(id,g,material,position,rotation=[0,0,0]){
  region(id).a.add(g,material,matrix(position,rotation));g.dispose();
 }
 // All plates sample one atlas. Normals point towards the approach. Backing
 // plates and fasteners are part of the same static material batches as the walls.
 function plate(id,tile,x,y,z,w,h,yaw=0){
  const n=[Math.sin(yaw),Math.cos(yaw)],t=[n[1],-n[0]];
  b(M.iron,x,y,z,w+.09,h+.09,.08,yaw);
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
   uv.setXY(i,((tile%2)*512+2+508*uv.getX(i))/1024,1-(Math.floor(tile/2)*204+17+168*(1-uv.getY(i)))/1024);
  }
  add(id,g,enamel,[x+.043*n[0],y,z+.043*n[1]],[0,yaw,0]);
  for(const u of [-.47,.47])for(const v of [-.40,.40]){
   const X=x+w*u*t[0],Z=z+w*u*t[1];
   pipe(M.steel,[X+n[0]*.036,y+h*v,Z+n[1]*.036],[X+n[0]*.061,y+h*v,Z+n[1]*.061],Math.min(.045,h*.024));
  }
 }
 function trussAlongX(x1,x2,z,y,h,count){
  for(const Y of [y,y+h])b(M.iron,(x1+x2)/2,Y,z,x2-x1,.20,.21);
  const pitch=(x2-x1)/count;
  for(let i=0;i<count;i++){
   const X=x1+i*pitch;
   pipe(M.steel,[X,y+(i%2)*h,z],[X+pitch,y+((i+1)%2)*h,z],.093);
  }
 }
 select('quai');
 // End wall above the old perimeter, axially visible from the train.
 b(masonry,-25.13,7.15,86,1.74,14.3,18.3);
 for(const Z of [77.1,83.0,89.0,94.9]){
  b(M.iron,-24.19,7.15,Z,.16,14.0,.22);
  b(M.steel,-24.02,12.9,Z,.27,.25,.33);
 }
 b(M.rust,-25.13,14.32,86,2.16,.27,18.9);
 plate('quai',0,-24.13,8.05,86,10.8,3.55,halfTurn);
 for(const Z of [80.4,91.6])light(-24.00,10.55,Z,0xffc18c,72,16,halfTurn);
 select('sas');
 plate('sas',1,-3.54,2.36,67.17,1.45,.49,halfTurn);
 // Chamfered corner braces leave the full scanner opening clear.
 if(!remodel)for(const Z of [65.6,71.8]){
  for(const side of [-1,1]){
   pipe(M.iron,[side*1.78,2.68,Z+.16],[side*1.30,3.12,Z+.16],.105);
   b(pink,side*1.86,2.12,Z+.253,.24,.31,.033);
  }
 }

 select('cour');
 // Hyperbolic cooling shells beyond the north perimeter. The open rim folds
 // inward; an arcade below the shell admits the return air.
 for(const [x,z,r,h] of [[-44,-125,20,69],[-85,-95,17,57],[43,-133,15,54]]){
  const profile=[[.95,.095],[1,.14],[.94,.22],[.77,.38],[.63,.57],[.58,.74],[.60,.90],[.66,.974],[.679,.98],[.679,1],[.63,1],[.615,.965],[.58,.905]];
  const shell=new T.LatheGeometry(profile.map(([R,Y])=>new T.Vector2(R*r,Y*h)),low?24:40);
  const uv=shell.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r*1.4,uv.getY(i)*h/5);
  add('cour',shell,masonry,[x,0,z]);
  for(const [f,R] of [[.14,1.006],[.58,.631],[.974,.665]]){
   add('cour',new T.TorusGeometry(R*r,.12,4,low?24:40),M.iron,[x,h*f,z],[Math.PI/2,0,0]);
  }
  const count=low?14:22;
  for(let i=0;i<count;i++){
   const a=2*Math.PI*i/count;
   pipe(M.iron,[x+r*Math.cos(a+.12),0,z+r*Math.sin(a+.12)],[x+r*.94*Math.cos(a),h*.12,z+r*.94*Math.sin(a)],.36,.29);
  }
 }
 // The pipe bridge continues into the off-site cooling works.
 for(const z of [-106,-110])trussAlongX(-95,53,z,10.7,2.8,32);
 for(const x of [-91,-66,-35,-5,24,51]){
  for(const z of [-106,-110])b(masonry,x,5.4,z,1.20,10.8,1.30);
  b(M.steel,x,10.6,-108,1.6,.38,5.3);
 }
 pipe(M.rust,[-95,11.44,-108],[53,11.44,-108],.69);
 for(const [x,w,h] of [[-24,20,13],[22,22,17]]){
  b(masonry,x,h/2,-34,w,h,4.7);
  for(const side of [-1,1]){
   b(M.iron,x+side*(w/2-.23),h/2,-31.58,.38,h,.26);
   pipe(M.steel,[x+side*w*.36,2.3,-31.25],[x+side*w*.36,h+.38,-31.25],.21);
  }
  b(M.rust,x,h+.19,-34,w+.48,.38,5.1);
  for(let i=-2;i<=2;i++){
   b(M.iron,x+i*2.35,h-1.6,-31.58,2.11,1.16,.16);
   for(const v of [-.32,0,.32])b(M.steel,x+i*2.35,h-1.60+v,-31.44,2.06,.08,.15);
  }
 }
 plate('cour',2,22,9.3,-31.57,8.6,2.85);
 select('hangar');
 plate('hangar',3,-91.64,6.76,28.0,8.0,2.65,halfTurn);
 for(const Z of [10.43,26.8,42.4]){
  trussAlongX(-91.4,-40.7,Z,9.8,1.5,16);
  for(const X of [-87,-45])pipe(M.iron,[X,9.84,Z],[X+(X<-65?-3:3),7.07,Z],.16);
 }
 select('atelier');
 plate('atelier',4,52,3.56,25.72,3.0,.99,Math.PI);
 select('relais-est');
 plate('relais-est',5,91.70,2.56,26.30,2.48,.81,-halfTurn);
 // Oil-level sight glass, flange, gauge and sample cock on the real transformer.
 for(const Y of [.67,1.60])pipe(M.steel,[85.35,Y,36.64],[84.99,Y,36.64],.10);
 pipe(M.black,[85.03,.68,36.64],[85.03,1.62,36.64],.088);
 pipe(M.amber,[85.03,.76,36.64],[85.03,1.31,36.64],.091);
 select('maintenance');
 plate('maintenance',6,-1.72,2.23,-37.4,1.76,.58,halfTurn);
 select('anneau');
 // The hall bears on the existing perimeter walls. Keep a high clerestory
 // between their cap and the canopy, and leave the breach open to the sky.
 for(const bay of CONTAINMENT_ROOF){
  b(M.roof,bay.x,bay.y+bay.height/2,bay.z,2*bay.hx,bay.height,2*bay.hz);
 }
 for(const side of [-1,1]){
  const X=side*59.7;
  for(const z of [-44,-55,-67,-79,-92]){
   b(M.iron,X,14.01,z,.56,8.52,.62);
   b(M.steel,X,10.05,z,.88,.25,.97);
   pipe(M.iron,[X,14,z],[X-side*3,17.74,z],.18);
  }
  b(M.iron,X,17.95,-69,.63,.66,52);
  b(M.steel,side*9.15,18.05,-63.9,.32,.49,28.5);
 }
 for(const z of [-46,-55,-66,-76,-90]){
  // Interrupted trusses abut the trimmers on both sides of the opening.
  for(const side of [-1,1]){
   const x1=side<0?-59.7:9.2,x2=side<0?-9.2:59.7;
   trussAlongX(x1,x2,z,16.3,1.65,14);
   light(side*24,16.1,z,0xffc18c,74,19);
  }
 }
 for(const z of [-49.9,-77.12])trussAlongX(-9.24,9.24,z,17.04,.93,6);
 // Annular crane around the existing core. Spokes return to its steel uprights.
 const zCore=-64,r=10.4,Y=9.0;
 for(const [R,H,thickness] of [[r,Y,.27],[r-.82,Y,.24],[r,Y+1.12,.055],[r,Y+.58,.038]]){
  add('anneau',new T.TorusGeometry(R,thickness,6,low?40:64),H===Y?M.iron:M.yellow,[0,H,zCore],[Math.PI/2,0,0]);
 }
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,S=Math.sin(a),C=Math.cos(a);
  pipe(M.steel,[r*S,Y,zCore+r*C],[r*S,Y+1.14,zCore+r*C],.045);
  pipe(M.iron,[r*S,Y,zCore+r*C],[(r-.9)*S,Y,zCore+(r-.9)*C],.13);
  if(i%3===0)pipe(M.iron,[4.7*S,Y-2.8,zCore+4.7*C],[r*S,Y,zCore+r*C],.19,.14);
 }
 plate('anneau',7,9.52,4.04,-50.59,1.16,.38);
 select('portique');
 plate('portique',8,7.3,8.38,-95.43,1.78,.59);
 for(const x of [-8.7,8.7]){
  b(M.iron,x,11.4,-91.0,.21,.23,8.70);
  for(const Z of [-93.85,-87.56])pipe(M.iron,[x,11.4,Z],[x,10.89,Z],.10);
  b(pink,x,10.09,-90.0,.98,2.60,.05);
  b(M.steel,x,11.36,-90.0,1.12,.13,.11);
 }
 select('archive');
 plate('archive',9,0,1.77,-78.69,2.98,.98);
 // Wall-mounted service records leave both approaches to the console free.
 for(const side of [-1,1]){
  const X=side*3.69,Z=-78.79;
  for(const level of [1.01,1.59,2.17]){
   b(M.iron,X,level,Z,1.21,.06,.33);
   for(let j=0;j<7;j++){
    const bx=X+(j-3)*.153,ht=.30+.043*((j+Math.round(level*10))%4);
    b(j%3===0?M.red:M.rust,bx,level+.036+ht/2,Z,.126,ht,.25);
    b(M.ivory,bx,level+.11,Z+.135,.087,.051,.011);
   }
  }
  for(const dx of [-.57,.57])b(M.steel,X+dx,1.7,-78.94,.046,1.59,.074);
 }
 select(null);
}
