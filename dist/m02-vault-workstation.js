import {Assembly, limb, matrix, profile} from './geo.js';

// HELIX vault console, in metres. +Z points toward the approach after the
// caller turns the group toward the original interaction coordinate.
export function createVaultWorkstation(T,{w,d,h,low=false,M,screenMaterial}){
 const root=new T.Group();root.name='N02 / Poste d’archives HELIX';
 const batch=new Assembly();
 const put=(g,m,p=[0,0,0],r=[0,0,0])=>{batch.add(g,m,matrix(p,r),!low);g.dispose();};
 const box=(m,p,x,y,z)=>put(new T.BoxGeometry(x,y,z),m,p);
 const rod=(m,a,b,r=.012)=>put(limb(a,b,r,r,6),m);
 const D=d/2,W=w/2;
 // Broad angled plinth, closed service pedestal and chamfered metal worktop.
 for(const x of [-W+.115,W-.115])box(M.dark,[x,.032,0],.17,.064,d-.15);
 const body=[[-D+.08,.06],[-D+.08,h-.17],[D-.22,h-.17],[D-.10,h-.29],[D-.10,.105],[D-.15,.06]];
 put(profile(body,w-.19,.015),M.paintedMetal);
 const top=[[-D+.045,h-.169],[-D+.045,h-.081],[-D+.084,h-.04],[D-.12,h-.04],[D-.040,h-.099],[D-.040,h-.154]];
 put(profile(top,w-.042,.012),M.plate);
 box(M.dark,[0,h-.204,D-.10],w-.234,.138,.027);
 for(const x of [-W+.21,W-.21])box(M.steel,[x,.491,D-.103],.055,.622,.036);
 for(let i=0;i<5;i++)box(M.black,[-.245,.36+i*.042,D-.081],.242,.014,.013);
 for(const x of [-W+.123,W-.123])rod(M.steel,[x,.579,D-.076],[x,.79,D-.076],.017);
 box(M.black,[.256,h-.029,.31],.385,.029,.25);
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(M.steel,[.143+.071*i,h-.010,.267+.062*j],.052,.014,.042);

 // Display is visibly supported and points toward the player instead of a wall.
 box(M.dark,[-.19,h-.017,-.473],.329,.046,.31);
 rod(M.steel,[-.19,h+.003,-.503],[-.19,h+.28,-.503],.039);
 const sx=-.063,sy=h+.376,sz=-.477,pitch=-.12;
 put(profile([[-.049,-.225],[-.049,.208],[-.022,.231],[.045,.22],[.055,-.211],[.027,-.232]],.925,.013),M.dark,[sx,sy,sz],[pitch,0,0]);
 put(new T.BoxGeometry(.851,.382,.018),M.steel,[sx,sy+.004,sz+.053],[pitch,0,0]);
 put(new T.BoxGeometry(.821,.352,.014),M.black,[sx,sy+.005,sz+.064],[pitch,0,0]);
 const screen=new T.Mesh(new T.PlaneGeometry(.795,.325),screenMaterial);
 screen.name='N02 / Écran des archives HELIX';
 screen.position.set(sx,sy+.006,sz+.074);screen.rotation.x=pitch;root.add(screen);

 // A removable archive module lies in a genuine dock with rails and locating key.
 const dx=-.252,dz=.255,t=h-.036;
 box(M.dark,[dx,t+.019,dz],.351,.044,.367);
 for(const x of [dx-.153,dx+.153])box(M.steel,[x,t+.054,dz],.037,.051,.340);
 box(M.black,[dx,t+.054,dz-.156],.266,.051,.037);
 for(const x of [dx-.085,dx+.087])cyl(x);
 function cyl(x){put(new T.CylinderGeometry(.010,.010,.010,6),M.steel,[x,t+.044,dz+.13]);}
 const cartridge=new T.Group();cartridge.name='N02 / Module de décryptage';root.add(cartridge);
 const insert=(g,m,p)=>{const a=new T.Mesh(g,m);a.position.set(...p);cartridge.add(a);};
 insert(profile([[-.141,.053],[-.141,.104],[-.121,.122],[.103,.122],[.137,.101],[.137,.053]],.256,.006),M.plate,[dx,t,dz]);
 insert(new T.BoxGeometry(.173,.008,.087),M.helixWhite,[dx,t+.121,dz]);
 insert(new T.BoxGeometry(.128,.009,.012),M.helixRed,[dx,t+.126,dz+.009]);
 insert(new T.BoxGeometry(.144,.015,.017),M.steel,[dx,t+.075,dz+.144]);
 const status=new T.Mesh(new T.BoxGeometry(.074,.022,.005),M.screenOff);
 status.name='N02 / Témoin du module HELIX';status.position.set(dx,t+.060,dz+.190);root.add(status);
 const setState=(done,{available=false}={})=>{
  cartridge.visible=!done;
  status.material=done?M.screenOff:available?M.amber:M.screenOff;
 };
 const meshes=batch.build(root);
 for(const item of batch.items)item.geometry.dispose();
 batch.items.length=0;
 return {root,screen,cartridge,status,setState,meshCount:meshes.length+6};
}
