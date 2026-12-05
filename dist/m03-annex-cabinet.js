import {Assembly, limb, matrix, profile} from './geo.js';

// The medical island keeps its original collider and aisle. Visible panels,
// internal shelves and supplies make a usable dispensary cabinet, not cover art.
export function createAnnexCabinet(T,{w,d,h,low=false,M}){
 const root=new T.Group();root.name='N03 / Armoire de soins de l’annexe';
 const a=new Assembly(), W=w/2, D=d/2;
 const put=(g,m,p=[0,0,0],r=[0,0,0])=>{a.add(g,m,matrix(p,r),!low);g.dispose();};
 const box=(m,p,w0,h0,d0)=>put(new T.BoxGeometry(w0,h0,d0),m,p);
 const rod=(m,s,e,r=.014,n=6)=>put(limb(s,e,r,r,n),m);
 const vial=(m,p,r,h0)=>put(new T.CylinderGeometry(r*.88,r,h0,low?7:10),m,p);
 // Feet, plinth and curved shoulder seams stay bounded by the authored footprint.
 for(const x of [-W+.17,W-.17])for(const z of [-D+.122,D-.142])
  box(M.rubber,[x,.025,z],.17,.050,.181);
 box(M.dark,[0,.081,0],w-.18,.073,d-.16);
 box(M.galva,[0,h*.53,-D+.052],w-.068,h-.136,.075);
 const side=[[-D+.014,.102],[-D+.014,h-.07],[-D+.052,h-.024],[D-.115,h-.024],[D-.052,h-.085],[D-.052,.116],[D-.087,.102]];
 for(const x of [-W+.052,W-.052])put(profile(side,.071,.011),M.paint,[x,0,0]);
 box(M.paint,[0,h-.039,0],w-.098,.068,d-.092);
 box(M.galva,[0,.683,0],w-.111,.066,d-.092);
 for(const x of [-W*.50,W*.50]){
  // Two independently supported drawers with insets and oval pull handles.
  for(const y of [.265,.49]){
   box(M.dark,[x,y,D-.093],W-.088,.19,.075);
   box(M.white,[x,y,D-.051],W-.132,.151,.025);
   rod(M.galva,[x-.113,y,D-.028],[x-.113,y,D-.020]);
   rod(M.galva,[x+.113,y,D-.028],[x+.113,y,D-.020]);
   rod(M.galva,[x-.113,y,D-.020],[x+.113,y,D-.020]);
  }
  // Contents sit on two shelves behind the door, not pasted to its face.
  for(const y of [.973,1.289]){
   box(M.galva,[x,y,-.021],W-.11,.037,d-.19);
   for(let j=0;j<3;j++){
    const u=x-W*.29+j*W*.27,zz=j===2?-.15:.048;
    if(j===0){
     box(M.white,[u,y+.083,zz],.124,.126,.174);
     box(M.red,[u,y+.083,zz+.088],.073,.022,.005);
    }else{
     const r=j===1?.036:.044;
     vial(j===1?M.paint:M.white,[u,y+.084,zz],r,.127);
     vial(M.rubber,[u,y+.157,zz],r*.72,.024);
    }
   }
  }
  // Glazed door in a metal frame with a raised seal and a grip.
  const zz=D-.068,half=W*.442;
  box(M.glass,[x,1.201,zz],2*half-.046,.911,.024);
  for(const q of [-1,1]){
    box(M.galva,[x+q*half,1.198,zz],.041,1.01,.058);
    box(M.galva,[x,1.198+q*.503,zz],2*half,.045,.058);
  }
  const grip=x+(x<0?1:-1)*half*.78;
  rod(M.galva,[grip,1.084,zz+.021],[grip,1.084,zz+.044]);
  rod(M.galva,[grip,1.323,zz+.021],[grip,1.323,zz+.044]);
  rod(M.galva,[grip,1.084,zz+.044],[grip,1.323,zz+.044]);
 }
 box(M.dark,[0,1.686,D-.041],.254,.064,.017);
 box(M.neonCyan,[0,1.691,D-.03],.130,.012,.005);
 a.build(root);
 for(const item of a.items)item.geometry.dispose();
 a.items.length=0;
 return root;
}
