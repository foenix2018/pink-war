// Subtle grain of washed concrete. Large traces remain independent in the
// existing floor atlas; do not bake joint lines into the tile itself.
export function greenhouseSlabGrain(x,z,n=192){
 const wrap=i=>(i%n+n)%n,a=wrap(x),b=wrap(z),u=a/n*Math.PI*2,v=b/n*Math.PI*2;
 let h=Math.imul(a+923,1664525)^Math.imul(b+1093,1103515245);
 h=Math.imul(h^(h>>>16),73244475);
 const noise=((h^(h>>>13))>>>0)/4294967295-.50;
 const irregular=3.0*Math.sin(13*u+17*v+2*Math.cos(v*9))+2.6*Math.cos(21*v-5*u);
 return {shade:161+irregular+noise*14,rough:.85+irregular*.002+noise*.075,
  height:.50+noise*.095+irregular*.006};
}
function bindSlabs(T,building,low){
 const n=low?128:256,buf=[0,1,2].map(()=>new Uint8Array(n*n*4)),heights=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const p=greenhouseSlabGrain(x,y,n),j=y*n+x,i=4*j,C=p.shade,R=p.rough*255;
  heights[j]=p.height;buf[0].set([C,C+1,C+1,255],i);buf[2].set([R,R,R,255],i);
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const dx=(heights[y*n+(x+1)%n]-heights[y*n+(x+n-1)%n])*1.9;
  const dy=(heights[((y+1)%n)*n+x]-heights[((y+n-1)%n)*n+x])*1.9;
  const len=Math.hypot(dx,dy,1);
  buf[1].set([128-127*dx/len,128-127*dy/len,128+127/len,255],(y*n+x)*4);
 }
 const maps=buf.map((d,i)=>{
  const t=new T.DataTexture(d,n,n,T.RGBAFormat,T.UnsignedByteType);
  t.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.repeat.setScalar(1.7);t.anisotropy=low?2:4;t.needsUpdate=true;return t;
 });
 building.traverse(o=>{
  const m=o.material;if(!o.isMesh||!m?.name?.includes('béton gris lavé des dalles'))return;
  [m.map,m.normalMap,m.roughnessMap]=maps;m.color.setHex(0x8c8f90);m.normalScale.setScalar(.43);
  m.roughness=1;m.metalness=0;m.needsUpdate=true;
 });
}
// One floor atlas approximates the roof's stationary shadows and broken wet
// reflections. It does not duplicate the scene or run a shadow pass per frame.
export function finishGreenhouse(T,building,{low=false}={}){
 bindSlabs(T,building,low);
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
 // Narrow drained wheel marks, with water hugging the grate edges.
 for(const x of [117.14,119.60])for(let i=0;i<42;i++){
  const z=-40.61+(i+rnd()*.7)*.49;
  streak(x+(i%2?.28:-.24),z,.09+rnd()*.17,.25+rnd()*.42,'32,46,48',.13+rnd()*.15);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.80,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const atlas=new T.Mesh(new T.PlaneGeometry(w,d),mat);
 atlas.name='Ombres de verrière et traces humides';
 atlas.rotation.x=-Math.PI*.5;atlas.position.set(x0+w/2,.046,z0+d/2);
 building.add(atlas);
}
