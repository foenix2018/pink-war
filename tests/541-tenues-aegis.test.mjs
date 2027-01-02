import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {TENUES,TEINTS,gardeRobe,createTenues} from '../dist/aegis-tenues.js';
import {EQUIPE,EQUIPE_IDS,METIERS,CABINES,cabineColliders,ajouterService,aUnMetier,enService,tenueDe,createVestiaire} from '../dist/aegis-service.js';
import {AEGIS_ROUTINE_RESIDENTS} from '../dist/aegis-refuge-life.js';
import {refugeDayPeriod,planRefugeResidents,REFUGE_MEAL_SLOTS,REFUGE_BAR_SLOTS,REFUGE_SLEEP_SLOTS,REFUGE_LOUNGE_SLOTS,REFUGE_COURT_SLOTS} from '../dist/aegis-resident-clock.js';
import {NANO_TECH_IDS,addNanoTechnicianSchedule} from '../dist/nano-techniciens.js';
import {createResidentTravel} from '../dist/aegis-resident-travel.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installZoneCLayout,wrapZoneCNavigation} from '../dist/aegis-zone-c-layout.js';
import {installRDNanoLayout,isRDPortalObstacle} from '../dist/aegis-rd-layout.js';
import {isRDCourFurnitureObstacle} from '../dist/aegis-rd-refuge-links.js';
import {sansVisiere} from '../dist/aegis-zone-c.js';
const D=new URL('../dist/',import.meta.url),A=new URL('assets/tenues/',D),PHASES=['quotidien','accueil','reparation','veille'];
const glb=u=>{const b=readFileSync(u),n=b.readUInt32LE(12);return {j:JSON.parse(b.toString('utf8',20,20+n)),b:b.subarray(28+n)};};
const plan=(phase,minute,zoneC=true)=>{const periode=refugeDayPeriod(new Date(2096,0,2,0,minute)),o={minute,zoneC,barSlots:REFUGE_BAR_SLOTS,sleepSlots:REFUGE_SLEEP_SLOTS,mealSlots:REFUGE_MEAL_SLOTS};
 return ajouterService(addNanoTechnicianSchedule(planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,periode),periode,o),periode,{minute,zoneC,repas:REFUGE_MEAL_SLOTS,bar:REFUGE_BAR_SLOTS,lits:REFUGE_SLEEP_SLOTS,salon:REFUGE_LOUNGE_SLOTS,cour:REFUGE_COURT_SLOTS});};
const PIECES=[...new Set(Object.values(TENUES).flatMap(t=>t.pieces))];

test('chaque tenue existe pour homme et femme, sur le squelette des habitants, avec des poids valables',()=>{
 const corps=glb(new URL('assets/humans/civ_m01.glb',D)).j,os=new Set(corps.skins[0].joints.map(i=>corps.nodes[i].name));
 for(const s of ['h','f'])for(const lite of ['','-lite']){
  const {j,b}=glb(new URL(`tenues-${s}${lite}.glb`,A));assert.ok(j.asset.extras.os.every(n=>os.has(n)),'os inconnus');
  for(const nom of PIECES){
   const m=j.meshes.find(m=>m.name===nom);assert.ok(m,s+lite+' '+nom);const p=m.primitives[0],a=j.accessors[p.attributes.WEIGHTS_0],o=j.bufferViews[a.bufferView].byteOffset;
   for(let i=0;i<a.count;i++)assert.equal(b[o+i*4]+b[o+i*4+1]+b[o+i*4+2]+b[o+i*4+3],255);
   const y=j.accessors[p.attributes.POSITION];assert.ok(y.min[1]>-.03&&y.max[1]<1.75,nom+' hors du corps');
  }
  for(const t of Object.values(TENUES)){const n=t.pieces.reduce((n,p)=>n+j.accessors[j.meshes.find(m=>m.name===p).primitives[0].indices].count/3,0);assert.ok(n<(lite?5600:9600),n+' triangles');}
 }
});
test('les images sont là en trois formats, légères pour un téléphone',()=>{
 let iphone=0;
 for(const n of ['uniforme','blouse','sweat','tee','bas-service','bas-civil'].flatMap(n=>[n,n+'-n']).concat('peau-h','peau-f')){
  for(const f of [n+'.webp','lite/'+n+'.webp','lite/'+n+'.pwt.gz'])assert.ok(existsSync(new URL(f,A)),f);iphone+=statSync(new URL('lite/'+n+'.pwt.gz',A)).size;}
 assert.ok(iphone<3.2*1048576,'mémoire iPhone '+iphone);
});
test('uniforme au travail, blouse en zone B, civil le reste du temps ; les familles accueillies ne sont jamais en uniforme',()=>{
 assert.equal(tenueDe('canteen-operator-b',12*60,'sweat'),'uniforme');assert.equal(tenueDe('canteen-operator-b',22*60,'sweat'),'sweat');
 for(const id of NANO_TECH_IDS){assert.equal(tenueDe(id,10*60,'tshirt'),'blouse');assert.equal(tenueDe(id,12*60,'tshirt'),'tshirt');}
 for(const id of ['dining-guest','court-guest','forum-visitor','dining-milo'])for(let m=0;m<1440;m+=15)assert.equal(tenueDe(id,m,'tshirt'),'tshirt');
 for(const id of [...EQUIPE_IDS,...Object.keys(METIERS),...NANO_TECH_IDS]){assert.ok(aUnMetier(id));const n=Array.from({length:96},(_,i)=>enService(id,i*15)).filter(Boolean).length/4;assert.ok(n>=5&&n<=12,id+' travaille '+n+' h');}
 for(let m=0;m<1440;m+=5)assert.ok(enService('radio-duty-a',m)||enService('radio-duty-b',m),'radio muette à '+m);
 for(const m of [480,720,1180])assert.ok(EQUIPE.some(p=>p.id.startsWith('canteen')&&enService(p.id,m)),'personne en cuisine au repas');
});
test('personne ne partage une place, et chacun est à son poste pendant son service',()=>{
 for(const phase of PHASES)for(const zoneC of [true,false])for(let m=0;m<1440;m+=20){
  const q=plan(phase,m,zoneC),slots=[...q.values()].map(p=>p.slot);assert.equal(new Set(slots).size,slots.length,phase+' '+m);
  for(const p of EQUIPE)if(enService(p.id,m)){const r=q.get(p.id);assert.equal(r.x,p.x);assert.equal(r.z,p.z);}else assert.ok(!q.get(p.id)?.role.startsWith('staff-'),p.id+' au poste hors service');
 }
});
function monde(){
 const w=JSON.parse(readFileSync(new URL('assets/hideout/layout.json',D)));replaceHideoutBathroom([],w);extendAegisLayout(w);extendRefugeLayout(w);normalizeDistrictPlan(w);installZoneCLayout(w);installRDNanoLayout(w);
 w.colliders=w.colliders.filter(c=>c.id!=='rd-access-infill'&&!isRDPortalObstacle(c)&&!isRDCourFurnitureObstacle(c,true));w.colliders.push(...cabineColliders());return {w,nav:wrapZoneCNavigation(createHideoutNavigation(w),w)};
}
const traverse=(b,p,q,r=.16)=>{for(let i=0;i<=40;i++){const f=i/40,x=p.x+(q.x-p.x)*f,z=p.z+(q.z-p.z)*f;if(Math.abs(x-b.x)<b.hx+r&&Math.abs(z-b.z)<b.hz+r)return true;}return false;};
test('les cabines sont dans le vestiaire, accessibles, et leurs accès comme ceux des cuisines ne coupent aucun meuble',()=>{
 const {w,nav}=monde();
 for(const c of CABINES){assert.ok(nav.free(c.approche[0].x,c.approche[0].z,c.y),c.slot);assert.ok(nav.path({x:-16,y:-4.6,z:17},c.approche[0])?.length,c.slot+' coupée du refuge');}
 for(const p of [...CABINES,...EQUIPE.filter(p=>p.approche)]){const pts=[...p.approche,p];assert.ok(nav.free(pts[0].x,pts[0].z,p.y),p.slot);
  for(let i=1;i<pts.length;i++)for(const b of w.colliders)if(!b.mobile&&!b.walkableSurface&&Math.abs((b.y||0)-p.y)<.4&&b.height>.4)assert.ok(!traverse(b,pts[i-1],pts[i]),p.slot+' traverse '+(b.id||b.kind));}
});
test('à la fin du service, chacun passe par une cabine et ressort en civil ; rien ne change en pleine salle',()=>{
 const {w,nav}=monde(),travel=createResidentTravel(),doors=w.doors.map(d=>({...d,y:d.y??0,open:1}));travel.setNavigation(nav,{doors:()=>doors,openDoor:()=>{}});
 let minute=11*60+30,t=0;const log=[],v=createVestiaire({voyage:travel,voulue:id=>tenueDe(id,minute,'sweat'),changer:(id,tenue)=>log.push({t,id,tenue,p:{...travel.pose(id)}})});
 v.regler(plan('quotidien',minute),0,{direct:true});assert.equal(v.stats().enBlouse,2);assert.ok(v.stats().enUniforme>=6);assert.equal(v.stats().attendent,0);log.length=0;
 minute=12*60+20;v.regler(plan('quotidien',minute),0);const sortants=[...plan('quotidien',minute).keys()].filter(id=>enService(id,11*60+30)&&!enService(id,minute));assert.ok(sortants.length>=5,sortants.join());
 let max=0,ferme=0;const avant=new Map();
 for(;t<1500;t+=.1){travel.advance(t,{x:0,z:0,elevation:0});v.avancer(t);max=Math.max(max,v.stats().cabines.filter(Boolean).length);ferme+=v.fermes(t).some(Boolean);
  for(const id of plan('quotidien',minute).keys()){const p=travel.pose(id),a=avant.get(id);if(a&&p.role==='walk'&&a.role==='walk')assert.ok(Math.hypot(p.x-a.x,p.z-a.z,p.y-a.y)<.2,id+' saute');avant.set(id,{...p});}
  if(!v.stats().cabines.some(Boolean)&&!v.stats().attendent&&!travel.stats().walking&&!travel.stats().waiting)break;}
 assert.ok(t<1500,JSON.stringify([v.stats(),travel.stats()]));assert.ok(max<=CABINES.length&&ferme>0);
 for(const l of log){assert.equal(l.p.role,'change',l.id+' s’est changé hors cabine');assert.ok(CABINES.some(c=>Math.hypot(c.x-l.p.x,c.z-l.p.z)<.13));}
 assert.deepEqual(new Set(log.map(l=>l.id)),new Set(sortants));
 for(const id of sortants){assert.equal(v.porte(id),'sweat');const p=travel.pose(id),b=plan('quotidien',minute).get(id);assert.equal(p.role,b.role,id);}
});
test('les couleurs civiles varient d’une personne à l’autre et la tenue d’un jour à l’autre',()=>{
 const ids=[...AEGIS_ROUTINE_RESIDENTS.map(p=>p.id),...EQUIPE_IDS,...NANO_TECH_IDS],r=ids.map(id=>gardeRobe(id,5));
 assert.ok(new Set(r.map(x=>x.sweat)).size>=4&&new Set(r.map(x=>x.haut)).size>=4);assert.ok(new Set(r.map(x=>[x.sweat,x.haut,x.bas].join())).size>=ids.length*.7);
 const s=r.filter(x=>x.tenue==='sweat').length;assert.ok(s>ids.length*.2&&s<ids.length*.8,'sweats '+s);
 for(const id of ids){assert.notEqual(gardeRobe(id,5).tenue,gardeRobe(id,6).tenue);assert.equal(gardeRobe(id,5).sweat,gardeRobe(id,6).sweat);}
});
test('habiller remplace le corps d’origine, garde la tête, et une seule tenue reste portée',async()=>{
 const noms=glb(new URL('tenues-h.glb',A)).j.asset.extras.os,g=()=>{const scene=new T.Group();for(const n of PIECES){const q=new T.BoxGeometry(.1,.1,.1),k=q.attributes.position.count;q.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(k*4),4));q.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array(k*4).fill(.25),4));q.setAttribute('_masque',new T.BufferAttribute(new Float32Array(k),1));const m=new T.Mesh(q);m.name=n;scene.add(m);}return {scene,asset:{extras:{os:noms}}};};
 const root=new T.Group(),os=noms.map(n=>Object.assign(new T.Bone(),{name:n.replace(/ /g,'_')})),sk=new T.Skeleton(os);root.add(...os);
 for(const n of ['body','head','helmet','tools','opacity']){const m=new T.SkinnedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({name:'civ_work_'+n}));m.bind(sk,new T.Matrix4());root.add(m);}
 const t=createTenues({lite:false,charger:async()=>g()}),a={id:'civ_work',root},vus=()=>root.children.filter(o=>o.isSkinnedMesh&&o.visible).map(o=>o.material.name);
 const r=gardeRobe('essai',1);assert.equal(await t.habiller(a,'uniforme',r),true);assert.deepEqual(vus(),['civ_work_head','tenue_uniforme','tenue_bas-service','tenue_peau']);
 await Promise.all([t.habiller(a,'sweat',r),t.habiller(a,'tshirt',r)]);assert.deepEqual(vus(),['civ_work_head','tenue_tee','tenue_bas-civil','tenue_peau','tenue_peau']);assert.equal(t.porte(a),'tshirt');t.dispose();
 assert.deepEqual(Object.keys(TEINTS).length,8);
});
test('plus de visière de chantier devant un visage au refuge',()=>{
 const g=new T.Group();for(const n of ['helmet','opacity','head'])g.add(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({name:'civ_work_'+n})));assert.equal(sansVisiere(g),2);assert.deepEqual(g.children.map(o=>o.visible),[false,false,true]);
});
