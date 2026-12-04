// Archives greenhouse basin: one common plan for masonry, water and its tap.
import {Assembly, limb, matrix} from './geo.js';

function outline(hx,hz,cut){
  return [[-hx+cut,-hz],[hx-cut,-hz],[hx,-hz+cut],[hx,hz-cut],
    [hx-cut,hz],[-hx+cut,hz],[-hx,hz-cut],[-hx,-hz+cut]];
}
export function greenhouseBasinProfile(o){
  const {hx,hz,height:h}=o, tileY=.153, waterY=.28, innerY=h-.073;
  const wall=outline(hx-.017,hz-.017,.113), lip=outline(hx,hz,.138);
  const inner=outline(hx-.236,hz-.236,.113), bed=outline(hx-.415,hz-.415,.107);
  const f=(waterY-tileY)/(innerY-tileY);
  const water=inner.map(([x,z],i)=>[bed[i][0]+f*(x-bed[i][0])-Math.sign(x)*.002,bed[i][1]+f*(z-bed[i][1])-Math.sign(z)*.002]);
  return {sill:outline(hx-.035,hz-.035,.106),wall,lip,inner,bed,innerY,tileY,waterY,water,
    tapX:o.x-hx+.118,tapZ:o.z,nozzleX:o.x-hx+.572,nozzleY:h+.209};
}

export function basinPlane(T,points,y){
  const shape=new T.Shape();
  points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
  shape.closePath();
  const g=new T.ShapeGeometry(shape);
  g.rotateX(-Math.PI/2);
  g.translate(0,y,0);
  return g;
}

// Ring profile rises from the plinth, crosses the coping and descends into
// the sloped liner. Point order and UVs are shared across adjacent facets.
export function profileStrips(T,rings,tile){
  const positions=[],uv=[],indices=[];
  for(let k=1;k<rings.length;k++){
    const [ya,ra]=rings[k-1], [yb,rb]=rings[k];
    let u=0;
    for(let i=0;i<ra.length;i++){
      const n=(i+1)%ra.length, len=Math.hypot(ra[n][0]-ra[i][0],ra[n][1]-ra[i][1]);
      const base=positions.length/3, a=ra[i], b=ra[n], c=rb[i], d=rb[n];
      for(const [p,y] of [[a,ya],[c,yb],[b,ya],[d,yb]])positions.push(p[0],y,p[1]);
      const rise=Math.hypot(yb-ya,c[0]-a[0],c[1]-a[1]);
      uv.push(u/tile,0,u/tile,rise/tile,(u+len)/tile,0,(u+len)/tile,rise/tile);
      indices.push(base,base+1,base+2,base+2,base+1,base+3);
      u+=len;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

export function buildGreenhouseBasin(T,root,o,{M,low=false}){
  const p=greenhouseBasinProfile(o),h=o.height, a=new Assembly(),at=matrix([o.x,0,o.z]);
  const put=(g,m,transform=at)=>{a.add(g,m,transform,!low);g.dispose();};
  put(profileStrips(T,[[.012,p.sill],[.116,p.sill],[.153,p.wall],[h-.092,p.wall]],1.35),M.stone);
  put(profileStrips(T,[[h-.092,p.wall],[h-.063,p.lip],[h-.018,p.lip],[h,p.lip],[h,p.inner],[p.innerY,p.inner]],1.60),M.stone);
  put(profileStrips(T,[[p.innerY,p.inner],[p.tileY,p.bed]],.70),M.dirtyTile);
  put(basinPlane(T,p.bed,p.tileY),M.dirtyTile);

  const metal=M.steel,trim=M.rust, c=(r1,r2,length,pos,rot=[0,0,0])=>
    put(new T.CylinderGeometry(r2,r1,length,low?10:16),metal,matrix(pos,rot));
  const arm=new T.CatmullRomCurve3([
    [p.tapX,h+.032,p.tapZ],[p.tapX,h+.214,p.tapZ],[p.tapX+.091,h+.290,p.tapZ],
    [p.nozzleX-.062,h+.290,p.tapZ],[p.nozzleX,h+.243,p.tapZ],[p.nozzleX,p.nozzleY,p.tapZ]
  ].map(v=>new T.Vector3(...v)));
  put(new T.TubeGeometry(arm,low?12:18,.028,low?6:9,false),trim,null);
  c(.073,.073,.028,[p.tapX,h+.014,p.tapZ]);
  c(.046,.044,.047,[p.tapX,h+.069,p.tapZ]);
  c(.036,.030,.024,[p.nozzleX,p.nozzleY+.006,p.tapZ]);
  c(.026,.026,.057,[p.tapX,h+.145,p.tapZ+.040],[Math.PI/2,0,0]);
  const hubZ=p.tapZ+.067, wheelY=h+.145;
  put(new T.TorusGeometry(.065,.009,5,low?14:20),M.red,matrix([p.tapX,wheelY,hubZ]));
  for(let i=0;i<3;i++){
    const theta=i*Math.PI*2/3;
    put(limb([p.tapX,wheelY,hubZ],[p.tapX+Math.cos(theta)*.062,wheelY+Math.sin(theta)*.062,hubZ],.008,.007,6),M.red,null);
  }

  c(.155,.155,.018,[o.x,p.tileY+.012,o.z]);
  for(let i=-3;i<=3;i++)
    put(new T.BoxGeometry(.012,.006,.19),M.black,matrix([o.x+i*.034,p.tileY+.023,o.z]));
  const meshes=a.build(root,{name:'M01 / Bassin des Archives : pierre, cuivre et évacuation'});
  for(const item of a.items)item.geometry.dispose();
  a.items.length=0;
  return meshes;
}
