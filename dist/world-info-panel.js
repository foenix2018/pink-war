// PINK WARS · physical 3D information panel (WebGPU and WebGL fallback).
// No DOM screen overlay: the painted liquid-glass surface is a world-space mesh.
// No extra point lights, network textures or changes to collision/interaction zones.
const FONT='"Oxanium","Bahnschrift","Arial Narrow","Segoe UI",sans-serif';
const PALETTE={pink:'#ff4fac',cyan:'#60e5ff'};
function round(ctx,x,y,w,h,r){
 const z=Math.min(r,w*.5,h*.5);
 ctx.beginPath();ctx.moveTo(x+z,y);ctx.arcTo(x+w,y,x+w,y+h,z);
 ctx.arcTo(x+w,y+h,x,y+h,z);ctx.arcTo(x,y+h,x,y,z);
 ctx.arcTo(x,y,x+w,y,z);ctx.closePath();
}
function renderPanel(ctx,W,H,{title,subtitle,sector,accent,compact}){
 const c=accent||PALETTE.pink, r=Math.max(8,H*.065),x=7,y=7,w=W-14,h=H-14;
 ctx.clearRect(0,0,W,H);
 const bg=ctx.createLinearGradient(0,0,W,H);
 bg.addColorStop(0,'rgba(12,16,35,.60)');
 bg.addColorStop(.46,'rgba(20,27,53,.38)');
 bg.addColorStop(1,'rgba(8,15,34,.64)');
 round(ctx,x,y,w,h,r);ctx.fillStyle=bg;ctx.fill();
 const glass=ctx.createLinearGradient(0,y,0,H);
 glass.addColorStop(0,'rgba(220,237,255,.19)');
 glass.addColorStop(.26,'rgba(220,237,255,.025)');
 glass.addColorStop(1,'rgba(50,79,130,.09)');
 round(ctx,x+4,y+4,w-8,h-8,r*.83);ctx.fillStyle=glass;ctx.fill();
 ctx.save();ctx.lineWidth=Math.max(2,H*.012);ctx.shadowBlur=Math.min(26,H*.10);ctx.shadowColor=c;
 ctx.strokeStyle=c;round(ctx,x+3,y+3,w-6,h-6,r);ctx.stroke();
 ctx.shadowBlur=Math.min(20,H*.06);ctx.shadowColor=PALETTE.cyan;ctx.strokeStyle=PALETTE.cyan;
 ctx.beginPath();ctx.moveTo(W*.77,y+3);ctx.lineTo(W-r*.9,y+3);ctx.arcTo(W-4,y+3,W-4,y+r*.9,r*.7);ctx.lineTo(W-4,H*.52);ctx.stroke();ctx.restore();
 ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.moveTo(W*.10,H*.055);ctx.lineTo(W*.46,H*.055);ctx.lineTo(W*.30,H*.14);ctx.lineTo(W*.07,H*.14);ctx.fill();
 ctx.textBaseline='middle';ctx.textAlign='left';
 const small=compact||H<220;
 ctx.font='800 '+Math.max(12,Math.round(H*(small?.105:.09)))+'px '+FONT;
 ctx.fillStyle='#b8cbe8';ctx.fillText('PINK WARS  /  TERMINAL D’INFORMATION',W*.073,H*.19,W*.88);
 ctx.fillStyle=PALETTE.cyan;ctx.fillRect(W*.072,H*.30,W*.64,Math.max(2,H*.011));
 ctx.fillStyle=c;ctx.fillRect(W*.75,H*.30,W*.10,Math.max(2,H*.011));
 ctx.textAlign='left';ctx.font='900 '+Math.round(H*(small?.235:.215))+'px '+FONT;
 ctx.shadowBlur=H*.045;ctx.shadowColor=PALETTE.cyan;ctx.fillStyle='#e8f8ff';
 const main=String(title||'INFORMATIONS');
 ctx.fillText(main,W*.07,H*.49,W*.86);ctx.shadowBlur=0;
 const sub=String(subtitle||sector||'VESPER · RÉSEAU DE SECTEURS');
 ctx.font='700 '+Math.max(13,Math.round(H*(small?.14:.115)))+'px '+FONT;
 ctx.fillStyle='#92edff';ctx.fillText(sub,W*.073,H*.71,W*.84);
 ctx.fillStyle='rgba(8,17,37,.55)';round(ctx,W*.07,H*.79,W*.86,H*.13,H*.035);ctx.fill();
 ctx.strokeStyle='rgba(255,104,190,.65)';ctx.lineWidth=Math.max(1,H*.005);
 round(ctx,W*.07,H*.79,W*.86,H*.13,H*.035);ctx.stroke();
 ctx.font='800 '+Math.max(10,Math.round(H*.072))+'px '+FONT;
 ctx.fillStyle='#ff8fd0';ctx.fillText('◈  '+String(sector||'VESPER / INFOS TACTIQUES'),W*.1,H*.855,W*.80);
}
// Diegetic art direction: signs communicate the history of each faction and
// the function of each place, instead of duplicating the HUD in the world.
// Function takes precedence over affiliation. Never fabricate a direction.
export function worldSignFamily(title='',sector=''){
 const norm=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
 const classify=v=>{
  if(/INTERDIT|DEFENSE D.ENTRER|ACCES RESTREINT|ACCES CONTROLE|AUTORISATION OBLIGATOIRE/.test(v))return 'restricted';
  if(/DANGER|HAUTE TENSION|RISQUE|LASER|QUARANTAINE|CONTAMIN|PRESSION|CORROSIF/.test(v))return 'hazard';
  if(/SORTIE|EVACUATION|EXFILTRATION|ISSUE DE SECOURS/.test(v))return 'escape';
  if(/DISPENSAIRE|CLINIQUE|SOINS|MEDICAL|INFIRMERIE|SECOURS/.test(v))return 'medical';
  if(/LIGNE 9|METRO|QUAI|STATION|ASCENSEUR|TRANSIT|DIRECTION|PASSERELLE/.test(v))return 'transit';
  if(/BIOTECH|BOTANI|VEGETA|SERRE|JARDIN|FORET|TILLEUL|SOURCE/.test(v))return 'botanical';
  if(/ATELIER|TECHNIQUE|POMPE|VANNE|ALIMENTATION|MAINTENANCE|GROUPE|FONDERIE|COULEE|CHAINE LOURDE|ARMURERIE|GENERATEUR/.test(v))return 'industrial';
  if(/ORDRE|HELIX|DIRECTOIRE|JANUS|CONFINEMENT|ARENE/.test(v))return 'occupation';
  if(/AEGIS/.test(v))return 'aegis';
  if(/RESISTANCE|ENCLAVE|MARCHE|EPARS|REFUGE|HORS RESEAU/.test(v))return 'resistance';
  return null;
 };
 return classify(norm(title))||classify(norm(sector))||'civic';
}
const SIGN_PALETTES={
 occupation:['#292f34','#e4e6e2','#a93241','#676c70'],
 aegis:['#d4dfe2','#203d50','#566e9c','#62727b'],
 restricted:['#e8e4d8','#44262a','#9f2939','#827874'],
 hazard:['#e3bf4f','#242720','#25251e','#847240'],
 escape:['#205b43','#f1f3e7','#d6e8d4','#567768'],
 transit:['#254650','#f1eee3','#90c7d4','#65716e'],
 industrial:['#bbaf8b','#292b28','#a3762f','#7c6944'],
 resistance:['#c1b093','#302d27','#914e3a','#80735e'],
 medical:['#e6e7dc','#28494a','#a44642','#9ca9a1'],
 botanical:['#c4ccb6','#354d3c','#677f54','#88937b'],
 civic:['#d9d2bf','#2d403d','#984a3b','#8a877b']
};
export function signStyle(title,sector,{family,wear}={}){
 const f=family&&SIGN_PALETTES[family]?family:worldSignFamily(title,sector);
 return {family:f,wear:Number.isFinite(wear)?Math.max(0,Math.min(1,wear)):f==='aegis'?.17:f==='resistance'?.72:.39};
}
export function paintPhysicalSign(ctx,W,H,{title,subtitle='',sector='',family,wear,arrow='',picto=''}){
 const style=signStyle(title,sector,{family,wear});family=style.family;
 const [base,ink,accent]=SIGN_PALETTES[family];
 let seed=Array.from(String(title)+'|'+sector).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261)>>>0;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pad=Math.min(H*.10,W*.08),badge=Math.min(H*.68,W*.19),left=badge+pad*1.3,right=W-pad-(arrow?badge*.58:0),maxW=Math.max(1,right-left);
 ctx.clearRect(0,0,W,H);ctx.fillStyle=base;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle=accent;ctx.lineWidth=Math.max(1,H*.018);ctx.strokeRect(pad*.50,pad*.50,W-pad,H-pad);
 ctx.fillStyle=accent;ctx.fillRect(pad*.55,pad*.55,badge,H-pad*1.1);
 const cx=pad*.55+badge*.5,cy=H*.49,r=Math.min(badge*.35,H*.24);
 ctx.save();ctx.translate(cx,cy);ctx.fillStyle=family==='hazard'?'#f4d45a':family==='escape'?'#205b43':'#f3f1e7';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=Math.max(2,r*.16);
 if(family==='hazard'){ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r,r*.8);ctx.lineTo(-r,r*.8);ctx.closePath();ctx.stroke();ctx.fillRect(-r*.075,-r*.45,r*.15,r*.70);ctx.beginPath();ctx.arc(0,r*.47,r*.09,0,Math.PI*2);ctx.fill();}
 else if(family==='restricted'){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.fillRect(-r*.67,-r*.13,r*1.34,r*.26);}
 else if(family==='medical'){ctx.fillRect(-r*.26,-r,r*.52,r*2);ctx.fillRect(-r,-r*.26,r*2,r*.52);}
 else if(family==='occupation'){ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(0,-r*1.25,r,0);ctx.quadraticCurveTo(0,r*1.25,-r,0);ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.27,0,Math.PI*2);ctx.fill();}
 else if(family==='aegis'){ctx.beginPath();ctx.moveTo(-r,-r*.74);ctx.lineTo(r,-r*.74);ctx.lineTo(r*.75,r*.30);ctx.lineTo(0,r);ctx.lineTo(-r*.75,r*.30);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-r*.48,r*.05);ctx.lineTo(0,-r*.45);ctx.lineTo(r*.48,r*.05);ctx.stroke();}
 else if(family==='escape'){ctx.strokeStyle='#205b43';ctx.strokeRect(-r*.68,-r,r*1.36,r*1.85);ctx.beginPath();ctx.arc(r*.37,-r*.05,r*.09,0,Math.PI*2);ctx.fill();}
 else if(family==='botanical'){ctx.beginPath();ctx.moveTo(-r*.7,r*.65);ctx.quadraticCurveTo(-r*.8,-r*.65,r,-r);ctx.quadraticCurveTo(r*.92,r*.76,-r*.7,r*.65);ctx.stroke();ctx.beginPath();ctx.moveTo(-r*.65,r*.6);ctx.lineTo(r*.62,-r*.65);ctx.stroke();}
 else {ctx.beginPath();ctx.moveTo(-r,-r*.65);ctx.lineTo(r,-r*.65);ctx.lineTo(r,r*.65);ctx.lineTo(-r,r*.65);ctx.closePath();ctx.stroke();for(const t of [-.3,.3]){ctx.beginPath();ctx.moveTo(-r*.60,t*r);ctx.lineTo(r*.60,t*r);ctx.stroke();}}
 ctx.restore();
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=ink;
 const titleText=String(title),sub=String(subtitle),scope=String(sector);
 // Physical letter height is determined by the sign format, then fitted by actual
 // measured glyph width. Avoid horizontally squashed titles and keep arrows clear.
 const fit=(str,size,min,weight,font='Arial,sans-serif')=>{
  let px=Math.max(min,Math.floor(size));ctx.font=weight+' '+px+'px '+font;
  const measured=ctx.measureText?.(str)?.width;
  if(Number.isFinite(measured)&&measured>maxW){px=Math.max(min,Math.floor(px*maxW/measured));ctx.font=weight+' '+px+'px '+font;}
  return px;
 };
 fit(titleText,H*(sub||scope? .34:.53),8,'800');ctx.fillText(titleText,left,sub||scope?H*.35:H*.50,maxW);
 if(sub){fit(sub,H*.16,7,'600');ctx.fillText(sub,left,H*.62,maxW);}
 if(scope){fit(scope,H*.10,6,'600','monospace');ctx.fillText(scope,left,H*.82,maxW);}
 if(arrow){ctx.fillStyle=ink;ctx.font='bold '+Math.round(H*.38)+'px Arial';ctx.textAlign='center';ctx.fillText(arrow,W-pad-badge*.25,H*.50,badge*.6);}
 // Wear stays at the edges: readable main lettering, scratches and chipped paint.
 for(let i=0;i<Math.min(380,W*H/700)*style.wear;i++){
  const x=rnd()*W,y=rnd()*H,edge=Math.min(x,y,W-x,H-y)<pad*.85;
  if(!edge&&rnd()>.12)continue;
  ctx.fillStyle=edge?'rgba(63,49,32,.25)':'rgba(63,49,32,.06)';ctx.fillRect(x,y,1+rnd()*H*.045,1+rnd()*H*.012);
 }
}
export function createMapInfoPanel(T,{
 title='INFORMATIONS',subtitle='',sector='VESPER / SECTEUR',
 width=3.4,height=1.1,accent=PALETTE.pink,low=false,textureCache=null,style='auto',family:requestedFamily,wear,arrow='',picto=''
}={}){
 const w=Math.max(.3,width),h=Math.max(.12,height),group=new T.Group();
 const digital=style==='digital'||(style==='auto'&&/^(OBJECTIF|MISSION|NAVIGATION)(\s|$)/i.test(title));
 const family=signStyle(title,sector,{family:requestedFamily,wear}).family;
 group.name='PINK WARS / '+(digital?'Liquid Glass':family+' / plaque physique')+' / '+String(title);
 const own=[],disposeList=[],add=(geo,mat,z)=>{
  const m=new T.Mesh(geo,mat);m.position.z=z;group.add(m);
  disposeList.push(geo);if(!own.includes(mat))own.push(mat);return m;
 };
 const baseMat=new T.MeshStandardMaterial({color:digital?0x111a2c:0x77746b,metalness:digital ? .70 : .30,roughness:digital ? .24 : .83});
 add(new T.BoxGeometry(w+(digital? .11:.018),h+(digital? .11:.018),digital? .09:.032),baseMat,digital?-.056:-.018);
 if(digital){const glassMat=new T.MeshPhysicalMaterial({color:0x1b2848,metalness:.22,roughness:.16,clearcoat:1,clearcoatRoughness:.12,transparent:true,opacity:.65,depthWrite:true,side:T.DoubleSide});
 add(new T.PlaneGeometry(w,h),glassMat,.005);}
 const W=digital?(low?512:1024):(low?384:768),H=Math.max(120,Math.min(low?512:768,Math.round(W*h/w)));
 const current={title,subtitle,sector};
 const key=textureCache?JSON.stringify([W,H,title,subtitle,sector,accent,digital,family,wear,arrow,picto]):null;
 let entry=key?textureCache.get(key):null;
 let texture=entry?.texture;
 let context=null;
 if(entry){entry.refs++;}
 else {
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  context=canvas.getContext('2d');
  (digital?renderPanel:paintPhysicalSign)(context,W,H,{...current,accent,family,wear,arrow,picto,compact:h<.45});
  texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=low?2:4;texture.generateMipmaps=true;
  if(key){entry={texture,refs:1};textureCache.set(key,entry);}
 }
 const redraw=()=>{
  if(!context)return false; // cached arena/décor text is intentionally immutable
  (digital?renderPanel:paintPhysicalSign)(context,W,H,{...current,accent,family,wear,arrow,picto,compact:h<.45});return true;
 };
 const frontMat=digital?new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}):new T.MeshStandardMaterial({map:texture,roughness:.78,metalness:.08,side:T.DoubleSide});
 add(new T.PlaneGeometry(w,h),frontMat,digital? .022:.001).receiveShadow=!digital;
 // Four real rivet heads, sharing one geometry and material; no collision change.
 if(!digital&&w>=.6&&h>=.23){
  const rr=Math.min(.019,h*.035),geo=new T.CylinderGeometry(rr,rr,Math.min(.014,rr*.8),low?6:8);
  const mat=new T.MeshStandardMaterial({color:0x777e7d,roughness:.65,metalness:.65});
  const rivets=new T.InstancedMesh(geo,mat,4),pose=new T.Object3D();let i=0;
  for(const x of [-w*.475,w*.475])for(const y of [-h*.40,h*.40]){pose.position.set(x,y,.012);pose.rotation.x=Math.PI/2;pose.updateMatrix();rivets.setMatrixAt(i++,pose.matrix);}
  rivets.instanceMatrix.needsUpdate=true;rivets.computeBoundingSphere();group.add(rivets);disposeList.push(geo);own.push(mat);
  // Rear mounting tabs: small folded metal supports behind the plate, within its width.
  // Kept behind the face and away from the readable area.
  if(w>=.85&&h>=.32){
   const tabGeo=new T.BoxGeometry(Math.min(.14,w*.095),Math.min(.11,h*.24),.025);
   const tabs=new T.InstancedMesh(tabGeo,baseMat,2);
   for(let j=0;j<2;j++){pose.position.set((j?1:-1)*w*.36,0,-.045);pose.rotation.set(0,0,0);pose.updateMatrix();tabs.setMatrixAt(j,pose.matrix);}
   tabs.instanceMatrix.needsUpdate=true;tabs.computeBoundingSphere();group.add(tabs);disposeList.push(tabGeo);
  }
 }
 // Real 3D neon rails, deliberately no lights to keep the Quest 3 draw budget bounded.
 if(digital){const pinkMat=new T.MeshBasicMaterial({color:0xff42aa,toneMapped:false});
 const cyanMat=new T.MeshBasicMaterial({color:0x58dfff,toneMapped:false});
 const edge=Math.min(.027,Math.max(.007,h*.025)),front=.039;
 add(new T.BoxGeometry(w+.08,edge,.018),pinkMat,front).position.y=h*.5+.035;
 add(new T.BoxGeometry(w+.08,edge,.018),pinkMat,front).position.y=-h*.5-.035;
 const left=add(new T.BoxGeometry(edge,h+.09,.018),pinkMat,front);left.position.x=-w*.5-.035;
 const right=add(new T.BoxGeometry(edge,h+.09,.018),cyanMat,front);right.position.x=w*.5+.035;}
 group.userData.isWorldInfoPanel=true;group.userData.artFamily=digital?'digital':family;
 // Dynamic text redraw for mission objectives, without re-creating meshes or GPU textures.
 group.userData.setContent=({title:nextTitle,subtitle:nextSubtitle,sector:nextSector}={})=>{
  if(nextTitle!==undefined)current.title=String(nextTitle);
  if(nextSubtitle!==undefined)current.subtitle=String(nextSubtitle);
  if(nextSector!==undefined)current.sector=String(nextSector);
  if(redraw())texture.needsUpdate=true;
 };
 // Independent brightness control preserves the original power / progression cues.
 group.userData.setBrightness=value=>{
  const intensity=Math.max(.12,Math.min(1,Number(value)||.12));
  frontMat.color.setScalar(intensity);
 };
 group.userData.panelMaterial=frontMat;
 group.userData.dispose=()=>{
  if(entry){if(--entry.refs===0){texture.dispose();textureCache.delete(key);}}
  else texture.dispose();
  for(const g of disposeList)g.dispose();for(const m of own)m.dispose();
 };
 return group;
}
