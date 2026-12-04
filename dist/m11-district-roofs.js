export function districtRoofSection(site,variant){
 const [x,z,y,w,d,h]=site,base=y+h+.202;
 const spare=x===-44.75&&z===-24,phase=Math.abs(Math.round(x))%3;
 const profiles={
  civic:phase===0?[[-.5,0],[-.38,.54],[-.18,.88],[.22,.84],[.43,.44],[.5,0]]
   :phase===1?[[-.5,0],[-.40,.41],[-.16,1.30],[.21,1.20],[.40,.52],[.5,0]]
   :[[-.5,0],[-.31,.69],[-.06,.99],[.33,.68],[.5,0]],
  helix:phase===0?[[-.5,0],[-.40,.72],[-.14,1.74],[.21,1.85],[.42,.65],[.5,0]]
   :[[-.5,0],[-.28,.47],[-.12,.85],[.22,1.24],[.39,.90],[.5,0]],
  ordre:phase===0?[[-.5,0],[-.39,.43],[-.12,1.16],[.09,1.16],[.20,.51],[.5,0]]
   :[[-.5,0],[-.31,.56],[-.05,.82],[.19,.82],[.39,.29],[.5,0]]
 };
 const profile=(spare?[[-.5,0],[-.36,.24],[.31,.24],[.5,0]]:profiles[variant]).map(([a,b])=>[x+a*w,base+b*(spare?1:(w>=14?1.74:1.55))]);
 return {profile,base,z1:z-d*.50,z2:z+d*.50,spare,variant};
}
export function attachDistrictRoof(kit,site,variant,{low=false}={}){
 const {quad,rod,box}=kit,{profile,base,z1,z2,spare}=districtRoofSection(site,variant);
 const skin=variant==='civic'?(site[0]%2?'civicRoofGrey':'civicRoofOxide'):variant==='helix'?'concrete':'steel';
 const front=variant==='civic'?'brick':variant==='helix'?'paint':'dark';
 let facets=0;
 for(let i=0;i<profile.length-1;i++){
  const [[x,h],[X,H]]=profile.slice(i,i+2),g=Math.min(h,H);
  quad([x,h,z1],[x,h,z2],[X,H,z2],[X,H,z1],skin);facets++;
  if(g>base+.01){
   quad([x,base,z2],[X,base,z2],[X,g,z2],[x,g,z2],front);
   quad([X,base,z1],[x,base,z1],[x,g,z1],[X,g,z1],front);
  }
  if(H>h+.009){
   quad([x,h,z2],[X,h,z2],[X,H,z2],[x,h,z2],front);
   quad([X,h,z1],[x,h,z1],[X,H,z1],[X,h,z1],front);
  }else if(h>H+.009){
   quad([x,H,z2],[X,H,z2],[x,h,z2],[x,H,z2],front);
   quad([X,H,z1],[x,H,z1],[x,h,z1],[X,H,z1],front);
  }
  for(const z of [z1,z2]){
   rod([x,h+.019,z],[X,H+.019,z],variant==='civic'?.045:.073,'edge');
   if(!spare&&g-base>.68){
    const l=X-x;
    if(l>.66)box([(x+X)/2,g-.34,z+(z===z1?-.012:.012)],[l*.68,.31,.043],variant==='civic'?'civicglass':'coldglass');
   }
  }
  if(i>0&&(!low||i%2===0))rod([x,h+.028,z1+.09],[x,h+.028,z2-.09],.042,variant==='civic'?'rust':'edge');
 }
 for(const i of [0,profile.length-1]){
  const [x,y]=profile[i];rod([x,y+.033,z1-.06],[x,y+.033,z2+.06],.059,'edge');
 }
 return facets;
}
