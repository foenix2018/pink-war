// carte des emplacements possibles : distance au plus proche obstacle, aux points du parcours et à la route de l'ambulance
const R=new URL('../../../dist/',import.meta.url).pathname;const {sectorObstacles}=await import(R+'m03-nuit-world.js'),{reconstructionOpening:L}=await import(R+'m03-reconstruction-layout.js');
const O=sectorObstacles().filter(o=>o.y<1.3&&o.y+o.height>.5&&!String(o.kind).startsWith('ordre')),P=[...L.INTERACTIONS,...L.SUPPLIES,...L.STAGES.map(s=>s.checkpoint).filter(Boolean),...Object.values(L.ENCOUNTERS).flatMap(e=>e.units)];
const V=L.VAN_PATH;const seg=(x,z)=>{let m=1e9;for(let i=1;i<V.length;i++){const a=V[i-1],b=V[i],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l));m=Math.min(m,Math.hypot(x-a.x-dx*t,z-a.z-dz*t));}return m;};
const mur=(x,z)=>{let m=1e9;for(const o of O)m=Math.min(m,Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz)));return m;};
for(const a of process.argv.slice(2)){const [n,x0,x1,z0,z1]=a.split(',');console.log(n,'colonnes x',x0,'→',x1);
 for(let z=+z0;z<=+z1;z+=.8){let s=z.toFixed(1).padStart(7)+' ';for(let x=+x0;x<=+x1;x+=.8){const m=mur(x,z),p=Math.min(...P.map(q=>Math.hypot(q.x-x,q.z-z))),v=seg(x,z);s+=m<.05?'#':m<.75?'+':v<2.6?'v':p<1.9?'o':m<1.3?'A':'.';}console.log(s);}}
