import {Assembly, limb, matrix, profile} from './geo.js';

// A poseable receive-only prop for the enclave story. Its switches mirror
// mission state; the 3D model does not own activation or save logic.
export function createEnclaveReceiver(T,{top,low=false,M}){
 const root=new T.Group();root.name='N02 / Récepteur du marché des Épars';
 const batch=new Assembly();
 const put=(geometry,material,p=[0,0,0],r=[0,0,0])=>{
  batch.add(geometry,material,matrix(p,r),!low);geometry.dispose();
 };
 const box=(m,p,w,h,d)=>put(new T.BoxGeometry(w,h,d),m,p);
 const rod=(m,a,b,r=.012,n=6)=>put(limb(a,b,r,r,n),m);
 const cyl=(m,p,r,h,front=false,n=10)=>put(new T.CylinderGeometry(r,r,h,n),m,p,[front?Math.PI/2:0,0,0]);
 const pz=-.255;
 for(const x of [-.241,.241])for(const z of [-.390,-.128])cyl(M.black,[x,top+.018,z],.027,.036);
 const side=[[-.194,.036],[-.194,.215],[-.151,.270],[.083,.270],[.183,.219],[.183,.044],[.153,.036]];
 put(profile(side,.638,.009),M.plate,[0,top,pz]);
 put(profile([[-.028,.051],[-.028,.219],[-.004,.232],[.015,.212],[.015,.062],[0,.051]],.598,.005),M.dark,[0,top,-.070]);
 box(M.steel,[-.099,top+.164,-.050],.273,.106,.022);
 box(M.screenOff,[-.099,top+.164,-.037],.246,.077,.010);
 const screen=new T.Mesh(new T.PlaneGeometry(.219,.052),M.screenOff);
 screen.name='N02 / État du récepteur';
 screen.position.set(-.099,top+.167,-.031);root.add(screen);

 for(const x of [-.223,-.168,-.113])cyl(M.steel,[x,top+.092,-.041],.015,.021,true,8);
 for(const x of [.080,.185]){
  cyl(M.black,[x,top+.108,-.038],.030,.027,true,10);
  cyl(M.steel,[x,top+.108,-.022],.021,.009,true,10);
  box(M.white,[x,top+.120,-.016],.005,.011,.003);
 }
 for(let i=0;i<5;i++){
  box(M.black,[.131,top+.167+i*.008,-.049],.125,.003,.014);
  box(M.black,[.006+i*.026,top+.273,pz],.013,.003,.153);
 }
 for(const s of [-1,1]){
  const x=s*.299;
  box(M.black,[x,top+.139,-.047],.035,.172,.037);
  rod(M.steel,[x,top+.066,-.035],[x,top+.066,-.002]);
  rod(M.steel,[x,top+.202,-.035],[x,top+.202,-.002]);
  rod(M.steel,[x,top+.066,-.002],[x,top+.202,-.002]);
 }
 const ax=.242,az=-.383;
 cyl(M.steel,[ax,top+.283,az],.024,.033);
 cyl(M.black,[ax,top+.308,az],.017,.024);
 rod(M.black,[ax,top+.317,az],[ax+.044,top+.847,az-.029],.006,low?6:8);
 rod(M.steel,[ax+.044,top+.847,az-.029],[ax+.058,top+.987,az-.039],.0035,6);
 const state={available:null,done:null};
 const setState=(done,{available=false}={})=>{
  if(state.done===done&&state.available===available)return;
  state.done=done;state.available=available;
  screen.material=done?M.green:available?M.amber:M.screenOff;
 };
 const meshes=batch.build(root);
 for(const item of batch.items)item.geometry.dispose();
 batch.items.length=0;
 return {root,screen,setState,meshCount:meshes.length+1,indicator:[.229,top+.086,-.035]};
}
