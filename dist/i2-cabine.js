import {fetchPinkBinary} from './pink-binary-payload.js';
import {GLTFLoader} from './vendor/s19-gltf-loader.js';
import {createCompanionModel} from './companion-model.js';
import {AEGIS_FEATURED_CAST} from './aegis-featured-cast.js';

// Le personnel du refuge fournit le même visage et le même squelette, sans l'activité de briefing.
export function createCabin(T,scene){
 let build,actor,mixer,time=0,pulse=0,fromVoice=false;
 const room=new T.Group();room.name='Cabine • relève de nuit';room.visible=false;scene.add(room);
 registerPages(T,room);
 const mark=new T.Group();mark.position.set(21,0,.33);room.add(mark);
 const key=new T.PointLight(0xffceac,3.8,3.8,1.8);
 key.position.set(20.24,1.8,1.37);room.add(key);
 const rim=new T.PointLight(0x67c9ff,5,3.6,1.7);
 rim.position.set(21.54,2.1,-.38);room.add(rim);
 const spheres=[];
 async function load(){
  const {asset,bytes}=AEGIS_FEATURED_CAST['briefing-officer'];
  const b=await fetchPinkBinary('./assets/aegis-cast/'+asset+'.glb.gz',{expectedBytes:bytes});
  const gltf=await new GLTFLoader().parseAsync(b.buffer,'');
  actor=gltf.scene;const bounds=new T.Box3().setFromObject(actor);
  actor.position.y=-bounds.min.y;mark.add(actor);
  mixer=new T.AnimationMixer(actor);
  mixer.clipAction(gltf.animations.find(c=>c.name==='Idle')).play();
  for(const s of [-1,1]){
   const root=new T.Group();root.scale.setScalar(.68);room.add(root);
   spheres.push({root,actor:createCompanionModel(T,root,s===-1),s});
  }
 }
 return {
  prepare(){return build??=load().catch(e=>{build=null;console.warn('I2 • personnel',e)})},
  get ready(){return !!actor},
  show(on){room.visible=on;pulse=0;fromVoice=false;},
  react(voice){pulse=1;fromVoice=voice;for(const sphere of spheres)sphere.actor.react()},
  update(dt,talking){
   if(!room.visible||!actor)return;
   time+=dt;pulse=Math.max(0,pulse-dt*.42);
   mixer.update(dt*.73);
   for(const {root,s,actor} of spheres){
    root.visible=talking;
    if(!talking)continue;
    root.position.set(21+s*(.42-pulse*.092),1.51+.033*Math.sin(time*2+s)+pulse*(fromVoice?.10:-.14),.88+.046*Math.sin(time));
    root.lookAt(fromVoice?21:21.57,fromVoice?1.56:1.04,fromVoice?.33:1.1);
    actor.update(dt,{pulse,dialogue:true,speaking:pulse>.5});
   }
  }
 };
}

// Les deux fiches du bureau restent lisibles lors de l'inspection en vue libre.
function registerPages(T,room){
 for(const [index,name] of ['GABRIELLE','CARLA'].entries()){
  const page=document.createElement('canvas');page.width=384;page.height=480;
  const g=page.getContext('2d'),wash=g.createLinearGradient(0,0,page.width,0);
  wash.addColorStop(0,'#9f8963');wash.addColorStop(.06,'#dcc197');
  wash.addColorStop(.91,'#ead2a4');wash.addColorStop(1,'#c09773');
  g.fillStyle=wash;g.fillRect(0,0,384,480);
  g.fillStyle='#484238';g.font='600 16px monospace';g.fillText('VESPER    /    TRANSFERT    ·    0'+(index+1),26,50);
  for(let i=0;i<9;i++)g.fillRect(24,70+i*40,331,1);
  g.fillRect(24,70,331,5);
  g.font='bold 34px monospace';g.fillText(name,26,145);
  g.font='20px monospace';g.fillText('DÉPART   LES TILLEULS',26,184);
  g.fillText('LOTS SÉPARÉS',26,224);g.fillStyle='#731e18';g.fillRect(25,216,173,3);
  g.fillText('UN SEUL VÉHICULE',26,264);
  g.font='italic 52px Georgia';g.fillStyle='#143462';g.rotate(-.08);g.fillText('M. Voss',70,375);
  g.strokeStyle='#952e21';g.lineWidth=4;g.strokeRect(178,413,136,42);
  g.fillStyle='#952e21';g.font='bold 22px monospace';g.fillText('QUAI  07',193,442);
  const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const paper=new T.Mesh(new T.PlaneGeometry(.356,.448),new T.MeshStandardMaterial({map:tex,roughness:.9}));
  paper.rotation.x=-Math.PI/2;paper.position.set(20.8+index*.4,1.007,1.08);room.add(paper);
 }
}
