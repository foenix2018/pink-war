export function frontWreckSeat({x,z,yaw},height){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const at=(u,v)=>height(x+u*c+v*s,z-u*s+v*c);
 const tires=[];
 for(const u of [-1.25,1.25])for(const v of [-1.40,1.42])tires.push([u,v,at(u,v)]);
 const du=((tires[2][2]+tires[3][2])-(tires[0][2]+tires[1][2]))/5.0;
 const dv=((tires[1][2]+tires[3][2])-(tires[0][2]+tires[2][2]))/5.64;
 // A wreck has collapsed into the verge; at least one axle is lightly sunk.
 const baseline=Math.min(...tires.map(([u,v,y])=>y-du*u-dv*v))-.055;
 return {baseline,du,dv,c,s,tires};
}
