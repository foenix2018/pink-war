// Interior concrete rings for the pressure chamber, and a lighter
// pressed-steel liner for the control room. No gameplay or water inputs.
const forms={
 chambre:{axis:'x',materials:['plate','concrete','ceiling','ceiling','concrete','plate'],
  profile:[[0,1.58],[.071,.86],[.167,.05],[.50,0],[.833,.05],[.929,.86],[1,1.58]],
  ribs:[62.8,72.7,83.8,93.15],width:.53,depth:.17},
 orme:{axis:'z',materials:['dark','plate','whiteTile','plate','dark'],
  profile:[[0,.32],[.10,.14],[.24,.036],[.78,.036],[.91,.14],[1,.32]],
  ribs:[24.6,34.2,42.1],width:.17,depth:.068}
};

export const M05_TECH_CHAMBERS=Object.freeze(Object.keys(forms));
export function m05TechnicalChamberPlan(room){
 const f=forms[room?.id];if(!f)return null;
 const x=f.axis==='x',min=x?room.x1:room.z1,max=x?room.x2:room.z2;
 return {...f,id:room.id,
  from:x?room.z1:room.x1,to:x?room.z2:room.x2,
  section:f.profile.map(([t,h])=>[min+(max-min)*t,room.ceiling-h])};
}
export function renderM05TechnicalChamber(room,{M,quad}){
 const p=m05TechnicalChamberPlan(room);if(!p)return null;
 const pos=(i,z,d=0)=>{const [u,h]=p.section[i];return p.axis==='x'?[u,h-d,z]:[z,h-d,u];};
 let panels=0;
 function face(mat,a,b,c,dir=-1){
  const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
  if((u[2]*v[0]-u[0]*v[2])*dir<0)quad(mat,a,v,u);else quad(mat,a,u,v);
  panels++;
 }
 for(let i=1;i<p.section.length;i++){
  const a=i-1,b=i;
  face(M[p.materials[a]],pos(a,p.from),pos(b,p.from),pos(a,p.to));
  for(const z of p.ribs){
   const f=z-p.width*.5,r=z+p.width*.5,g=p.depth;
   if(p.id==='chambre'&&Math.abs(z-83.8)<.01&&i>=2&&i<=5)continue; // preserve the full-height anchor clearance
   face(M.steel,pos(a,f,g),pos(b,f,g),pos(a,r,g));
   // Flush guide insert on two structural ribs, no extra point lights.
   // Magenta stays exclusive to JANUS-9.
   const marker=p.id==='chambre'?(z===p.ribs[0]||z===p.ribs.at(-1))&&(i<=2||i>=5)
    :z!==p.ribs.at(-1)&&i>=2&&i<=4;
   if(marker){
    const l=z-.036,e=z+.036,d=g+.009;
    face(p.id==='chambre'?M.cyan:M.white,pos(a,l,d),pos(b,l,d),pos(a,e,d));
   }
   // Real closing edges to the higher roof, not a floating floor graphic.
   const A=pos(a,f),B=pos(b,f),C=pos(a,f,g),D=pos(a,r),E=pos(b,r),F=pos(a,r,g);
   const v=(a,b)=>a.map((k,j)=>k-b[j]),forward=p.axis==='x';
   quad(M.dark,A,v(forward?B:C,A),v(forward?C:B,A));
   quad(M.dark,D,v(forward?F:E,D),v(forward?E:F,D));
   panels+=2;
  }
 }
 return {panels,ribs:p.ribs.length,minHeadroom:Math.min(...p.section.map(v=>v[1]))-p.depth-.009};
}
