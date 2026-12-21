// Archive furniture sits wholly in original solid cells. Vary stock, not the route.
const stock=['tan','offwhite','book','green','redbook','paper'];
export function i2ArchiveRack(b,grid,i,j){
 const exists=(a,q)=>{const k=grid[j+q]?.[i+a];return !!k&&k!=='#';};
 const zz=[-1,1].filter(s=>exists(0,s)),xx=[-1,1].filter(s=>exists(s,0));
 const alignedZ=zz.length>=xx.length;
 const fronts=alignedZ?zz:xx;
 const put=(m,x,y,z,w,h,d)=>alignedZ?b(m,x,y,z,w,h,d):b(m,z,y,x,d,h,w);
 const seed=(i*17+j*31)%12;
 const detailed=seed%3===0||grid[j]?.[i-1]==='P'||grid[j]?.[i+1]==='P';
 const skin=seed%3===0?'paint':'dark';
 // Recessed storage on either side of a solid central divider; no walk-through gaps.
 put('iron',0,1.71,0,2.95,3.41,fronts.length?1.75:2.96);
 put('dark',0,.21,0,2.94,.37,2.94);
 put('iron',0,3.355,0,2.95,.11,2.96);
 for(const side of [-1,1]){
  put('iron',side*1.417,1.782,0,.108,3.16,2.91);
  put('dark',0,1.79,side*1.10,2.69,3.02,fronts.includes(side)?.035:.70);
 }
 for(const s of fronts){
  const at=(m,x,y,z,w,h,d)=>put(m,x,y,z*s,w,h,d);
  at(skin,0,.637,1.239,2.79,.477,.494);
  for(const x of [-.699,.699]){
   at('iron',x,.629,1.477,1.346,.393,.028);
   at('dark',x,.649,1.491,.260,.064,.017);
  }
  for(const y of [.895,1.529,2.188,2.827]){
   at('iron',0,y,1.277,2.78,.060,.412);
   at('edge',0,y+.004,1.483,2.77,.013,.028);
  }
  at(skin,0,3.225,1.285,2.77,.138,.375);
  at('dark',0,3.231,1.479,.92,.095,.022);
  for(const x of (detailed?[-.34,-.16,.02,.20,.34]:[0]))at('paper',x,3.231,1.493,.126,.024,.012);
  for(const [row,y] of [1.559,2.218,2.857].entries()){
   const h=.31+(seed+row)%3*.045;
   const shift=(seed%3-1)*.056;
   const box=seed%2===0&&row!==2||row===0;
   if(box){
    const x=(row%2?-1:1)*.755+shift;
    at(row===1?'tan':'paper',x,y+h*.5,1.293,.73,h,.347);
    at('cream',x,y+h+.021,1.297,.765,.042,.372);
    at('offwhite',x,y+h*.61,1.475,.278,.068,.017);
    at('dark',x,y+h*.31,1.479,.215,.056,.015);
   }
   const center=(box?(row%2?.54:-.54):0)+shift;
   // Binders share a simple box primitive but their heights, spines and gaps vary.
   const binders=detailed?4:2;
   if(row===2&&seed%3===2)continue;
   for(let q=0;q<binders;q++){
    const hh=(row===2?.22:.35)+((q*7+seed+row)%4)*.025,x=center+(q-(binders-1)*.5)*.242;
    at(stock[(seed+q*3+row)%stock.length],x,y+hh/2,1.31,.203,hh,.293);
    if(detailed&&(q+seed+row)%2===0)at('offwhite',x,y+hh*.72,1.461,.093,.065,.016);
   }
   const stop=center-.54;
   if(stop> -1.32)at('dark',stop,y+.116,1.28,.032,.232,.331);
  }
 }
}
