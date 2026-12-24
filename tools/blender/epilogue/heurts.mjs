// Liste les habitants de l'épilogue qui se croisent de trop près, entrent dans un étal ou passent sous le tram. node heurts.mjs
const {ROLES}=await import('../../../dist/epilogue-actes.js'),{DUREES,tram,planA}=await import('../../../dist/epilogue-scenario.js');
// étals, borne, tables, blindés : boîtes [x0,z0,x1,z1]
const B=[['étal pain',7.75,-5.1,9.2,-2.1],['étal soupe',7.75,2.1,9.2,5.1],['étal 7.2',7.75,5.7,9.2,8.7],['étal 10.8',7.75,9.3,9.2,12.3],['borne',-11.2,14.9,-10.15,16.3],['mur est',13.7,-30,20,30],['mur ouest',-20,-30,-13.3,30]];
for(const acte of ['rue','matin']){const vu={};for(let t=0;t<DUREES[acte];t+=.05){const L=Object.entries(ROLES[acte]).map(([id,f])=>[id,f(t)]).filter(([,r])=>r&&!r.hors);
 for(let i=0;i<L.length;i++){for(let j=0;j<i;j++){const d=Math.hypot(L[i][1].x-L[j][1].x,L[i][1].z-L[j][1].z),k=L[i][0]+'/'+L[j][0];if(d<.55&&!(vu[k]?.d<d))vu[k]={d,t};}
  if(acte==='matin')for(const [n,a,b,c,e] of B){const r=L[i][1];if(r.x>a-.12&&r.x<c+.12&&r.z>b-.12&&r.z<e+.12)vu[L[i][0]+' dans '+n]??={d:0,t,x:r.x,z:r.z};}
  const r=L[i][1];if(acte==='matin'&&!r.assis){const z=tram(t);if(Math.abs(r.x)<1.6&&r.z>-20.3+z&&r.z<-4.5+z)vu[L[i][0]+' dans tram']??={d:0,t};}}}
 for(const [k,v] of Object.entries(vu))console.log(acte,k,JSON.stringify(v));}
