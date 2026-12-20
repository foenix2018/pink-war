// Positional fixtures are registered once. Respect the existing selection
// cadence, but sorting yields the same answer when eye and registry are static.
export function makeM14LightRefreshGate(interval=.18){
 let lastTime=-10,previousX,previousY,previousZ,previousCount,checks=0,sorts=0;
 return {
  shouldSelect(t,x,y,z,count){
   const rewind=t<lastTime;
   if(!rewind&&!(t-lastTime>interval))return false;
   lastTime=t;checks++;
   if(!rewind&&x===previousX&&y===previousY&&z===previousZ&&count===previousCount)return false;
   previousX=x;previousY=y;previousZ=z;previousCount=count;sorts++;
   return true;
  },
  stats:()=>({checks,sorts,sources:previousCount??0})
 };
}
