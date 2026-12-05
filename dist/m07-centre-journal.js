import {Assembly,bevelBox,matrix} from './geo.js';
export const CENTRE_JOURNAL_MOUNT=Object.freeze({x:52.19,z:-20,y:1.43,width:.75,height:.70});
export function createM07CentreJournal(T,parent,{ground,low=false,makeLabel}={}){
 const D=CENTRE_JOURNAL_MOUNT,root=new T.Group();root.name='Centre / journal de service sur le jambage';
 root.position.set(D.x,ground+D.y,D.z);parent.add(root);
 const dark=new T.MeshStandardMaterial({color:0x1c2a30,roughness:.65,metalness:.45});
 const paint=new T.MeshStandardMaterial({color:0x5d7979,roughness:.75,metalness:.22});
 const trim=new T.MeshStandardMaterial({color:0x8b9b9d,roughness:.69,metalness:.57});
 const status=new T.MeshBasicMaterial({color:0x98bfc0,toneMapped:false});
 const a=new Assembly(),b=(m,s,p,r=[0,0,0],rad=.018)=>{
  const g=bevelBox(...s,Math.min(rad,...s.map(v=>v*.23)),1);a.add(g,m,matrix(p,r));g.dispose();
 };
 b(dark,[.739,.637,.070],[0,0,.041],[],.021);
 for(const x of [-.322,.322]){
  b(trim,[.046,.58,.072],[x,-.01,.087],[],.007);
  for(const y of [-.235,.243]){
   const g=new T.CylinderGeometry(.018,.018,.024,6);a.add(g,trim,matrix([x,y,.131],[Math.PI/2,0,0]));g.dispose();
  }
 }
 b(paint,[.65,.53,.118],[0,.015,.136],[],.040);
 b(dark,[.55,.275,.032],[0,.046,.202],[],.019);
 b(trim,[.71,.075,.263],[0,.309,.159],[-.14,0,0],.025);
 b(dark,[.42,.075,.038],[0,-.179,.205],[],.010);
 b(status,[.047,.031,.013],[-.179,-.177,.229],[],.004);
 b(trim,[.14,.043,.027],[.145,-.179,.225],[],.006);
 // Flexible drops into the protective channel secured against the building.
 b(dark,[.104,.134,.116],[.242,-.293,.105],[],.014);
 b(trim,[.043,.60,.037],[.242,-.628,.051],[],.006);
 for(const y of [-.42,-.75,-.91])b(dark,[.099,.044,.048],[.242,y,.058],[],.006);
 a.build(root);for(const q of a.items)q.geometry.dispose();a.items.length=0;
 if(makeLabel){const plate=makeLabel(.504,.223);plate.position.set(0,.046,.222);root.add(plate);}
 return {root,setState(done){status.color.setHex(done?0x70d6b3:0x98bfc0);root.userData.journalRead=!!done;}};
}
