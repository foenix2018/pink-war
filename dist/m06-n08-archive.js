import {Assembly,bevelBox,matrix,limb} from './geo.js';
export const M06_N08_TERMINAL=Object.freeze({x:0,z:-63.4,hx:.8,hz:.6,height:1.10});
export function createM06N08Archive(T,parent,M,{low=false,makeLabel,staticBody=null}={}){
 const D=M06_N08_TERMINAL,root=new T.Group();root.name='N-08 / station d’archive reliée au socle';
 root.position.set(D.x,0,D.z);parent.add(root);
 const a=new Assembly(),bezel=new Assembly(),trayArt=new Assembly(),tilt=-.46;
 const add=(g,m,p=[0,0,0],r=[0,0,0],target=a)=>{target.add(g,m,matrix(p,r));g.dispose();};
 const b=(m,s,p,r=[0,0,0],bevel=.024,target=a)=>add(bevelBox(...s,Math.min(bevel,...s.map(v=>v*.23)),1),m,p,r,target);
 const foot=(x,z)=>add(new T.CylinderGeometry(.055,.058,.027,6),M.steel,[x,.108,z]);
 b(M.dark,[1.58,.08,1.14],[0,.04,0],[],.038);
 for(const x of [-.60,.60])for(const z of [-.45,.42])foot(x,z);
 b(M.graphite,[1.29,.62,.92],[0,.42,-.07],[],.064);
 b(M.steel,[1.32,.40,.093],[0,.509,.403],[],.034);
 b(M.dark,[1.12,.29,.035],[0,.515,.439],[],.013);
 for(const x of [-.39,-.27,-.15,.15,.27,.39])b(M.graphite,[.066,.15,.021],[x,.514,.457],[],.007);
 for(const x of [-.65,.65]){
  b(M.oxidised,[.137,.74,.84],[x,.477,-.035],[],.043);
  b(M.dark,[.12,.35,.052],[x,.585,.421],[],.014);
 }
 const face=new T.Group();face.position.set(0,.864,.222);face.rotation.x=tilt;root.add(face);
 b(M.steel,[1.50,.408,.107],[0,0,.002],[],.046,bezel);
 b(M.dark,[1.37,.342,.050],[0,0,.057],[],.035,bezel);
 b(M.black,[.69,.214,.037],[-.23,.019,.083],[],.019,bezel);
 for(const x of [-.59,.59])b(M.oxidised,[.048,.266,.017],[x,-.014,.091],[],.009,bezel);
 const state=new T.MeshBasicMaterial({color:0x91644c,toneMapped:false});
 for(const x of [.33,.41,.49])b(state,[.043,.026,.014],[x,.071,.089],[],.004,bezel);
 b(M.black,[.315,.096,.037],[.41,-.073,.092],[],.013,bezel);
 const drawer=new T.Group();drawer.position.set(.41,-.073,.103);face.add(drawer);
 b(M.graphite,[.262,.055,.092],[0,0,.018],[],.012,trayArt);
 b(M.steel,[.164,.018,.024],[0,.004,.064],[],.005,trayArt);
 // Three short sheathed looms terminate in the existing column's southern plinth.
 for(const x of [-.22,0,.22]){
  b(M.dark,[.14,.20,.14],[x,.203,-.496],[],.016);
  add(limb([x,.177,-.55],[x,.034,-.80],.024,.024,6),M.black);
  add(limb([x,.034,-.80],[x,.034,-1.47],.024,.024,6),M.black);
 }
 b(M.oxidised,[.78,.057,1.00],[0,.029,-1.01],[],.016);
 b(M.steel,[.82,.095,.15],[0,.048,-1.47],[],.012);
 if(makeLabel){
  const readout=makeLabel(['JOURNAL N-08','ARCHIVE LOCALE'],.623,.167,{accent:'#f6ae8f'});
  readout.position.set(-.23,.018,.107);face.add(readout);
 }
 for(const [batch,group] of [[a,root],[bezel,face],[trayArt,drawer]]){if(batch===a&&staticBody)root.add(staticBody);else batch.build(group);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;}
 return {root,drawer,setState(read,available){
  state.color.setHex(read?0x7af0bb:available?0xffc079:0x91644c);
  drawer.position.z=read?.174:.103;root.userData.archiveState=read?'read':available?'available':'locked';
 }};
}
