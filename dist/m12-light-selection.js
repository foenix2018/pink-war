// Fixed prefix of the same stable distance ordering. Only authored sources
// in the original range and with non-zero intensity can occupy a slot.
export function makeM12LightSelection(capacity){
 const ranked=new Array(capacity), distances=new Float64Array(capacity);
 return (sources,x,y,z)=>{
  let count=0;
  for(const light of sources){
   if(!(light.intensity>0))continue;
   const p=light.position,d=Math.hypot(p.x-x,p.y-y,p.z-z);
   if(!(d<light.distance+12))continue;
   let index=count;
   while(index>0&&d<distances[index-1])index--;
   if(index>=capacity)continue;
   for(let j=Math.min(count,capacity-1);j>index;j--){
    ranked[j]=ranked[j-1];distances[j]=distances[j-1];
   }
   ranked[index]=light;distances[index]=d;count=Math.min(capacity,count+1);
  }
  for(let i=count;i<capacity;i++)ranked[i]=undefined;
  return ranked;
 };
}
