// One floor atlas approximates the roof's stationary shadows and broken wet
// reflections. It does not duplicate the scene or run a shadow pass per frame.
export function finishGreenhouse(T,building,{low=false}={}){
 const x0=110.8,z0=-41.14,w=17.45,d=22.4;
 const c=document.createElement('canvas');c.width=low?256:512;c.height=512;
 const g=c.getContext('2d');const u=x=>(x-x0)/w*c.width,v=z=>(z-z0)/d*c.height;
 let seed=812;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function streak(x,z,rx,rz,rgb,a){
  g.save();g.translate(u(x),v(z));g.scale(rx/w*c.width,rz/d*c.height);
  const aoi=g.createRadialGradient(0,0,.03,0,0,1);
  aoi.addColorStop(0,`rgba(${rgb},${a})`);aoi.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=aoi;g.fillRect(-1,-1,2,2);g.restore();
 }
 for(const x of [113.28,124.71]){
  for(const z of [-38.1,-33.77,-29.44,-25.1]){
   for(let j=0;j<7;j++)streak(x-.21,z-1.42+j*.47,1.82,.65,'10,15,12',.35);
  }
 }
 for(let n=0;n<6;n++){
  const z=-40.13+n*4.33;
  g.beginPath();g.moveTo(u(111.2),v(z-1.8));g.quadraticCurveTo(u(118.2),v(z-.97),u(128),v(z+.43));
  g.lineWidth=7;g.strokeStyle='rgba(16,25,19,.25)';g.stroke();
  g.lineWidth=2;g.strokeStyle='rgba(24,30,24,.23)';g.stroke();
 }
 for(let j=0;j<216;j++){
  const x=115.04+rnd()*7.65,z=-40.63+rnd()*21.88;
  streak(x,z,.12+rnd()*.54,.043+rnd()*.135,j%3?'9,15,12':'176,195,181',.09+rnd()*.23);
 }
 for(const [x,z,rgb] of [[114.71,-19.35,'239,81,143'],[118.42,-19.4,'235,115,159'],[120.25,-28.3,'197,212,190']]){
  for(let j=0;j<65;j++)streak(x+(rnd()-.5)*.54,z-rnd()*1.90,.06+rnd()*.24,.021+rnd()*.13,rgb,.10+rnd()*.25);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.80,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const atlas=new T.Mesh(new T.PlaneGeometry(w,d),mat);
 atlas.name='Ombres de verrière et traces humides';
 atlas.rotation.x=-Math.PI*.5;atlas.position.set(x0+w/2,.046,z0+d/2);
 building.add(atlas);
}
