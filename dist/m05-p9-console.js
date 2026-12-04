import {Assembly,bevelBox,matrix} from './geo.js';
export const M05_P9_DESK=Object.freeze({x:-72,z:36,hx:2.2,hz:.6,height:1.10});
export const M05_P9_STATES=Object.freeze({
 off:Object.freeze({level:0,color:0xbb6557}),
 starting:Object.freeze({level:.55,color:0xffbb60}),
 running:Object.freeze({level:1,color:0x5bddb1}),
});

export function createM05P9Console(T,parent,M,{low=false,signTex}={}){
 const D=M05_P9_DESK,root=new T.Group();root.name='P9 / pupitre de mise en service';
 root.position.set(D.x,0,D.z);root.rotation.y=Math.PI;parent.add(root);
 const a=new Assembly(),go=new Assembly();
 const add=(g,m,p=[0,0,0],r=[0,0,0],target=a)=>{target.add(g,m,matrix(p,r));g.dispose();};
 const b=(m,s,p,r=[0,0,0],bevel=.023,target=a)=>add(bevelBox(...s,Math.min(bevel,...s.map(v=>v*.23)),1),m,p,r,target);
 const angle=-.64, top=new T.Group(),c=Math.cos(angle),s=Math.sin(angle);
 top.rotation.x=angle;top.position.set(0,.818,.135);root.add(top);
 b(M.dark,[4.38,.115,1.15],[0,.0575,0],[],.036);
 b(M.steel,[3.93,.48,.88],[0,.457,-.037],[],.065);
 b(M.black,[4.14,.20,.88],[0,.233,-.016],[],.043);
 for(const x of [-1.72,1.72]){
  b(M.steel,[.24,.63,.94],[x,.439,-.03],[.025,0,0],.035);
  b(M.dark,[.48,.45,.024],[x,.481,.42],[],.016);
  for(let i=0;i<5;i++)b(M.steel,[.27,.022,.028],[x,.37+i*.047,.438],[],.003);
 }
 b(M.dark,[3.92,.34,.10],[0,.585,.466],[],.041);
 b(M.steel,[3.46,.046,.078],[0,.743,.477],[],.012);
 for(const x of [-.98,0,.98]){
  b(M.black,[.69,.195,.037],[x,.579,.522],[],.017);
  b(M.steel,[.19,.023,.022],[x,.614,.544],[],.005);
 }
 b(M.steel,[4.34,.54,.11],top.position.toArray(),[angle,0,0],.041);
 const deckPos=(x,y,z)=>[x,.818+y*c-z*s,.135+y*s+z*c];
 b(M.dark,[3.98,.44,.062],deckPos(0,0,.062),[angle,0,0],.022);
 for(const x of [-1.46,-.63,.19]){
  const edge=new T.TorusGeometry(.144,.022,5,low?12:20);
  add(edge,M.steel,[x,.025,.102],[],go);
  add(new T.CircleGeometry(.129,low?14:22),M.screenOff,[x,.025,.109],[],go);
  for(let k=0;k<8;k++){
   const v=Math.PI*.22+k*Math.PI*.21;
   b(M.steel,[.012,.025,.005],[x+Math.sin(v)*.106,.025+Math.cos(v)*.106,.114],[0,0,-v],.002,go);
  }
 }
 b(M.red,[.26,.11,.045],[1.44,.075,.121],[],.019,go);
 add(new T.CylinderGeometry(.076,.085,.08,low?8:12),M.black,[1.44,-.077,.148],[Math.PI/2,0,0],go);
 b(M.steel,[.06,.105,.024],[1.44,-.077,.197],[0,0,-.25],.012,go);
 const status=new T.MeshBasicMaterial({color:M05_P9_STATES.off.color,toneMapped:false});
 for(const x of [.78,.90,1.02])b(status,[.047,.042,.022],[x,.077,.124],[],.007,go);
 const needles=[-1.46,-.63,.19].map(x=>{
  const pivot=new T.Group();pivot.position.set(x,.025,.120);
  const blade=new T.Mesh(new T.BoxGeometry(.012,.098,.006),M.amber);blade.position.y=.044;pivot.add(blade);top.add(pivot);return pivot;
 });
 a.build(root);go.build(top);
 for(const batch of [a,go])for(const q of batch.items)q.geometry.dispose();
 if(signTex){
  const label=new T.Mesh(new T.PlaneGeometry(3.55,.064),new T.MeshBasicMaterial({
   map:signTex('DÉBIT                    PRESSION                  NIVEAU                     DÉMARRAGE P9',{bg:'#242f37',fg:'#e2eee8',w:768,h:48}),toneMapped:false}));
  label.position.set(0,.188,.104);top.add(label);
 }
 let mode='off',value=0;
 function setMode(next){mode=M05_P9_STATES[next]?next:'off';status.color.setHex(M05_P9_STATES[mode].color);root.userData.pumpMode=mode;}
 function update(dt){value+=(M05_P9_STATES[mode].level-value)*(1-Math.exp(-Math.max(0,dt)*1.6));needles.forEach((g,i)=>g.rotation.z=-2.15+value*(3.92-i*.42));}
 setMode('off');update(0);return {root,setMode,update};
}
