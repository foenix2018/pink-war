import {Assembly,bevelBox,matrix} from './geo.js';

// The closed barrier segments are authored by the existing collision layout.
// Keep both three-metre passage gaps completely free; no extra collision.
export function createFareBarrier(T,o,M,low=false){
  const group=new T.Group();group.name='M05 / portiques de validation fermés';
  group.position.set(o.x,o.y||0,o.z);
  const a=new Assembly(),w=o.hx*2,d=o.hz*2,h=o.height;
  const n=Math.max(1,Math.round(w/.95)),pitch=w/n;
  const add=(material,size,p,r=[0,0,0],rounded=true)=>{
    const g=rounded?bevelBox(...size,Math.min(.025,...size.map(v=>v*.18)),1):new T.BoxGeometry(...size);
    a.add(g,material,matrix(p,r),false);g.dispose();
  };
  const bw=Math.min(.31,pitch*.65);
  for(let i=0;i<n;i++){
    const x=-w/2+(i+.5)*pitch;
    add(M.dark,[bw,.08,d],[x,.04,0]);
    add(M.steel,[bw*.82,h*.80,d*.80],[x,h*.46,0]);
    add(M.plate,[bw,h*.13,d*.94],[x,h*.865,0]);
    add(M.dark,[bw*.80,h*.055,d*.75],[x,h*.9575,0]);
    for(const sign of [-1,1]){
      add(M.red,[bw*.48,.025,d*.12],[x,h-.0125,sign*d*.28],[],false);
      if(!low)add(M.black,[bw*.46,.09,.015],[x,h*.70,sign*(d/2-.009)],[],false);
    }
    if(i<n-1){
      const gx=x+pitch/2,gw=pitch-bw+.02;
      add(M.glass,[gw,h*.52,Math.min(.035,d*.20)],[gx,h*.55,0]);
      add(M.steel,[gw,.035,Math.min(.05,d*.30)],[gx,h*.81,0]);
      add(M.steel,[gw,.035,Math.min(.05,d*.30)],[gx,h*.29,0]);
    }
  }
  // Solid end posts delimit each closed span, not the free passages.
  const ew=Math.min(.075,w*.12);
  for(const x of [-w/2+ew/2,w/2-ew/2])add(M.steel,[ew,h*.84,d*.82],[x,h*.42,0]);
  // End infill panels close the edge between the last reader and end post.
  const edge=(pitch-bw)/2;
  if(edge>ew)for(const side of [-1,1]){
    const x=side*(w/2-(edge+ew)/2);
    add(M.glass,[edge-ew,h*.52,Math.min(.035,d*.2)],[x,h*.55,0]);
  }
  a.build(group);for(const item of a.items)item.geometry.dispose();a.items.length=0;
  return group;
}
