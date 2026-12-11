import {bevelBox} from './geo.js';
import {HALL_DOOR_MOTION,SENTINEL_HALL as P} from './m19bis-sentinel-plan.js';

export function hallExitSignal(state){
 if(state.open)return {key:'open',line:'SAS OUVERT',hint:'MÈNE À LA SALLE D’ORDRE',color:'#9de6c8'};
 if(state.opening)return {key:'moving',line:'OUVERTURE EN COURS',hint:'ATTENDRE L’ARRÊT',color:'#ffd08e'};
 return {key:'locked',line:'ACCÈS VERROUILLÉ',hint:'ATTENDRE LA VALIDATION',color:'#f9a597'};
}

export function detailHallExit(T,hall,mats,{box,bar}){
 const {y,z,door}=P,{height,travel,halfZ}=HALL_DOOR_MOTION;
 const top=height+travel+.13;
 for(const side of [-1,1]){
  const rz=z+side*(halfZ+.30);
  box('coal',door,y+top/2,rz,1.03,top,.64,.082);
  for(const s of [-1,1]){
   box('zinc',door+s*.527,y+top/2,rz-side*.225,.116,top-.10,.169,.026);
   for(const h of [.48,2.50,4.52,6.53,8.52,10.54,12.58])
    box('iron',door+s*.605,y+h,rz,.121,.155,.258,.030);
  }
  // Existing concrete header receives both guides.
  box('iron',door,y+top+.10,rz,1.43,.34,.81,.053);
 }
 const lamps=new T.MeshStandardMaterial({color:0xc9d7dd,emissive:0xff9a62,emissiveIntensity:.75});
 for(const x of [door-.69,door+.94]){
  const m=new T.Mesh(bevelBox(.095,.153,1.22,.029,1),lamps);
  m.position.set(x,y+height+.225,z);hall.add(m);
 }
 box('zinc',door,y+.025,z,.40,.038,7.90,0);
 const panels=[];
 for(const [i,p] of [P.console,P.landing].entries()){
  const x=p.x,zz=p.z,w=i?.80:.91;
  box('dark',x,y+.089,zz,.78,.178,w,.074);
  box('zinc',x+.08,y+.61,zz,.49,.93,w-.12,.061);
  box('iron',x-.20,y+.55,zz,.088,.63,w-.21,.048);
  for(let j=0;j<5;j++)box('dark',x-.254,y+.392+j*.083,zz,.038,.033,w-.26,0);
  box('zinc',x-.012,y+1.052,zz,.81,.16,w,.068);
  const pivot=new T.Group();pivot.position.set(x-.12,y+1.26,zz);pivot.rotation.y=-Math.PI*.50;
  const head=new T.Group();head.rotation.x=-.30;pivot.add(head);hall.add(pivot);
  head.add(new T.Mesh(bevelBox(w-.044,.397,.088,.032,1),mats.dark));
  const cv=document.createElement('canvas');cv.width=384;cv.height=192;
  const c=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(w-.117,.321),new T.MeshBasicMaterial({map:t,toneMapped:false}));
  head.add(face);face.position.z=.047;
  for(const d of [-1,1]){
   bar('iron',[x+.24,y+.44,zz+d*.105],[x+.34,y+.23,zz+d*.105],.035);
   bar('rubber',[x+.34,y+.23,zz+d*.105],[x+.34,y+.039,zz+d*.105],.034);
  }
  box('iron',x+.33,y+.037,zz,.21,.068,.36,0);
  let current='';
  panels.push({update(o){
   if(current===o.key)return;
   current=o.key;
   c.fillStyle='#13222b';c.fillRect(0,0,384,192);
   c.strokeStyle='#5e737c';c.strokeRect(7,7,370,178);
   c.fillStyle='#d5eff8';c.font='19px monospace';c.fillText(i?'TRANSIT / 11':'CONTRÔLE / 11',24,46);
   c.fillStyle=o.color;c.fillRect(23,76,8,35);
   c.font='bold 22px monospace';c.fillText(o.line,47,103);
   c.fillStyle='#b9d1da';c.font='16px monospace';c.fillText(o.hint,24,150);
   t.needsUpdate=true;
  },signal:()=>current});
 }
 const update=(s,t)=>{
  const o=hallExitSignal(s);
  panels[0].update(o);panels[1].update(s.open?{...o,line:'VERS ORDRE'}:o);
  lamps.emissive.setHex(s.open?0x83dfbf:0xffa660);
  lamps.emissiveIntensity=s.opening&&!s.open?.54+.20*Math.sin(t*7):.72;
 };
 update({},0);return {update,signal:panels[0].signal};
}

export function detailInnerHall({box,bar},{overhead=false}={}){
 const {y,z}=P;
 if(overhead){
  for(const x of [348.55,351.16,353.38]){
   box('iron',x,y+7.13,z,.44,.47,7.69,.062);
   box('dark',x-.23,y+6.84,z,1.06,.22,1.91,.067);
   for(const q of [-1,1])box('cold',x-.22,y+6.713,z+q*.53,.77,.037,.24,0);
  }
  return;
 }
 for(let i=0;i<6;i++){
  const x=347.13+(i+.50)*1.20;
  box('walkway',x,y-.012,z,1.179,.042,6.17,0);
  for(const s of [-1,1])box('steel',x,y-.012,z+s*3.47,1.178,.042,.94,0);
 }
 for(const s of [-1,1]){
  const rz=z+s*3.78;
  for(const x of [348.16,350.48,352.89]){
   box('walkway',x,y+1.52,rz,1.86,2.70,.18,.061);
   box('zinc',x,y+.19,rz,.39,.33,.31,.046);
   box('iron',x,y+4.12,z+s*3.62,.21,.51,.66,.054);
   bar('zinc',[x,y+4.25,z+s*3.61],[x,y+6.96,z+s*3.75],.067);
  }
  box('dark',350.8,y+.144,rz,6.55,.21,.12,.019);
  bar('iron',[347.23,y+3.62,rz],[354.15,y+3.62,rz],.085);
 }
 box('zinc',354.12,y+.024,z,.45,.025,7.75,0);
}
