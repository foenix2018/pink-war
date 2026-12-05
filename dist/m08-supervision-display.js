import {DOTO_CANVAS} from './doto-canvas.js';

const TAU=Math.PI*2;
const PANELS=Object.freeze([
 {title:'INTERCONNEXION',sub:'RÉSEAU JANUS · NŒUDS',color:'#67b9d1'},
 {title:'SUPERVISION',sub:'JOURNAL DE STATION',color:'#92b6d5'},
 {title:'ARCHIVES HELIX',sub:'ACCÈS RESTREINT',color:'#c6a9c5'},
 {title:'RELAIS',sub:'SYNCHRONISATION',color:'#91cfb8'}
]);
export function m08SupervisionPaneways(layer){
 if(layer==='outer')return Array.from({length:32},(_,i)=>({i,angle:i*TAU/32,r:14.292,y:3.20,w:2.77,h:2.17,outward:false})).filter(p=>Math.sin(p.angle)<=.92);
 return Array.from({length:12},(_,i)=>({i,angle:i*TAU/12,r:4.261,y:1.66,w:1.028,h:.545,outward:true}));
}

export function paintM08SupervisionAtlas(c,size){
 const U=size/2;
 for(let i=0;i<4;i++){
  const p=PANELS[i],x=i%2*U,y=Math.floor(i/2)*U;c.save();c.translate(x,y);
  c.fillStyle='#061820';c.fillRect(0,0,U,U);
  c.strokeStyle='#2e5564';c.lineWidth=2;c.strokeRect(4,4,U-8,U-8);
  c.fillStyle='#102934';c.fillRect(10,12,U-20,U*.20);
  c.fillStyle=p.color;c.fillRect(15,18,3,U*.115);
  c.font='700 '+Math.round(U*.066)+'px '+DOTO_CANVAS;c.fillText(p.title,23,U*.126,U-38);
  c.fillStyle='#8cabb1';c.font='750 '+Math.round(U*.038)+'px '+DOTO_CANVAS;c.fillText(p.sub,15,U*.257,U-30);
  const a=U*.38,w=U*.53,h=U*.41;
  c.strokeStyle='#25414b';c.lineWidth=1;
  for(let k=0;k<=4;k++){
   c.beginPath();c.moveTo(16,a+k*h/4);c.lineTo(16+w,a+k*h/4);c.stroke();
   c.beginPath();c.moveTo(16+k*w/4,a);c.lineTo(16+k*w/4,a+h);c.stroke();
  }
  c.strokeStyle=p.color;c.lineWidth=2.2;c.beginPath();
  const values=[[.72,.46,.54,.32,.49,.27,.39,.18],[.5,.5,.5,.24,.24,.34,.34,.34],[.24,.33,.31,.51,.51,.72,.68,.46],[.82,.62,.56,.58,.48,.48,.22,.21]][i];
  values.forEach((v,j)=>{const xx=17+j*w/7,yy=a+h*v;j?c.lineTo(xx,yy):c.moveTo(xx,yy);});
  c.stroke();
  for(let row=0;row<5;row++){
   const yy=a+row*(h/4)-3;
   c.fillStyle=row===i?p.color:'#355462';c.fillRect(U*.67,yy,5,4);
   c.fillStyle='#7fa0a8';c.font='750 '+Math.round(U*.034)+'px '+DOTO_CANVAS;
   c.fillText(['R01','R04','HX2','N00','J9'][row],U*.72,yy+4);
   c.fillStyle='#294653';c.fillRect(U*.85,yy,U*.09,3);
  }
  c.fillStyle='#132e38';c.fillRect(14,U*.87,U-28,U*.068);
  c.fillStyle=p.color;c.fillRect(15,U*.88,U*(.32+.09*i),U*.030);
  c.restore();
 }
}

export function createM08SupervisionDisplays(T,group,center,material,layer){
 const positions=[],ids=[],uv=[];
 for(const p of m08SupervisionPaneways(layer)){
  const nx=Math.cos(p.angle),nz=Math.sin(p.angle),direction=p.outward?1:-1;
  const rx=nz*direction,rz=-nx*direction,tag=p.i%4;
  const u=(tag%2)*.5,v=(1-Math.floor(tag/2))*.5,edge=.006;
  const k=positions.length/3;
  for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
   const f=(x-.5)*p.w;
   positions.push(center.x+p.r*nx+f*rx,p.y+(y-.5)*p.h,center.z+p.r*nz+f*rz);
   uv.push(u+edge+x*(.5-2*edge),v+edge+y*(.5-2*edge));
  }
  ids.push(k,k+1,k+2,k,k+2,k+3);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ids);g.computeVertexNormals();g.computeBoundingSphere();
 const mesh=new T.Mesh(g,material);mesh.name=layer==='outer'?'JANUS / bandeau de supervision':'JANUS / écrans des pupitres';
 group.add(mesh);return mesh;
}
