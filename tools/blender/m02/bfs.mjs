const R=new URL('../../../dist/',import.meta.url).href,W=await import(R+'m02bis-world.js'),{m02CombatSpace}=await import(R+'m02-encounter-space.js'),TW=await import(R+'m02bis-tower.js'),TR=await import(R+'m02bis-transit.js'),D=await import(R+'m02bis-dock.js'),{M02_DEFENSES}=await import(R+'m02-defense-layout.js');
const g=Array(10).fill(true),ok=(x,z)=>W.canOccupy(x,z,true,.27,...g);
const P=.2,vu=new Set(),f=[[43,92]],k=(x,z)=>Math.round(x/P)+','+Math.round(z/P);vu.add(k(43,92));
for(let i=0;i<f.length;i++){const [x,z]=f[i];for(const [a,b] of [[P,0],[-P,0],[0,P],[0,-P]]){const u=+(x+a).toFixed(2),v=+(z+b).toFixed(2);if(!vu.has(k(u,v))&&ok(u,v)){vu.add(k(u,v));f.push([u,v]);}}}
console.log('cases atteintes',f.length);
const pr=(n,o,r=o.radius||1.4)=>console.log(n,o.x,o.z,f.some(([x,z])=>Math.hypot(x-o.x,z-o.z)<r*.92)?'ok':'INACCESSIBLE');
for(const n of ['REGISTER','BATTERY','RADIO','CRANK','CUISINE','VEILLE','STREET_CLINIC','STREET_TERMINAL'])pr(n,W[n]);pr('console',TR.TRANSIT_CONSOLE);pr('badge',TW.TOWER_BADGE,2);pr('lecteur',TW.VAULT_READER,2);pr('module',TW.VAULT_MODULE,2);pr('quai',D.DOCK_CONTROL,2);
for(const [x,z] of W.STREET_PATROL)pr('patrouille',{x,z},.4);pr('pied escalier D',{x:7.45,z:9.6},.5);pr('pied escalier G',{x:-7.45,z:-47.2},.5);
for(const n of M02_DEFENSES)for(const u of n.units){const libre=[[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([a,b])=>ok(u.x+a,u.z+b));console.log(n.id,u.name,libre?'libre':'ENCOMBRÉ');}
const s=m02CombatSpace({grille:true,barrage:true,sas:true,tour:true,coffre:true,quai:true});console.log('obstacles',s.length,s.filter(o=>![o.x,o.z,o.hx,o.hz,o.height,o.y].every(Number.isFinite)).length);
