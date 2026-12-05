import {Assembly} from './geo.js';
export function helixLobbyWing(side,steps=12){
 // The two ceramic wings take their load on the existing lobby roof.
 // Their tips twist around a clear light gap; the underside never enters
 // the older canopy (or its existing fixtures) below the roof plane.
 const wing=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,u=side*(19.75-(side<0?16.95:16.55)*t),
   y=15.59+(side<0?7.34:6.62)*Math.pow(t,.98)+.74*Math.sin(t*Math.PI),
   z=-25+(side<0?2.16:-1.22)*t,half=8.31-(side<0?1.13:1.75)*t;
  const sweep=side*.51*Math.sin(t*Math.PI),taper=.37+.32*Math.sin(t*Math.PI*.96);
  wing.push([[u+sweep,y+.53*t,z-half],[u-sweep,y-.31*t,z+half],
   [u-sweep,y-.31*t-taper,z+half],[u+sweep,y+.53*t-taper,z-half]]);
 }
 return wing;
}
export function createHelixLobbyCrown(T,parent,M,{low=false}={}){
 const group=new T.Group();group.name='M10 / ailes céramique de la Couronne';parent.add(group);
 const assembly=new Assembly();
 function sheet(mat,quads){
  const pos=[],uv=[];
  for(const q of quads)for(const i of [0,1,2,0,2,3]){
   const [x,y,z]=q[i];pos.push(x,y,z);uv.push((x+z)/3.2,y/2.1);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  assembly.add(geo,mat,undefined,false);geo.dispose();
 }
 let bays=0;
 for(const side of [-1,1]){
  const rows=helixLobbyWing(side,low?10:16),white=[],backs=[],clamps=[];
  const winding=a=>side<0?a:a.slice().reverse();
  for(let i=0;i<rows.length-1;i++){
   const [a,b,c,d]=rows[i],[A,B,C,D]=rows[i+1];
   // Upper ceramic, dark underside and actual return on both open edges.
   white.push(winding([a,b,B,A]));
   backs.push(winding([d,D,C,c]));
   white.push(winding([a,A,D,d]),winding([b,c,C,B]));
   if(i%3===0){
    // Recessed main bearing in dark anodized metal, spanning the roof.
    if(i>0&&i<rows.length-2){
     const x=(d[0]+c[0])/2,width=.25,y=15.59,z1=d[2]+.32,z2=c[2]-.32,high=Math.min(d[1],c[1])+.025;
     if(high>y+.16){
      clamps.push(winding([[x-width,y,z1],[x-width,high,z1],[x-width,high,z2],[x-width,y,z2]]));
      clamps.push(winding([[x+width,y,z2],[x+width,high,z2],[x+width,high,z1],[x+width,y,z1]]));
     }
    }
   }
   bays++;
  }
  white.push(winding(rows[0].slice().reverse()),winding(rows.at(-1)));
  sheet(M.white,white);sheet(M.dark,backs);sheet(M.metal,clamps);
 }
 assembly.build(group,{name:group.name});for(const item of assembly.items)item.geometry.dispose();assembly.items.length=0;
 return {root:group,bays,batches:group.children.length};
}
