import {OT01_CODE,OT01_TITLE} from './ot01-identity.js';
/** Dossiers industriels fictifs d'ORDRE. Aucun système fonctionnel, illustrations diégétiques. */
export const M21_ENEMY_BLUEPRINTS=Object.freeze([
 ['REC-01','RECONNAISSANCE','INSPECTION MOBILE','RELÈVE DES BALISES','armored'],
 ['SE-03','SENTINELLE','GARDE DE ZONE','POSTES PÉRIPHÉRIQUES','guard'],
 ['SE-04','SENTINELLE LOURDE','CHÂSSIS RENFORCÉ','QUAIS DE CHARGEMENT','heavy'],
 ['PO-07','POURSUIVANT','SÛRETÉ INDUSTRIELLE','CONTRÔLE DES ACCÈS','hunter'],
 ['RPT-17','RAMPANT','MAINTENANCE AUTONOME','CONDUITS ET GALERIES','crawler'],
 ['SY-05','SYNTHÉTIQUE','ATELIERS JANUS // C4','NOYAU DE COORDINATION','synth'],
 ['TR-15','TRAQUEUR','CAPTATION ACOUSTIQUE','RÉSEAU D’ÉCOUTE','listener'],
 ['R-11','REMPART','PROTECTION DE CONVOI','PAROIS COMPOSITES','shield'],
 ['BR-11','BRUTE','MANUTENTION LOURDE','OUTIL DE DÉMOLITION','brute'],
 ['SP-09','SPECTRE','VEILLE À DISTANCE','CAPTEURS DE CRÊTE','cloak'],
 ['S-19','SONDE','LEVÉ ET OBSERVATION','CHÂSSIS 4 ROTORS','probe'],
 [OT01_CODE,OT01_TITLE.toUpperCase(),'INTERCEPTION MOBILE','DOSSIER BRIDE SCELLÉ','blade'],
 ['N-08','CHÂSSIS EXPÉRIMENTAL','LIGNÉE SY-05','PROTOCOLE DE COORDINATION','prototype'],
 ['CERBÈRE-Ω','CELLULE LIGNE 9','QUADRUPÈDE HYDRAULIQUE','ESSAIS SOUS CONFINEMENT','quadruped'],
 ['BASTION-RX','CHÂSSIS DE TRANSIT','BOUCLIER ET MARTEAU','INSTALLATION HELIX','siege'],
 ['NYX-9','CHÂSSIS LABORATOIRE','FAMILLE SPECTRE','MASQUAGE OPTIQUE','nyx'],
 ['CONVERGENCE','PROJET PRIME','ENVELOPPE DU NOYAU','ANNEAUX DE COUPLAGE','core'],
].map(Object.freeze));
const X=512,Y=256;
function mark(c,p,i,w=1){
 c.strokeStyle=p; c.lineWidth=w; c.beginPath();c.moveTo(i[0][0],i[0][1]);i.slice(1).forEach(([x,y])=>c.lineTo(x,y));c.stroke();
}
function polygon(c,i,fg,bg){c.beginPath();c.moveTo(...i[0]);i.slice(1).forEach(v=>c.lineTo(...v));c.closePath();c.fillStyle=bg;c.fill();c.strokeStyle=fg;c.lineWidth=1.1;c.stroke();}
function circ(c,x,y,r,fg,bg){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(bg){c.fillStyle=bg;c.fill();}c.strokeStyle=fg;c.lineWidth=1.0;c.stroke();
}
function character(c,kind,x,y,scale,fg,shade,alt=false){
 c.save();c.translate(x,y);c.scale(scale,scale);
 const mid=alt?.72:1;
 const P=a=>polygon(c,a.map(([x,y])=>[x*mid,y]),fg,shade);
 const M=(a,p=fg,w=.75)=>mark(c,p,a.map(([x,y])=>[x*mid,y]),w);
 const C=(x,y,r,p=fg,b=shade)=>circ(c,x*mid,y,r,p,b);
 if(kind==='core'){
  for(const [a,b] of [[48,20],[39,31],[30,42]]){c.beginPath();c.ellipse(0,0,a*mid,b,0,0,Math.PI*2);c.strokeStyle=fg;c.lineWidth=1.1;c.stroke();}
  P([[-9,-23],[9,-23],[20,-8],[20,10],[7,26],[-7,26],[-20,10],[-20,-8]]);C(0,0,9);C(0,0,4);
  M([[-31,-29],[-14,-13],[-5,0],[14,13],[31,29]]);c.restore();return;
 }
 if(kind==='quadruped'){
  P([[-27,-26],[-9,-36],[13,-36],[29,-24],[23,18],[6,33],[-10,33],[-25,17]]);
  for(const a of [-1,1])for(const b of [-1,1]){
   P([[a*20,b*21],[a*43,b*34],[a*55,b*21],[a*52,b*12],[a*38,b*13],[a*18,b*5]]);C(a*40,b*24,5);
  }
  C(0,-12,9);M([[-16,9],[0,20],[16,9]]);c.restore();return;
 }
 if(kind==='probe'){
  P([[-28,-11],[-12,-21],[13,-21],[29,-10],[24,12],[0,20],[-24,12]]);
  for(const s of [-1,1])for(const n of [-1,1]){
   P([[s*13,n*10],[s*43,n*22],[s*48,n*30],[s*38,n*35],[s*7,n*14]]);
   C(s*45,n*29,12);C(s*45,n*29,8);C(s*45,n*29,2.1);
   M([[s*40,n*23],[s*46,n*31],[s*51,n*29]]);
  }
  C(0,0,8);C(0,0,4);M([[-19,7],[0,16],[19,7]]);c.restore();return;
 }
 if(kind==='crawler'){
  P([[-31,-8],[-19,-18],[14,-18],[29,-9],[26,7],[17,14],[-22,13]]);
  P([[-19,-9],[18,-9],[23,1],[11,7],[-14,7],[-24,2]]);
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const sy=-8+i*8,cx=s*(29-3*i),j=s*(41+i*7),toe=s*(55+i*5),by=sy+10+i*4;
   P([[cx-3,sy],[j,sy-7],[j+s*7,sy-4],[toe,by],[toe+s*2,by+10],[toe-s*5,by+6],[j,sy+3],[cx+3,sy+4]]);C(j,sy-4,2.8);
  }
  C(0,2,6);M([[-10,-13],[10,-13]]);c.restore();return;
 }
 const heavy=['heavy','brute','shield','siege'].includes(kind);
 const slim=['synth','blade','listener','nyx','prototype'].includes(kind);
 const sw=heavy?23:slim?14:19,shock=kind==='brute'?5:0;
 if(kind==='cloak')P([[-8,-37],[-20,-15],[-23,13],[-27,37],[-15,45],[-7,39],[0,48],[10,37],[17,44],[23,31],[17,-15],[8,-36]]);
 if(kind==='blade'||kind==='nyx'){
  P([[-10,-20],[-21,-42],[-14,-8]]);P([[10,-20],[21,-42],[14,-8]]);
 }
 if(kind==='listener'){
  C(-17,-31,7);C(17,-31,7);M([[-21,-27],[-14,-34]]);M([[14,-34],[21,-27]]);
 }
 const jaw=heavy?8:6;
 P([[-jaw,-35],[-jaw-2,-44],[-5,-50],[5,-50],[jaw+3,-44],[jaw,-35],[4,-30],[-5,-30]]);
 M([[-8,-40],[0,-39],[8,-40]],fg,2.1);
 P([[-8,-29],[8,-29],[sw,-23],[sw-4,-9],[10,0],[6,9],[-6,9],[-12,0],[-sw+4,-11],[-sw,-23]]);
 for(let k=0;k<4;k++)M([[-10+k*.5,-16+k*3],[0,-12+k*3],[10-k*.5,-16+k*3]]);
 const step=heavy?10:7;
 for(const s of [-1,1]){
  const X=a=>s*a;
  C(X(sw-3),-18,heavy?6:4.7);
  P([[X(sw-3),-23],[X(sw+7),-22],[X(sw+10),-14],[X(sw+7),-6],[X(sw+1),-5],[X(sw-1),-13]]);
  P([[X(sw+2),-9],[X(sw+8),-8],[X(sw+11),4],[X(sw+8),13],[X(sw+3),11],[X(sw+3),2]]);
  C(X(sw+6),3,3.8);
  const a=kind==='blade'?14:7;
  P([[X(sw+6),7],[X(sw+11),11],[X(sw+a),22+shock],[X(sw+3),22],[X(sw+2),12]]);
  P([[X(3),4],[X(step),5],[X(step+5),14],[X(step+5),24],[X(step),26],[X(5),20]]);
  C(X(step+1),25,heavy?4.7:3.3);
  P([[X(step-1),26],[X(step+4),26],[X(step+7),32],[X(step+7),42],[X(step+1),44],[X(step-2),37]]);
  P([[X(step-1),41],[X(step+6),42],[X(step+9),46],[X(step+13),47],[X(step+13),51],[X(step-2),51]]);
  M([[X(step+3),29],[X(step+3),39]]);
  if(kind==='shield'||(kind==='siege'&&s===-1))P([[X(sw-1),-13],[X(sw+15),-11],[X(sw+19),12],[X(sw+15),27],[X(sw+1),23],[X(sw-3),4]]);
 }
 if(kind==='guard')M([[10,-36],[18,-43],[18,-50]],fg,1.3);
 if(kind==='brute'||kind==='siege'){P([[31,9],[41,9],[41,21],[31,21]]);P([[38,18],[42,18],[42,50],[38,50]]);}
 if(kind==='synth')for(let k=0;k<4;k++)M([[-3,-7+k*4],[3,-7+k*4]],fg,.55);
 if(kind==='prototype'){C(0,-7,11);C(0,-7,5);M([[-19,-26],[-8,-19],[0,-7],[8,-19],[19,-26]]);}
 if(kind==='nyx'){M([[-15,-47],[-22,-32],[-22,16],[-16,35]]);M([[15,-47],[22,-32],[22,16],[16,35]]);}
 if(kind==='hunter')M([[-15,-21],[0,-26],[17,-21]]);
 if(kind==='armored')M([[-10,1],[0,4],[10,1]],fg,1.2);
 c.restore();
}
const COLS=4,ROWS=5,TERMINAL_TILE=17,NOX_TILE=18;
const tone={fg:'#e2eff0',dim:'#6e9a9d',accent:'#fdc499',shade:'#17363c'};
function blueprintTile(c,record,index){
 const [id,title,sub,detail,kind]=record,{fg,dim,accent,shade}=tone;
 c.save();c.textBaseline='top';
 c.fillStyle='#111f26';c.fillRect(0,0,X,Y);
 c.strokeStyle=dim;c.lineWidth=1.4;c.strokeRect(8,8,496,240);
 for(let x=14;x<500;x+=16)mark(c,'#567f793d',[[x,65],[x,208]],.6);
 for(let y=67;y<=208;y+=14)mark(c,'#567f793d',[[14,y],[501,y]],.6);
 c.fillStyle=accent;c.font='bold 11px monospace';c.fillText('ORDRE  /  DOSSIER UNITÉ',18,15);
 c.textAlign='right';c.fillText(String(index+1).padStart(2,'0')+' / '+M21_ENEMY_BLUEPRINTS.length,493,15);c.textAlign='left';
 c.font='bold 27px monospace';c.fillStyle=fg;c.fillText(id,18,33,276);
 c.font='bold 13px monospace';c.fillText(title,235,42,257);
 mark(c,dim,[[18,62],[494,62]],1.25);
 const aerial=kind==='probe'||kind==='crawler'||kind==='quadruped';
 character(c,kind,154,134,aerial?1.31:1.04,fg,shade);
 mark(c,dim,[[270,76],[270,192]],1);
 c.fillStyle=accent;c.font='bold 12px monospace';c.fillText('A  ·  SILHOUETTE',21,187);
 c.fillText('B  ·  DÉTAIL DE CHÂSSIS',291,187);
 c.save();c.beginPath();c.rect(296,76,191,102);c.clip();character(c,kind,392,aerial?130:182,aerial?1.03:1.79,dim,shade,true);c.restore();
 mark(c,dim,[[20,206],[493,206]],1.25);
 c.fillStyle=fg;c.font='bold 13px monospace';c.fillText(sub,20,215,470);
 c.fillStyle=accent;c.font='11px monospace';c.fillText(detail,20,232,470);c.restore();
}
export function createEnemyPlanCanvas(index,contextDocument=globalThis.document){
 const record=M21_ENEMY_BLUEPRINTS[index];
 if(!record||!contextDocument)return null;
 const cv=contextDocument.createElement('canvas');cv.width=1024;cv.height=512;
 const c=cv.getContext('2d');c.scale(2,2);blueprintTile(c,record,index);return cv;
}
function terminalTile(c){
 c.fillStyle='#101d22';c.fillRect(0,0,X,Y);
 c.strokeStyle='#4d7074';c.lineWidth=3;c.strokeRect(8,8,496,240);
 c.textBaseline='top';c.fillStyle='#f8c298';c.font='bold 16px monospace';c.fillText('ORDRE // REGISTRE HORS RÉSEAU',30,28);
 c.fillStyle='#f2f7f7';c.font='bold 26px monospace';c.fillText('TERMINAL DES ARCHIVES',30,63);
 mark(c,'#6f9da0',[[30,106],[480,106]],2);
 c.fillStyle='#a7c7c9';c.font='bold 17px monospace';c.fillText('00  ORDRES DU CONVOI 02',31,126);
 c.fillText('01—17  DOSSIERS TECHNIQUES',31,155);
 c.fillStyle='#f8c298';c.font='bold 15px monospace';c.fillText('LECTURE LOCALE  /  PRÊT',31,205);
}
function matrixAtlas(document,low){
 const cv=document.createElement('canvas'),scale=low?.625:1;cv.width=COLS*X*scale;cv.height=ROWS*Y*scale;
 const c=cv.getContext('2d');c.scale(scale,scale);
 for(let i=0;i<ROWS*COLS;i++){
  c.save();c.translate((i%COLS)*X,Math.floor(i/COLS)*Y);
  if(i===NOX_TILE)noxAtlasTile(c);
  else if(i===TERMINAL_TILE)terminalTile(c);
  else if(M21_ENEMY_BLUEPRINTS[i])blueprintTile(c,M21_ENEMY_BLUEPRINTS[i],i);
  c.restore();
 }
 return cv;
}
function noxAtlasTile(c){
 c.textBaseline='top';
 const fg='#d3d6d8',soft='#b9bec5',accent='#f5f7f8',shade='#14171b';
 c.fillStyle='#16191d';c.fillRect(0,0,X,Y);
 c.strokeStyle='#81878d';c.lineWidth=1.6;c.strokeRect(7,7,498,241);
 c.strokeStyle='#50565e';c.lineWidth=.6;c.strokeRect(12,12,488,232);
 for(let k=22;k<495;k+=13)mark(c,'#56616b53',[[k,53],[k,231]],.49);
 for(let k=56;k<232;k+=13)mark(c,'#56616b53',[[17,k],[494,k]],.49);
 c.fillStyle=accent;c.font='bold 23px monospace';c.fillText('NOX-1 // ASSEMBLAGE',19,17);
 c.fillStyle='#c6cfd8';c.font='11px monospace';c.fillText('ORDRE · PLAN ORIGINAL',340,23);
 mark(c,soft,[[16,45],[495,45]],1.3);
 c.save();c.translate(159,151);c.scale(1.47,1.47);
 const P=a=>polygon(c,a,fg,shade),M=(a,p=soft,w=.85)=>mark(c,p,a,w);
 // Main body and spaced exploded segments; antennae, black panels and white optics.
 P([[-7,-31],[-12,-38],[-10,-49],[-4,-55],[4,-55],[10,-49],[12,-38],[7,-31]]);
 M([[-8,-41],[-3,-41]],accent,2.1);M([[3,-41],[8,-41]],accent,2.1);M([[-4,-36],[4,-36]],accent,.70);
 M([[-9,-49],[-15,-57],[-16,-64]],fg,1.50);M([[9,-49],[15,-57],[16,-64]],fg,1.50);
 circ(c,-16,-64,1.85,accent,shade);circ(c,16,-64,1.85,accent,shade);
 P([[-10,-23],[10,-23],[16,-15],[12,-3],[6,2],[-7,2],[-12,-3],[-16,-15]]);
 P([[-13,-16],[-8,-18],[-6,-10],[-2,-8],[2,-8],[6,-10],[8,-18],[13,-16],[11,-4],[2,-1],[-2,-1],[-11,-4]]);
 M([[-4,-13],[0,-12],[4,-13]],accent,1.6);
 P([[-9,9],[9,9],[10,14],[5,18],[-5,18],[-10,14]]);
 for(const s of [-1,1]){
  const X=x=>s*x;
  P([[X(21),-21],[X(28),-23],[X(33),-17],[X(31),-9],[X(21),-9],[X(19),-15]]);
  circ(c,X(25),-17,2.6,soft,shade);
  P([[X(24),-3],[X(31),-3],[X(32),5],[X(29),13],[X(23),13],[X(22),5]]);
  P([[X(24),18],[X(30),18],[X(31),23],[X(28),29],[X(24),27],[X(22),22]]);
  P([[X(4),22],[X(11),23],[X(14),33],[X(10),36],[X(4),32]]);
  P([[X(5),40],[X(12),40],[X(15),50],[X(14),55],[X(7),53],[X(4),48]]);
  P([[X(6),58],[X(13),57],[X(17),59],[X(21),64],[X(21),66],[X(4),66]]);
  M([[X(16),-16],[X(20),-16]]);M([[X(27),-9],[X(27),-3]]);M([[X(26),13],[X(26),18]]);M([[X(8),34],[X(8),40]]);
 }
 c.restore();
 const notes=[
  [235,74,'A / TÊTE + ANTENNES'],[235,109,'B / OPTIQUES BLANCHES'],[235,143,'C / MODULE THORACIQUE'],[235,178,'D / MEMBRES ARTICULÉS'],
 ];
 for(let k=0;k<notes.length;k++){
  const [x,y,t]=notes[k];
  mark(c,soft,[[187+k%2*13,y+8],[217,y+8],[227,y+1]],.9);
  c.fillStyle=accent;c.font='bold 15px monospace';c.fillText(t,x,y,252);
  c.fillStyle=fg;c.font='10px monospace';c.fillText(['CAPTEURS DE PROXIMITÉ','SIGNATURE INDIVIDUELLE','BLINDAGE NOIR','GABARIT D’ASSEMBLAGE'][k],x,y+18,252);
 }
 c.fillStyle='#a0a5ab';c.font='bold 9px monospace';c.fillText('FICHE D’ATELIER  •  EXEMPLAIRE UNIQUE',236,227);
}
export const M21_NOX_PLAN_POS=Object.freeze({x:7.02,z:63.15});
const SCREENS=Object.freeze([-1,1].flatMap((side,bank)=>[65.76,68.14,70.52].flatMap((z,i)=>
 [3.65,2.18].map((y,row)=>({tile:bank*6+row*3+i,x:side*8.637,y,z,w:2.16,h:1.075,angle:-side*Math.PI/2})))));
const PROTOTYPES=Object.freeze([-6.6,-4.26,-1.92,1.92,4.26].map((x,i)=>
 ({tile:12+i,x,y:3.37,z:71.67,w:2.16,h:1.075,angle:Math.PI})));
const TERMINAL=Object.freeze({tile:TERMINAL_TILE,x:0,y:1.78,z:68.765,w:1.53,h:.77,angle:Math.PI});
const NOX=Object.freeze({tile:NOX_TILE,x:8.635,y:2.12,z:63.15,w:2.54,h:1.27,angle:-Math.PI/2});
export function createNoxPlanCanvas(contextDocument=globalThis.document){
 if(!contextDocument)return null;
 const cv=contextDocument.createElement('canvas');cv.width=1024;cv.height=512;
 const c=cv.getContext('2d');c.scale(2,2);noxAtlasTile(c);return cv;
}
export function buildEnemyBlueprints(T,scene,{low=false}={}){
 const group=new T.Group();group.name='M21 · Archives techniques ORDRE';scene.add(group);
 const frames=[...SCREENS,...PROTOTYPES,TERMINAL,NOX];
 const geo=new T.BoxGeometry(1,1,1);
 const rims=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0x303a38,roughness:.80,metalness:.40}),frames.length);
 const temp=new T.Object3D();
 for(let i=0;i<frames.length;i++){
  const item=frames[i];temp.rotation.set(0,item.angle,0);
  temp.position.set(item.x-Math.sin(item.angle)*.037,item.y,item.z-Math.cos(item.angle)*.037);
  temp.scale.set(item.w+.082,item.h+.087,.059);temp.updateMatrix();rims.setMatrixAt(i,temp.matrix);
 }
 rims.instanceMatrix.needsUpdate=true;rims.computeBoundingSphere();group.add(rims);
 let screen=null,matte=null,texture=null,screenGeo=null,printGeo=null,powered=false;
 if(typeof document!=='undefined'){
  texture=new T.CanvasTexture(matrixAtlas(document,low));texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  function geometry(panels){
   const ps=[],uv=[],indices=[];
   for(const {tile,x,y,z,w,h,angle} of panels){
    const base=ps.length/3,co=Math.cos(angle),si=Math.sin(angle);
    for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])ps.push(x+a*w*co,y+b*h,z-a*w*si);
    const l=(tile%COLS)/COLS+.002,r=l+1/COLS-.004,t=1-Math.floor(tile/COLS)/ROWS-.002,b=t-1/ROWS+.004;
    uv.push(l,b,r,b,r,t,l,t);indices.push(base,base+1,base+2,base,base+2,base+3);
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  screenGeo=geometry([...SCREENS,...PROTOTYPES,TERMINAL]);printGeo=geometry([NOX]);
  screen=new T.Mesh(screenGeo,new T.MeshBasicMaterial({map:texture,color:0xbbc5c4,toneMapped:true}));
  matte=new T.Mesh(printGeo,new T.MeshStandardMaterial({map:texture,color:0xf2eee7,roughness:.94,metalness:0}));
  screen.name='Archives · 17 fiches et terminal';matte.name='Plan analogique · NOX-1 UNIQUE';
  screen.visible=false;group.add(screen,matte);
 }
 function setPowered(on){powered=Boolean(on);if(screen)screen.visible=powered;}
 function dispose(){
  group.removeFromParent();geo.dispose();rims.material.dispose();screenGeo?.dispose();printGeo?.dispose();
  screen?.material.dispose();matte?.material.dispose();texture?.dispose();
 }
 return {group,noxStation:M21_NOX_PLAN_POS,setPowered,dispose,read:()=>({powered}),
  stats:{screens:SCREENS.length+PROTOTYPES.length,terminal:1,prints:1,units:M21_ENEMY_BLUEPRINTS.length,atlas:texture?1:0,calls:screen?3:1}};
}
