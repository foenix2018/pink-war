// The same roof bands drive colliders and visible cladding. Their open slots
// stay open; all fixtures are hung from solid bands or from the chamber rim.
export function janusRoofBands(a){
 if(!a.roof)return [];
 const bands=[];
 for(let z=a.z1;z<a.z2;z+=12){
  const to=Math.min(z+10,a.z2),end=Math.min(z+12,a.z2);
  bands.push({from:z,to,open:to<end?[to,end]:null});
 }
 return bands;
}

export function janusRingSections(chamber,low){
 const n=low?20:28,out=[];
 for(let i=0;i<n;i++){
   const t=i/n*Math.PI*2;
   if(Math.sin(t)>.86)continue;
   out.push({x:chamber.x+Math.cos(t)*(chamber.r-.18),z:chamber.z+Math.sin(t)*(chamber.r-.18),yaw:-t-Math.PI/2});
 }
 return out;
}

export function renderJanusOverhead({AREAS,CHAMBER,LIFT,M,piece,low}){
 const count={}, add=(id,...args)=>{piece(...args);count[id]=(count[id]||0)+1;};
 for(const a of AREAS){
  const w=a.x2-a.x1,x=(a.x1+a.x2)/2,y=a.roof;
  if(!y)continue;
  const industrial=a.id==='ateliers'||a.id==='centre';
  const narrow=a.id==='couloir'||a.id==='securite';
  const tint=a.id==='archives'||a.id==='centre'?M.ledBlue:a.id==='securite'?M.ledRed:M.ledWhite;
  for(const {from,to} of janusRoofBands(a)){
    const depth=to-from,z=(from+to)/2;
    if(depth<1.6)continue;
    if(a.id==='ascenseur'&&to>LIFT.z-LIFT.hz-1&&from<LIFT.z+LIFT.hz+1)continue;
    // Main web and flange faces; no decorative strips hanging under an opening.
    const rib=industrial?.47:.27,drop=industrial?.68:.36;
    for(const zc of [from+.31,to-.31]){
      add(a.id,M.graphite,x,y-drop,zc,w,drop-.092,rib);
      add(a.id,M.steel,x,y-drop-.062,zc,w,.07,rib+.21);
      add(a.id,M.dark,x,y-.12,zc,w,.14,rib+.22);
      for(const xc of [a.x1+.40,a.x2-.40]){
        add(a.id,M.steel,xc,y-drop,zc,.69,drop,.73);
        add(a.id,M.plate,xc,y-drop-.071,zc,.77,.08,.82);
      }
    }
    const xs=industrial?[a.x1+w*.24,a.x2-w*.24]:[x];
    for(const xc of xs){
      // Service trays are distinct from light housings, with anchors to the slab.
      add(a.id,M.plate,xc,y-.57,z,narrow?.70:.86,.10,depth-.55);
      for(const d of [-.30,.30])add(a.id,M.graphite,xc+d,y-.48,z,.055,.15,depth-.55);
      const n=low?2:3;
      for(let k=1;k<=n;k++){
        const zz=from+k*depth/(n+1);
        for(const d of [-.27,.27])add(a.id,M.steel,xc+d,y-.55,zz,.07,.55,.09);
      }
      // A real enclosure, small lens and a separate fire-rated connector.
      for(const d of [-.29,.29])add(a.id,M.graphite,xc+d,y-.632,z,.115,.104,.21);
      add(a.id,M.dark,xc,y-.83,z,1.66,.25,.58);
      add(a.id,M.steel,xc,y-.865,z,1.74,.055,.61);
      add(a.id,tint,xc,y-.887,z,1.30,.035,.15);
      for(const side of [-1,1])add(a.id,M.graphite,xc+side*.79,y-.888,z,.12,.08,.24);
    }
    if(!low&&a.id==='archives')for(const xc of [a.x1+w*.32,a.x2-w*.32]){
      add(a.id,M.grid,xc,y-.28,z,1.74,.13,1.43);
      for(const zz of [z-.69,z+.69])add(a.id,M.plate,xc,y-.30,zz,1.83,.12,.07);
    }
  }
 }
 for(const p of janusRingSections(CHAMBER,low)){
   add('supervision',M.graphite,p.x,5.94,p.z,4.0,.38,.43,p.yaw);
   add('supervision',M.steel,p.x,5.89,p.z,4.03,.075,.53,p.yaw);
 }
 return Object.freeze(count);
}

export const JANUS_LINER_RUNS=Object.freeze([
 {id:'couloir-sud',axis:'x',fixed:0,side:-1,start:-43.6,end:-6.55},
 {id:'couloir-nord',axis:'x',fixed:-20,side:1,start:-43.6,end:-6.55},
 {id:'galerie',axis:'x',fixed:-55,side:1,start:-31.2,end:32.4},
 {id:'sortie',axis:'z',fixed:76,side:1,start:-37.2,end:-4.6},
].map(Object.freeze));

export function renderJanusWallLiners({M,piece,low}){
 let count=0;
 for(const run of JANUS_LINER_RUNS){
  const n=Math.ceil((run.end-run.start)/(low?4.7:3.85)),step=(run.end-run.start)/n;
  const place=(mat,u,y,w,h,d,offset)=>{
   const face=run.fixed+run.side*(.25+offset),along=run.axis==='x';
   piece(mat,along?u:face,y,along?face:u,along?w:d,h,along?d:w);count++;
  };
  for(let i=0;i<n;i++){
   const u=run.start+(i+.5)*step;
   place(M.panel,u,.32,step-.11,.83,.063,.029);
   place(M.graphite,u,.27,step-.075,.095,.075,.035);
   place(M.steel,u,1.15,step-.11,.095,.068,.035);
   place(M.graphite,u-step*.5+.09,.49,.075,.61,.063,.040);
   if(!low||i%2===0)for(const y of [.44,1.02]){
    place(M.steel,u+step*.5-.19,y,.095,.085,.014,.07);
   }
  }
  if(run.id.startsWith('couloir')){
   const u=(run.start+run.end)/2,len=run.end-run.start;
   place(M.dark,u,2.52,len,.105,.11,.041);
   place(M.steel,u,2.58,len,.046,.138,.041);
   for(let p=run.start+.6;p<run.end;p+=low?4.2:3.1)
    place(M.plate,p,2.43,.16,.25,.085,.035);
  }
 }
 return count;
}
