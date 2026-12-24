// vagues.mjs : chaque départ d'ennemi du chapitre 3 est-il hors des objets, et relié à pied au joueur ?
const R=new URL('../../../dist/',import.meta.url);
const {sectorObstacles,sectorTraversal}=await import(new URL('m03-nuit-world.js',R)),{bodyOverlapsHeight,footprintContains}=await import(new URL('world-collision.js',R)),{reconstructionOpening:L}=await import(new URL('m03-reconstruction-layout.js',R));
const T=sectorTraversal(),N=T.navigation,ix=(x,z)=>Math.round((z-N.edge)/2)*N.size+Math.round((x-N.edge)/2);
const ouvert=['cellule','barriere','remorque'];
const O=[...sectorObstacles(),...L.extraObstacles({open:ouvert}),...L.CHECKPOINT_POSTS],G=N.rasterizeSolid(O,{edge:N.edge,size:N.size});
const D=new Int32Array(G.length).fill(-1);
const proche=(x,z)=>{let b=-1,c=9;const i=ix(x,z);if(!G[i])return i;for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){const j=i+dz*N.size+dx;if(!G[j]&&Math.hypot(dx,dz)<c){c=Math.hypot(dx,dz);b=j;}}return b;};
const q=[proche(0,-60)];D[q[0]]=0;for(let r=0;r<q.length;r++){const i=q[r];for(const n of [i-1,i+1,i-N.size,i+N.size])if(!G[n]&&D[n]<0){D[n]=D[i]+1;q.push(n);}}
const libre=(x,z,r=.5)=>!O.some(o=>!o.walkableSurface&&footprintContains(o,x,z,r)&&bodyOverlapsHeight({x,z,elevation:T.height(x,z)},o));
const voisin=(x,z)=>{for(let r=.3;r<5;r+=.3)for(let a=0;a<6.28;a+=.4){const X=+(x+r*Math.cos(a)).toFixed(1),Z=+(z+r*Math.sin(a)).toFixed(1);if(libre(X,Z)&&Math.abs(T.height(X,Z)-T.height(x,z))<.3)return X+','+Z;}return '?';};
console.log('cases reliées à l’avenue :',q.length);let ko=0,tot=0;
const pts=v=>Array.isArray(v)?v.flatMap(pts):v&&typeof v==='object'?(Number.isFinite(v.x)&&Number.isFinite(v.z)?[v,...pts(v.patrolRoute?.points||v.patrolRoute||[])]:Object.values(v).flatMap(pts)):[];
for(const [g,e] of Object.entries(L.ENCOUNTERS))for(const {x,z} of pts(e)){if(!Number.isFinite(x))continue;tot++;const h=T.height(x,z),b=O.filter(o=>!o.walkableSurface&&footprintContains(o,x,z,.36)&&bodyOverlapsHeight({x,z,elevation:h},o)).map(o=>o.kind+(o.quai?'*':'')),d=D[proche(x,z)];if(b.length||!(d>=0)){ko++;console.log(g,x,z,'h',h.toFixed(2),b.join(),d>=0?'relié '+d:'ISOLÉ',b.length?'→ '+voisin(x,z):'');}}
console.log(tot,'points,',ko,'à revoir');
