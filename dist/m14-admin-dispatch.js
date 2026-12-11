import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';
import {parsePWM} from './blender-models.js';
import {gunzipSync} from './vendor/fflate.module.js';

export const ADMIN_DEVICES={
 prep:{asset:new URL('./assets/m14/sample-preparation.pwm.gz',import.meta.url),label:'Préparation des échantillons',panel:[1.28,1.437,-.244,.554,.252],shadow:[3.66,1.30]},
 analysis:{asset:new URL('./assets/m14/analysis-instrument.pwm.gz',import.meta.url),label:'Instrumentation d’analyses',panel:[1.382,1.389,.326,.577,.269],shadow:[3.70,1.39]},
 compute:{asset:new URL('./assets/m14/compute-room.pwm.gz',import.meta.url),small:new URL('./assets/m14/compute-room-compact.pwm.gz',import.meta.url),label:'Supervision / calcul',panel:[0,2.244,2.945,1.817,.623]},
 briefing:{asset:new URL('./assets/m14/transfer-briefing.pwm.gz',import.meta.url),label:'Coordination AEGIS',panel:[0,2.455,-2.182,2.415,1.14],shadow:[1.60,2.76]},
 radio:{asset:new URL('./assets/m14/transfer-radio.pwm.gz',import.meta.url),label:'Transmissions AEGIS',panel:[0,2.335,-.447,1.90,.57],aux:[0,1.405,-.067,.97,.377],shadow:[2.48,1.14]},
 operator:{asset:new URL('./assets/m14/supervision-workstation.pwm.gz',import.meta.url),label:'Poste opérateur PINK',panel:[0,2.07,-.412,2.54,.568],shadow:[5.05,1.20]},
 optical:{asset:new URL('./assets/m14/optical-supervision.pwm.gz',import.meta.url),label:'Supervision optique PINK',panel:[0,1.511,.536,.616,.302],aux:[0,2.573,-.871,1.576,.528],shadow:[1.16,1.25]},
 network:{asset:new URL('./assets/m14/network-control.pwm.gz',import.meta.url),label:'Isolateur réseau',panel:[0,1.323,.213,.395,.168]},
 dispatch:{asset:new URL('./assets/m14/admin-dispatch.pwm.gz',import.meta.url),label:'Bureau de permanence',panel:[.27,1.442,-.060,.860,.388],shadow:[2.08,1.26]},
 research:{asset:new URL('./assets/m14/research-scan.pwm.gz',import.meta.url),label:'Analyseur neural mural',panel:[0,1.423,.130,.565,.267]},
 archive:{asset:new URL('./assets/m14/archive-copy.pwm.gz',import.meta.url),label:'Lecteur du registre de transition',panel:[0,1.494,.294,.614,.222],shadow:[1.08,.88]},
 passage:{asset:new URL('./assets/m14/admin-passage.pwm.gz',import.meta.url),label:'Commande du passage Recherche',panel:[-.081,1.302,.278,.327,.164],shadow:[.95,.94]}
};
export function createAdminDevice(T,parent,mats,id,p,fallback,{fetchImpl=globalThis.fetch,compact=false,canvasFactory=()=>globalThis.document?.createElement('canvas')}={}){
 const spec=ADMIN_DEVICES[id],root=new T.Group();
 const prep=id==='prep',analysis=id==='analysis',compute=id==='compute',briefing=id==='briefing',radio=id==='radio',operator=id==='operator',optical=id==='optical'||operator,network=id==='network',channel=network?p.id.slice(-1).toUpperCase():'';
 root.name='M14 / '+spec.label+(network?' '+channel:'');root.position.set(p.x,p.y,p.z);root.rotation.y=p.face??p.yaw??0;
 root.visible=false;parent.add(root);
 const dark=mats.dark.clone(),steel=mats.steel.clone(),red=mats.redPaint.clone();
 dark.emissive.setHex(0x46525b);dark.emissiveIntensity=.33;
 steel.emissive.setHex(0x57616a);steel.emissiveIntensity=.44;
 red.emissive.setHex(0x73383b);red.emissiveIntensity=.39;
 const cable=new T.MeshStandardMaterial({color:0x151f26,roughness:.72,emissive:0x1b313c,emissiveIntensity:.42});
 const lit=new T.MeshBasicMaterial({toneMapped:false});
 const palette={dark,steel,red,cable,lit};
 if(prep){
  steel.color.setHex(0xa6bfc7);dark.color.setHex(0x4d6370);
  palette.glass=new T.MeshStandardMaterial({color:0x9ecbd7,roughness:.27,metalness:.08,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
 }
 if(operator)palette.lamp=new T.MeshBasicMaterial({color:0xcddfec,toneMapped:false});
 const c=canvasFactory();
 if(c){c.width=512;c.height=256;}
 const ctx=c?.getContext('2d'),texture=ctx?new T.CanvasTexture(c):null;
 if(texture)texture.colorSpace=T.SRGBColorSpace;
 const screen=new T.MeshBasicMaterial({map:texture,color:texture?0xffffff:0x344c61,toneMapped:false});
 const sub=operator?canvasFactory():null;
 if(sub){sub.width=512;sub.height=192;}
 const subCtx=sub?.getContext('2d'),subTex=subCtx?new T.CanvasTexture(sub):null;
 if(subTex)subTex.colorSpace=T.SRGBColorSpace;
 if(compute){dark.color.setHex(0x26323d);steel.color.setHex(0x667681);red.color.setHex(0x915458);}
 if(operator){dark.color.setHex(0x233440);steel.color.setHex(0x6d828c);}
 const subMat=operator?new T.MeshBasicMaterial({map:subTex,color:subTex?0xffffff:0x344c61,toneMapped:false}):null;
 const shadow=createContactShadows(T,root,1,{opacity:.78,name:spec.label+' / ombre de contact'});
 shadow.mesh.userData.noWorldShadow=true;
 const unwatch=watchShadows(on=>{if(on&&spec.shadow)shadow.update([{x:0,y:.022,z:briefing?.50:0,w:spec.shadow[0],d:spec.shadow[1]}]);});
 let state='',mode='loading',triangles=0,bytes=0,disposed=false;
 function setState(done,active,badge){
  const next=compute?'channels-'+(badge|0):done?'complete':briefing&&active?'evacuation':briefing&&badge?'linked':radio&&badge?'transmitting':optical&&active?'coupled':network&&badge?'isolating':(id==='research'||analysis||prep)&&badge?'scanning':id==='archive'&&badge?'copying':active?'ready':badge?'linked':'waiting';
  if(state===next)return;state=next;
  const accent=compute?(badge===7?'#ebbb7b':'#9cdfe8'):briefing?(done?'#80ecae':active?'#e7c287':'#b0d6ed'):radio?(done?'#80ecae':badge?'#ffcd85':'#a4d5f3'):optical?(done?'#a1cbc9':active?'#ff9dcb':'#91c5da'):done?'#80ecae':active||badge?'#90dfff':'#ffb288';
  lit.color.set(accent);
  if(operator&&subCtx){
   for(const [i,title] of ['FIBRES OPTIQUES','LIAISON LOCALE'].entries()){
    const x=i*256;
    subCtx.fillStyle='#07121b';subCtx.fillRect(x,0,256,192);
    subCtx.fillStyle='#203340';subCtx.fillRect(x,0,256,35);
    subCtx.font='bold 17px monospace';subCtx.fillStyle='#e2eef2';subCtx.fillText(title,x+13,24);
    subCtx.fillStyle=accent;subCtx.font='bold 17px monospace';
    subCtx.fillText(done?'TRANSMISSION COUPÉE':active?'COUPLAGE ACTIF':'EN VEILLE',x+13,75);
    if(i===0){
     for(let q=0;q<5;q++){
      subCtx.strokeStyle=done?'#496272':accent;subCtx.lineWidth=2;subCtx.beginPath();subCtx.moveTo(x+18,98+q*13);subCtx.lineTo(x+90,98+q*13);subCtx.lineTo(x+123,125);subCtx.lineTo(x+237,125);subCtx.stroke();
     }
    }else{
     subCtx.font='15px monospace';subCtx.fillStyle='#bbced8';
     subCtx.fillText('Source    ·  PINK',x+13,117);subCtx.fillText('Périmètre ·  NŒUD 14',x+13,149);
    }
   }
   subTex.needsUpdate=true;
  }
  if(!ctx)return;
  ctx.fillStyle='#0a141c';ctx.fillRect(0,0,512,256);
  ctx.fillStyle='#203340';ctx.fillRect(0,0,512,53);
  ctx.font='bold 22px monospace';ctx.fillStyle='#d9e8ef';ctx.fillText(prep?'ORDRE / PRÉPARATION':analysis?'ORDRE / INSTRUMENTATION':compute?'ORDRE / SUPERVISION CALCUL':briefing?'AEGIS / COORDINATION':radio?'AEGIS / POSTE DE TRANSMISSIONS':optical?'ORDRE / SUPERVISION OPTIQUE':network?'ORDRE / CONTRÔLE RÉSEAU':id==='research'?'ORDRE / RECHERCHE':id==='archive'?'ORDRE / ARCHIVES':'ORDRE / ADMINISTRATION',23,34);
  ctx.font='bold 25px monospace';ctx.fillStyle=accent;
  ctx.fillText(prep?'PAILLASSE / CASSETTES':analysis?'BANC DE COMPARAISON':compute?'ÎLOT DE CALCUL 14':briefing?'SITUATION DE LA TOUR':radio?'LIAISON AEGIS':optical?'INTERFACE PINK':network?'ISOLATEUR '+channel:id==='research'?'LECTURE NEURALE':id==='archive'?'REGISTRE HUMAIN / IA':id==='passage'?'PASSAGE RECHERCHE':'PERMANENCE / TOUR',23,98);
  ctx.font='bold 19px monospace';ctx.fillStyle='#bbcbd3';
  const lines=prep?[done?'Référence enregistrée':badge?'Relevé de référence en lecture':active?'Cassette de référence disponible':'Cassette de référence en attente','Salle de préparation · Recherche']:analysis?[done?'Relevé de référence enregistré':badge?'Comparaison en cours':active?'Instrument disponible':'Instrument en attente','Lecture de référence · Recherche']:compute?[['A','B','C'].map((v,i)=>v+' '+(badge&(1<<i)?'ISOLÉ':'RELIÉ')).join('   /   '),'Deux rangées · Refroidissement local']:briefing?[done?'Zone d’évacuation atteinte':active?'Données transmises · vers l’héliport':badge?'Baie atteinte · transfert en attente':'En attente de l’équipe','Noyau / Liaison / Héliport']:radio?[done?'Données transmises':badge?'Transfert en cours':active?'Liaison prête · attente du canal':'Poste en écoute','Brassage → relais → antennes']:optical?[done?'Transmission locale interrompue':active?'Couplage optique actif':'Baie de supervision en veille','Nœud local · CONVERGENCE']:network?[done?'Canal isolé':badge?'Neutralisation en cours':active?'Commande disponible':'En attente de connexion', 'Réseau CONVERGENCE / '+channel]:id==='research'
   ?[done?'Relevé enregistré':badge?'Lecture des interfaces en cours':active?'Analyseur disponible':'En attente de connexion',done?'Archives de transition':'Quatre canaux · Recherche']
   :id==='archive'?[done?'Copie locale vérifiée':badge?'Copie en cours':active?'Lecteur disponible':'Lecteur verrouillé',done?'Registre en mémoire':'Registre de transition']
   :id==='passage'
   ?[done?'Autorisation transmise':active?'Commande disponible':'Attente des habilitations',done?'Accès Recherche confirmé':'Utiliser le pupitre de passage']
   :[done?'Passage Recherche autorisé':badge?'Habilitations copiées':'Registre local en veille','Dest. : secteur Recherche'];
  lines.forEach((v,i)=>ctx.fillText(v,23,142+i*34));
  ctx.fillStyle='#304655';ctx.fillRect(23,202,466,2);
  ctx.fillStyle=accent;ctx.font='16px monospace';ctx.fillText(radio||briefing?'BAIE AEGIS / NIVEAU 14':'CONVERGENCE / NIVEAU 14',23,232);
  texture.needsUpdate=true;
 }
 setState(false,false,false);
 function add(geometry,material){const o=new T.Mesh(geometry,material);o.receiveShadow=!material.transparent;o.userData.noWorldShadow=true;root.add(o);return o;}
 const ready=(async()=>{
  try{
   const r=await fetchImpl(compact&&spec.small?spec.small:spec.asset,{signal:globalThis.AbortSignal?.timeout?.(6000)});
   if(!r.ok)throw Error(spec.label+' indisponible');
   const packed=new Uint8Array(await r.arrayBuffer());if(disposed)return false;
   const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
   if(model.triangles<=0||model.triangles>(prep||analysis?4900:compute?8100:radio||briefing?5500:operator?5100:2400)||packed.length>(prep||analysis?57000:compute?91000:radio||briefing?64000:operator?56000:32000)||model.primitives.length!==Object.keys(palette).length||
      new Set(model.primitives.map(a=>a.material)).size!==Object.keys(palette).length||model.primitives.some(p=>!Object.hasOwn(palette,p.material))){
    for(const a of model.primitives)a.geometry.dispose();throw Error(spec.label+' hors budget');
   }
   for(const p of model.primitives)add(p.geometry,palette[p.material]);
   const [x,y,z,w,h]=spec.panel;const display=add(new T.PlaneGeometry(w,h),screen);display.position.set(x,y,z);if(compute)display.rotation.y=Math.PI;
   if(operator)for(const [i,x] of [-.98,.98].entries()){
    const g=new T.PlaneGeometry(.811,.284);
    const uv=g.getAttribute('uv');
    for(let k=0;k<uv.count;k++)uv.setX(k,(uv.getX(k)+i)*.5);
    add(g,subMat).position.set(x,1.27,-.061);
   }
   if(spec.aux){const [x,y,z,w,h]=spec.aux;add(new T.PlaneGeometry(w,h),screen).position.set(x,y,z);}
   triangles=model.triangles;bytes=packed.length;mode='blender';root.visible=true;fallback.visible=false;
   return true;
  }catch{if(!disposed)mode='native';return false;}
 })();
 function mirror({x,y,z,w,h}){
  if(network&&!disposed)add(new T.PlaneGeometry(w,h),screen).position.set(x-p.x,y-p.y,z-p.z);
 }
 return {ready,setState,mirror,stats:()=>({mode,state,triangles,bytes,batches:root.children.length-1,shadows:shadow.mesh.count}),dispose(){
  if(disposed)return;disposed=true;unwatch();shadow.dispose();
  for(const o of root.children)o.geometry.dispose();for(const m of Object.values(palette))m.dispose();
  texture?.dispose();screen.dispose();subTex?.dispose();subMat?.dispose();root.removeFromParent();
 }};
}
