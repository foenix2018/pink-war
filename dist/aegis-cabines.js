// Cabines d'essayage du vestiaire (tools/blender/tenues_aegis/cabines.py). Chargées quand on approche ; un rideau se tire quand quelqu'un se change.
import {CABINES_ORIGINE} from './aegis-service.js';
const COULEUR={bois:[.50,.34,.22],acier:[.42,.43,.45],rideau:[.030,.046,.085],plaque:[.030,.034,.042],lettres:[.80,.72,.55]};
export function createCabines(T,racine,{low=false,charger=null}={}){
 const groupe=new T.Group();groupe.name='AEGIS / cabines du vestiaire';groupe.position.set(CABINES_ORIGINE.x,CABINES_ORIGINE.y,CABINES_ORIGINE.z);groupe.visible=false;racine.add(groupe);
 const jeter=new Set(),rideaux=[],ouvert=[0,0,0];let pret=false,enCours=null,fini=false,essais=0,reprise=0,avant=null;
 async function image(nom,dossier,couleur){
  const t=await new T.TextureLoader().loadAsync(new URL('./assets/'+dossier+'/mat-'+nom+(low?'-m':'')+'.webp',import.meta.url).href);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.flipY=false;t.anisotropy=low?2:6;t.colorSpace=couleur?T.SRGBColorSpace:T.NoColorSpace;jeter.add(t);return t;
 }
 async function lancer(){
  const gltf=charger?await charger():await import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('./assets/tenues/cabines.glb',import.meta.url).href));
  const [boisC,tissuC,boisN,tissuN]=charger?[]:await Promise.all([image('bois-c','m18',true),image('tissu-c','m01',true),...(low?[]:[image('bois-n','m18',false),image('tissu-n','m01',false)])]);
  if(fini)return;
  const mats={};for(const [k,c] of Object.entries(COULEUR)){
   const m=mats[k]=new T.MeshStandardMaterial({name:'cabine_'+k,vertexColors:true,roughness:k==='acier'?.42:k==='lettres'?.4:k==='bois'?.62:.93,metalness:k==='acier'||k==='lettres'?.85:0,side:k==='rideau'?T.DoubleSide:T.FrontSide});
   m.color.setRGB(...c);if(k==='bois'&&boisC){m.map=boisC;m.normalMap=boisN??null;m.color.setRGB(.95,.72,.55);}if(k==='rideau'&&tissuC){m.map=tissuC;m.normalMap=tissuN??null;m.color.setRGB(.10,.155,.29);}jeter.add(m);}
  gltf.scene.traverse(o=>{if(!o.isMesh)return;o.material=mats[o.material.name]??mats.acier;o.castShadow=o.receiveShadow=true;jeter.add(o.geometry);});
  for(let i=0;i<3;i++)rideaux.push(gltf.scene.getObjectByName('rideau-'+(i+1)));
  groupe.add(gltf.scene);pret=true;
 }
 function update(t,joueur,fermes=[]){
  const dt=avant===null?0:Math.min(.1,Math.max(0,t-avant));avant=t;
  const loin=joueur?Math.hypot(joueur.x-groupe.position.x,joueur.z-groupe.position.z-1.5)+Math.abs((joueur.elevation??0)-groupe.position.y)*2:Infinity;
  if(!pret){if(loin<(low?18:30)&&!enCours&&essais<3&&t>=reprise){essais++;enCours=lancer().catch(e=>{reprise=t+4;console.warn('AEGIS / cabines indisponibles',e?.message||e);}).finally(()=>{enCours=null;});}}
  groupe.visible=pret&&loin<(low?24:42);
  for(let i=0;i<3;i++){
   ouvert[i]+=((fermes[i]?0:1)-ouvert[i])*(1-Math.exp(-dt*3.4));const r=rideaux[i];if(!r)continue;
   r.scale.set(1+ouvert[i]*.75,1,1-ouvert[i]*.79);                 // tiré : les plis se resserrent vers le montant
  }
 }
 return {groupe,update,stats:()=>({pret,ouvert:[...ouvert]}),dispose(){fini=true;groupe.removeFromParent();for(const o of jeter)o.dispose();jeter.clear();}};
}
