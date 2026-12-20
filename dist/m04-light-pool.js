const WEIGHTED_ZONES=new Set(['quai','sas','cour','hangar','atelier','relais-est','maintenance','anneau','portique']);

// Only the first 3–5 lamps are used; keep that exact ranked prefix without
// creating a pair per fixture or sorting and discarding the rest.
export function makeM04LightSelector(limit){
 const selected=new Array(limit),scores=new Float64Array(limit);
 return (lights,p,zone)=>{
  let count=0;
  const weighted=WEIGHTED_ZONES.has(zone);
  for(const light of lights){
   const d=(p.x-light.x)**2+(p.y-light.y)**2+(p.z-light.z)**2;
   if(!(d<light.distance**2*1.45))continue;
   const score=weighted?light.intensity*(light.accent?1.30:1)/(d+5):-d;
   let index=count;
   // Strict comparison preserves source order for ties, just like stable sort.
   while(index>0&&score>scores[index-1])index--;
   if(index>=limit)continue;
   for(let j=Math.min(count,limit-1);j>index;j--){selected[j]=selected[j-1];scores[j]=scores[j-1];}
   selected[index]=light;scores[index]=score;count=Math.min(limit,count+1);
  }
  for(let i=count;i<limit;i++)selected[i]=undefined;
  return selected;
 };
}
