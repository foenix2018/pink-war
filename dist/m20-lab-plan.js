// M20 — La dernière veille : le complexe CONVERGENCE, grand laboratoire.
// Module pur, sans dépendance. La physique (m20-layout.js) et le rendu (m20-lab.js) lisent la même halle :
// - les surfaces où l'on marche (plateaux, liaisons, voies) restent celles du niveau, à 12 m ;
// - autour, la vallée naturelle devient une fosse technique à fond plat, aux parois verticales ;
// - une halle fermée couvre les secteurs 0 à 7 ; seule l'aube (secteur 8) reste à l'air libre,
//   derrière le grand portail sud aligné sur la liaison 7 et son auvent.
export const HALL=Object.freeze({
 x0:-188,x1:168,z0:-106,z1:144,           // faces intérieures des murs (alignées sur la grille de 2 m)
 wall:2,pit:-28,footing:-52,               // épaisseur des murs, fond de fosse, pied des fondations
 eave:46,ceiling:70,crown:78,chamfer:44,   // naissance des fermes, sous-face du plafond plat, faîtage, longueur du chanfrein
 bays:15,                                  // travées est-ouest entre portiques
 portal:Object.freeze({x0:94,x1:116,top:34}) // grand portail de l'aube dans le mur sud
});
export const PIT_DROP=1;                    // largeur du passage plateau → fosse (une maille de la grille)
export const inHall=(x,z)=>x>=HALL.x0&&x<=HALL.x1&&z>=HALL.z0&&z<=HALL.z1;
// Emprises rectangulaires (distance de Tchebychev) des surfaces jouables : plateaux et liaisons + 7 m,
// voies + 1 m de chaque côté. Tout ce que le niveau considère comme « dedans » reste à plat.
export function walkBoxes(decks,trails){
 const out=decks.map(f=>({id:f.id,x1:f.x1-7,x2:f.x2+7,z1:f.z1-7,z2:f.z2+7,h:f.height}));
 for(const r of trails)for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],m=r.width/2+1;
  out.push({id:r.id,x1:Math.min(a[0],b[0])-m,x2:Math.max(a[0],b[0])+m,z1:Math.min(a[1],b[1])-m,z2:Math.max(a[1],b[1])+m,h:Math.min(a[2],b[2])});
 }
 return out;
}
export function boxDistance(b,x,z){return Math.max(b.x1-x,x-b.x2,b.z1-z,z-b.z2,0);}
// Sol de la halle (l'appelant vérifie inHall) : plat sur les emprises, paroi en une maille, fond de fosse plat.
export function labGround(boxes,x,z){
 let dd=Infinity,h=HALL.pit;
 for(const b of boxes){const d=boxDistance(b,x,z);if(d<dd||(d===dd&&b.h>h)){dd=d;h=b.h;}}
 if(dd<=0)return h;
 if(dd>=PIT_DROP)return HALL.pit;
 const t=dd/PIT_DROP;return h+(HALL.pit-h)*t*t*(3-2*t);
}
// Bords des plateaux dans la halle, à partir des nœuds réels de la grille physique (2 m).
// Une maille est « haute » quand ses quatre nœuds sont à la cote de marche. Chaque arête entre une maille
// haute et une maille de fosse est un bord (garde-corps + façade des niveaux inférieurs) ; chaque arête entre
// une maille haute et le mur de la halle est un appui contre le mur (collision du mur), sauf dans le portail.
export function labEdges(samples,grid,{level=12}={}){
 const {min,step,n}=grid,nodeX=i=>min+i*step,at=(i,j)=>samples[j*n+i];
 const i0=Math.round((HALL.x0-min)/step),i1=Math.round((HALL.x1-min)/step),j0=Math.round((HALL.z0-min)/step),j1=Math.round((HALL.z1-min)/step);
 const W=i1-i0,H=j1-j0,top=new Uint8Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const a=at(i0+i,j0+j),b=at(i0+i+1,j0+j),c=at(i0+i,j0+j+1),d=at(i0+i+1,j0+j+1);
  top[j*W+i]=Math.min(a,b,c,d)>=level-.001?1:0;
 }
 const isTop=(i,j)=>i>=0&&i<W&&j>=0&&j<H&&top[j*W+i]===1,inside=(i,j)=>i>=0&&i<W&&j>=0&&j<H;
 const runs=[];
 // Arêtes horizontales (le long de x) puis verticales (le long de z), regroupées en segments continus.
 for(let j=0;j<=H;j++){
  let cur=null;
  for(let i=0;i<=W;i++){
   const below=isTop(i,j-1),above=isTop(i,j),kind=i<W&&below!==above?(inside(i,j-1)&&inside(i,j)?'edge':'wall'):null;
   const side=kind?(below?1:-1):0; // +1 : la fosse (ou le mur) est côté z croissant
   if(cur&&(kind!==cur.kind||side!==cur.side)){runs.push(cur);cur=null;}
   if(kind&&!cur)cur={axis:'x',kind,side,a:nodeX(i0+i),b:nodeX(i0+i+1),at:nodeX(j0+j)};
   else if(kind)cur.b=nodeX(i0+i+1);
  }
 }
 for(let i=0;i<=W;i++){
  let cur=null;
  for(let j=0;j<=H;j++){
   const left=isTop(i-1,j),right=isTop(i,j),kind=j<H&&left!==right?(inside(i-1,j)&&inside(i,j)?'edge':'wall'):null;
   const side=kind?(left?1:-1):0; // +1 : la fosse (ou le mur) est côté x croissant
   if(cur&&(kind!==cur.kind||side!==cur.side)){runs.push(cur);cur=null;}
   if(kind&&!cur)cur={axis:'z',kind,side,a:nodeX(j0+j),b:nodeX(j0+j+1),at:nodeX(i0+i)};
   else if(kind)cur.b=nodeX(j0+j+1);
  }
 }
 // Le portail sud est ouvert : la liaison 7 y traverse le mur sans obstacle.
 const out=[];
 for(const r of runs){
  if(r.kind==='wall'&&r.axis==='x'&&r.at===HALL.z0){
   const p=HALL.portal;
   if(r.a<p.x0)out.push({...r,b:Math.min(r.b,p.x0)});
   if(r.b>p.x1)out.push({...r,a:Math.max(r.a,p.x1)});
   continue;
  }
  out.push(r);
 }
 return {runs:out,top,W,H,i0,j0,step,min};
}
export const RAIL={height:1.1,inset:.18,thick:.06};
// Collisions : un garde-corps par bord (de la dalle à la main courante), un pan de mur par appui.
export function labColliders(edges){
 const out=[];
 for(const [k,r] of edges.runs.entries()){
  const len=r.b-r.a,mid=(r.a+r.b)/2;
  if(r.kind==='edge'){
   const off=r.at-r.side*RAIL.inset,half=RAIL.thick/2+.04;
   out.push(r.axis==='x'?{id:`lab-rail-${k}`,kind:'garde-corps',x:mid,z:off,y:12,hx:len/2,hz:half,height:RAIL.height,navPad:.12}
    :{id:`lab-rail-${k}`,kind:'garde-corps',x:off,z:mid,y:12,hx:half,hz:len/2,height:RAIL.height,navPad:.12});
  }else{
   const off=r.at+r.side*HALL.wall/2;
   out.push(r.axis==='x'?{id:`lab-wall-${k}`,kind:'mur de halle',x:mid,z:off,y:12,hx:len/2,hz:HALL.wall/2,height:30,navPad:.12}
    :{id:`lab-wall-${k}`,kind:'mur de halle',x:off,z:mid,y:12,hx:HALL.wall/2,hz:len/2,height:30,navPad:.12});
  }
 }
 return out;
}
// Section transversale (nord-sud) d'un portique : poteau, chanfrein, plafond plat, chanfrein, poteau.
// Retourne la cote de la membrure inférieure en z.
export function frameUnderside(z){
 const {z0,z1,eave,ceiling,chamfer}=HALL;
 if(z<=z0+chamfer)return eave+(ceiling-eave)*Math.max(0,(z-z0)/chamfer);
 if(z>=z1-chamfer)return eave+(ceiling-eave)*Math.max(0,(z1-z)/chamfer);
 return ceiling;
}
export const frameX=k=>HALL.x0+(HALL.x1-HALL.x0)*k/HALL.bays;
// Distance (en m) de chaque maille de fosse à la plus proche maille haute ou au mur, pour placer les
// colonnes de calcul et le cœur hors de toute circulation, sans contact avec les façades.
export function pitClearance(edges){
 const {top,W,H}=edges,D=new Float32Array(W*H).fill(1e9);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(top[j*W+i]||i===0||j===0||i===W-1||j===H-1)D[j*W+i]=0;
 // Deux passes de chanfrein (approximation euclidienne 1 / √2).
 const s2=Math.SQRT2;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;let v=D[k];
  if(i>0)v=Math.min(v,D[k-1]+1);if(j>0)v=Math.min(v,D[k-W]+1);if(i>0&&j>0)v=Math.min(v,D[k-W-1]+s2);if(i<W-1&&j>0)v=Math.min(v,D[k-W+1]+s2);D[k]=v;}
 for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const k=j*W+i;let v=D[k];
  if(i<W-1)v=Math.min(v,D[k+1]+1);if(j<H-1)v=Math.min(v,D[k+W]+1);if(i<W-1&&j<H-1)v=Math.min(v,D[k+W+1]+s2);if(i>0&&j<H-1)v=Math.min(v,D[k+W-1]+s2);D[k]=v;}
 return {D,clear:(x,z)=>{const i=Math.floor((x-HALL.x0)/edges.step),j=Math.floor((z-HALL.z0)/edges.step);return i<0||j<0||i>=W||j>=H?0:D[j*W+i]*edges.step;}};
}
