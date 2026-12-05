import {Assembly,bevelBox,matrix} from './geo.js';
import {createModernSwitch} from './modern-switch.js';

export const M04_BADGE_READER=Object.freeze({x:1.26,z:69.56,hx:.37,hz:.43,height:1.58});

function parts(T){
 const a=new Assembly();
 const add=(g,m,p=[0,0,0],r=[0,0,0])=>{a.add(g,m,matrix(p,r));g.dispose();};
 const box=(m,s,p,r=[0,0,0],b=.018)=>add(bevelBox(...s,Math.min(b,...s.map(v=>v*.23)),1),m,p,r);
 const finish=root=>{a.build(root);for(const q of a.items)q.geometry.dispose();a.items.length=0;};
 return {a,add,box,finish};
}

export function createM04InspectionGate(T,o,M,{low=false}={}){
 const group=new T.Group();group.name='JANUS / profilé de détection instrumenté';
 group.position.set(o.x,o.y||0,o.z);
 const {add,box,finish}=parts(T),d=o.hz*2,w=o.hx*2,h=o.height;
 const side=o.x>0?-1:1;
 // Folded service spine with sloping shoulders; flanges and base share the floor datum.
 const s=new T.Shape();
 s.moveTo(-d*.46,.105);s.lineTo(-d*.46,h-.34);s.lineTo(-d*.35,h-.06);s.lineTo(d*.35,h-.06);
 s.lineTo(d*.46,h-.34);s.lineTo(d*.46,.105);s.closePath();
 const shell=new T.ExtrudeGeometry(s,{depth:w*.61,bevelEnabled:true,bevelSize:.034,bevelThickness:.026,bevelSegments:1,steps:1});
 shell.translate(0,0,-w*.305);shell.rotateY(Math.PI/2);add(shell,M.steel);
 for(const end of [-1,1]){
  const z=end*d*.35;
  box(M.dark,[w-.032,.115,.59],[0,.0575,z],[],.024);
  box(M.blue,[w*.75,h-.28,.16],[0,(h-.28)/2+.14,z],[],.043);
  box(M.dark,[.046,h-.66,.24],[side*w*.43,h*.52,z],[],.012);
  box(M.ledBlue,[.018,h-.94,.062],[side*w*.468,h*.54,z],[],.008);
  for(const off of [-.22,.22]){
   const bolt=new T.CylinderGeometry(.032,.032,.024,6);
   add(bolt,M.steel,[side*w*.36,.122,z+off]);
  }
 }
 box(M.dark,[w-.03,.091,d-.29],[0,.151,0],[],.025);
 box(M.blue,[w*.61,.081,d*.59],[0,h-.051,0],[],.024);
 box(M.dark,[.047,1.03,d*.49],[side*w*.37,1.25,0],[],.021);
 for(let i=0;i<(low?5:8);i++)box(M.blue,[.025,.043,d*.40],[side*w*.405,.84+i*.101,0],[],.008);
 const glass=new T.BoxGeometry(.046,.16,d*.46);
 add(glass,M.dark,[side*w*.383,1.92,0]);
 for(const z of [-.36,-.18,0,.18,.36])box(M.ledCyan,[.011,.036,.055],[side*w*.421,1.92,z],[],.005);
 finish(group);return group;
}

export function createM04BadgeReader(T,parent,M,{low=false}={}){
 const D=M04_BADGE_READER,group=new T.Group();group.name='JANUS / lecteur de badge sur socle ancré';
 group.position.set(D.x,0,D.z);parent.add(group);
 const {a,add,box,finish}=parts(T);
 box(M.dark,[.74,.092,.83],[0,.046,0],[],.023);
 box(M.steel,[.53,.125,.51],[0,.15,-.025],[],.028);
 box(M.blue,[.57,1.16,.53],[0,.79,-.08],[],.063);
 box(M.dark,[.61,.91,.108],[0,1.013,.217],[],.030);
 box(M.steel,[.60,.101,.38],[0,1.48,.079],[-.12,0,0],.021);
 box(M.dark,[.48,.16,.031],[0,1.36,.282],[],.015);
 for(const side of [-1,1]){
  const x=.287*side;
  box(M.steel,[.056,.78,.053],[x,.79,.193],[],.01);
  box(M.yellow,[.076,.054,.022],[x,.455,.237],[],.009);
  for(const z of [-.31,.31])add(new T.CylinderGeometry(.036,.036,.032,6),M.steel,[side*.29,.105,z]);
 }
 for(let i=0;i<5;i++)box(M.dark,[.022,.025,.29],[-.29,.34+i*.046,-.074],[],.004);
 // Controls occupy the recessed service plate rather than the centre of the passage.
 const control=createModernSwitch(T,group,{y:.956,z:.258,scale:.69,variant:'access',id:'scanner',
  label:'BADGE JANUS',onLabel:'PASSAGE OUVERT',offLabel:'PRÉSENTER LE BADGE',materials:{metal:M.steel,paint:M.blue,dark:M.dark},batch:a,low});
 finish(group);
 return {group,control};
}
