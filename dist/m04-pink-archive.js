import {createContactShadows} from './contact-shadows.js';

export const ARCHIVE_FURNITURE=Object.freeze({
 desk:Object.freeze({x:0,z:-77.6,y:0,w:4,d:1}),
 seat:Object.freeze({x:-1.78,z:-75.99}),
 shelf:Object.freeze({x:3.65,z:-78.30}),
 light:Object.freeze({x:-1.34,y:1.591,z:-77.39}),
 folio:Object.freeze({x:-.78,y:1.004,z:-77.282})
});
const A=ARCHIVE_FURNITURE;
const part=(dx,y,dz,w,h,d)=>({x:A.desk.x+dx,z:A.desk.z+dz,y,hx:w*.5,hz:d*.5,height:h,surface:'metal'});
export function archiveDeskShotParts(){
 return [
  part(0,.873,0,3.99,.097,.996),
  ...[-1,1].flatMap(s=>[-1,1].map(t=>part(s*1.76,0,t*.407,.16,.89,.16))),
  part(-1.11,.162,-.025,.73,.71,.83),part(1.16,.241,-.028,.77,.628,.82),
  part(.23,.992,.068,1.43,.457,.61)
 ];
}

export function paintArchiveDesk({b,pipe,M,low,top}){
 const {x,z}=A.desk;
 const W=(m,u,y,v,w,h,d)=>b(m,x+u,y,z+v,w,h,d);
 const P=(m,u,y,v,U,Y,V,r)=>pipe(m,[x+u,y,z+v],[x+U,Y,z+V],r);
 W(M.iron,0,.901,0,3.993,.080,.999);
 W(top,0,.951,0,3.962,.039,.978);
 W(M.steel,0,.934,.498,3.94,.035,.021);
 W(M.black,0,.860,.434,3.71,.072,.054);
 for(const u of [-1.76,1.76])for(const v of [-.407,.407]){
  W(M.iron,u,.477,v,.111,.765,.119);
  W(M.black,u,.051,v,.193,.102,.193);W(M.steel,u,.142,v,.151,.083,.162);
  if(!low)W(M.rust,u,.553,v+.056,.065,.185,.018);
 }
 for(const s of [-1,1]){
  const X=s<0?-1.11:1.16,base=s<0?.162:.241;
  W(M.iron,X,.533,-.025,.75,.70,.819);
  W(M.blue,X,.548,.371,.697,.668,.047);
  for(const [i,y] of [base+.13,base+.30,.75].entries()){
   W(M.black,X,y,.410,.657,.146,.039);
   W(i===0?M.blue:M.rust,X,y,.434,.617,.111,.038);
   for(const u of [-.12,.12])W(M.steel,X+u,y+.013,.461,.024,.027,.059);
   W(M.steel,X,y+.018,.489,.244,.020,.025);
   W(M.ivory,X+.215,y-.021,.455,.079,.033,.011);
  }
  P(M.iron,s*1.78,.311,-.415,s*.77,.756,-.419,.045);
 }
 W(M.black,0,.82,-.365,2.24,.088,.083);
 for(const u of [-.14,.083,.277]){
  P(u>.2?M.red:M.black,u,.944,-.30,u,.78,-.392,.026);
  P(u>.2?M.red:M.black,u,.78,-.392,u*.6,.575,-.444,.024);
  P(u>.2?M.red:M.black,u*.6,.575,-.444,1.23,.57,-.443,.019);
 }
 // Dedicated hardwired reading lamp and open folio, not a second decorative lamp.
 const l=A.light,f=A.folio;
 b(M.iron,-1.62,1.020,-77.651,.27,.11,.21);
 pipe(M.steel,[-1.62,1.042,-77.651],[-1.715,1.29,-77.68],.029);
 pipe(M.steel,[-1.715,1.29,-77.68],[-1.53,1.576,-77.521],.030);
 pipe(M.iron,[-1.53,1.576,-77.521],[-1.424,1.665,-77.434],.045);
 const line=[l.x+.056,l.y-.043,l.z+.011];
 pipe(M.black,[-1.426,1.656,-77.442],[l.x,l.y,l.z],.103,.164);
 pipe(M.amber,[l.x,l.y,l.z],line,.146,.097);
 b(M.iron,f.x,.979,f.z,.539,.034,.369);
 for(const s of [-1,1]){
  b(M.ivory,f.x+s*.128,.999,f.z,.247,.021,.347);
  for(let i=0;i<5;i++)b(M.blue,f.x+s*.128,1.011,f.z-.12+i*.048,.151+(i%2)*.024,.0037,.008);
 }
 b(M.rust,f.x,1.014,f.z,.012,.008,.331);
 P(M.steel,-.57,1.019,.134,-.43,1.021,.151,.011);
 // Slim flat enclosure added at the rear edge, leaving the CRT face clear.
 W(M.blue,1.50,1.083,-.235,.495,.209,.423);W(M.black,1.50,1.107,-.015,.405,.124,.038);
 W(M.amber,1.64,1.136,.008,.029,.019,.011);
 for(const u of [1.32,1.45])W(M.steel,u,1.095,.015,.082,.022,.031);
}

export function paintArchiveShelf({b,pipe,M,low},x,z){
 const W=(m,u,y,v,w,h,d)=>b(m,x+u,y,z+v,w,h,d);
 W(M.black,0,.071,0,1.154,.142,.83);
 W(M.blue,0,.989,-.375,1.131,1.792,.074);
 W(M.iron,0,1.859,0,1.148,.091,.826);
 for(const u of [-.544,.544])for(const v of [-.348,.348]){
  W(M.iron,u,.992,v,.064,1.747,.072);
  for(const y of [.336,.778,1.204,1.724])W(M.steel,u,y,v+.022,.045,.037,.036);
 }
 for(const [i,y] of [.357,.797,1.225,1.685].entries()){
  W(M.steel,0,y,0,1.094,.056,.75);W(M.iron,0,y+.045,.388,1.088,.041,.08);
  if(i===3)continue;
  const widths=i===0?[.292,.310]:i===1?[.155,.177,.131,.120,.133]:[.45,.136,.146];
  let x0=-.456;
  for(const [j,w] of widths.entries()){
   const u=x0+w/2,H=(i===1?.32:.22)+(j%2)*.055;
   W(i===1?M.ivory:j%2?M.blue:M.black,u,y+.028+H*.5,.014,w,H,.524);
   W(j%2?M.iron:M.rust,u,y+.031+H*.67,.281,w*.87,.033,.018);
   W(i===1?M.red:M.ivory,u,y+.031+H*.34,.285,w*.56,.031,.011);
   if(i===0)W(M.steel,u,y+.031+H*.78,.285,w*.38,.026,.015);
   x0+=w+.025;
  }
 }
 // Rear diagonal brace is mounted on the shelf, outside the aisle.
 pipe(M.steel,[x-.50,.31,z-.397],[x+.50,1.77,z-.397],.025);
}

export function mountArchiveWorkLight(T,parent){
 const l=A.light,f=A.folio;
 const spot=new T.SpotLight(0xffc68e,7.6,4.0,Math.PI*.20,.72,2);
 spot.name='JANUS · lampe de lecture archive';
 spot.position.set(l.x+.073,l.y-.060,l.z+.012);spot.target.position.set(f.x,f.y,f.z);
 spot.castShadow=false;spot.visible=false;parent.add(spot,spot.target);
 const fx=createContactShadows(T,parent,9,{name:'JANUS · ombres du bureau et du rayonnage',rectangular:true,opacity:.38});
 const contacts=[{x:0,z:-77.66,w:3.95,d:1.62},{x:A.seat.x,z:A.seat.z,w:1.25,d:1.22},
  {x:A.shelf.x,z:A.shelf.z,w:1.61,d:1.36}];
 for(const x of [-1.76,1.76])for(const v of [-.407,.407])contacts.push({x,z:A.desk.z+v,w:.45,d:.53});
 return{update(camera,player){
  const pos=camera.position;
  spot.visible=pos.y<5&&Math.hypot(pos.x,pos.z+77.6)<10.5;
  fx.update(player&&Math.hypot(player.x,(player.elevation||0),player.z+77.6)<24?contacts.map(p=>({...p,y:.023})):[]);
 },dispose(){parent.remove(spot,spot.target);spot.dispose();fx.dispose();}};
}
