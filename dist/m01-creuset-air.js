// L'air du Creuset : faisceaux des lampes dans la poussière, braises au-dessus du métal, étincelles de soudure.
// Tout est calculé par la carte graphique, un appel de dessin par salle et par effet.
import {CREUSET_LAMPES,CREUSET_MOBILES} from './m01-creuset-solides.js';
const R=(()=>{let g=7;return()=>{g=(g*16807)%2147483647;return g/2147483647;};});
// Zones d'envol des braises : [x0, x1, z0, z1, sol, hauteur, nombre, source]
const FOYERS=Object.freeze({
 descente:[[-15,-7,22,34,-6,15,70,'']],assemblage:[[-.6,.6,97,145,-.8,2.6,46,'rigole']],
 fonderie:[[-15,14,175.9,178.1,-.2,5,80,'fonderie'],[-15.5,-11,178,204,-.2,7,80,'fonderie'],[5.6,8.4,178,201,-.2,5,50,'fonderie'],[-25,-20,187.5,192.5,-.1,5,40,'fonderie']],
 passerelles:[[-31,31,221,245,-19,24,210,'']],arene:[[-45,45,261,351,-1.2,11,230,'douve']],
});
export function createCreusetAir(T,root,{compact=false}={}){
 const temps={value:0},salles=new Map(),echelle={value:compact?.72:1};
 const salle=id=>{if(!salles.has(id)){const g=new T.Group();g.name='Creuset / air '+id;root.add(g);salles.set(id,{g,forces:[]});}return salles.get(id);};
 // Faisceaux : cônes ouverts, additifs, plus denses près de la lampe et de profil.
 for(const [id,liste] of Object.entries(CREUSET_LAMPES)){
  if(!liste.length)continue;
  const pos=[],nor=[],cou=[],d=[],idx=[],n=compact?14:22,axe=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),teinte=new T.Color();
  for(const [x,y,z,dx,dy,dz,portee,angle,hex,w] of liste){
   axe.set(dx,dy,dz);u.set(Math.abs(dy)>.9?1:0,Math.abs(dy)>.9?0:1,0).cross(axe).normalize();v.crossVectors(axe,u);teinte.set('#'+hex);
   const l=Math.min(portee*.92,9),r0=.10,r1=Math.min(l*Math.tan(Math.min(angle,36)*Math.PI/180),3.4),force=Math.min(1,.22+Math.sqrt(w)/40),base=pos.length/3;
   for(let i=0;i<=n;i++)for(const [s,r] of [[0,r0],[1,r1]]){const a=i/n*Math.PI*2,c=Math.cos(a),q=Math.sin(a);
    pos.push(x+dx*l*s+(u.x*c+v.x*q)*r,y+dy*l*s+(u.y*c+v.y*q)*r,z+dz*l*s+(u.z*c+v.z*q)*r);nor.push(u.x*c+v.x*q,u.y*c+v.y*q,u.z*c+v.z*q);cou.push(teinte.r*force,teinte.g*force,teinte.b*force);d.push(s);}
   for(let i=0;i<n;i++){const k=base+i*2;idx.push(k,k+1,k+3,k,k+3,k+2);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(cou,3));g.setAttribute('part',new T.Float32BufferAttribute(d,1));g.setIndex(idx);
  const m=new T.ShaderMaterial({uniforms:{temps},vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:'attribute float part;varying float vPart;varying float vBord;varying vec3 vCol;varying vec3 vPos;void main(){vec4 p=modelMatrix*vec4(position,1.);vPos=p.xyz;vPart=part;vCol=color;vec3 n=normalize(mat3(modelMatrix)*normal);vBord=abs(dot(n,normalize(cameraPosition-p.xyz)));gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:'uniform float temps;varying float vPart;varying float vBord;varying vec3 vCol;varying vec3 vPos;float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float b(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float f=b(vPos*.9+vec3(temps*.05,-temps*.04,temps*.03))*.6+b(vPos*2.3-vec3(0.,temps*.07,0.))*.4;float a=pow(1.-vPart,1.7)*smoothstep(0.,.55,vBord)*(.35+.9*f)*smoothstep(.6,2.2,distance(vPos,cameraPosition));gl_FragColor=vec4(vCol*a*.17,1.);}'});
  const mesh=new T.Mesh(g,m);mesh.name='Faisceaux / '+id;mesh.renderOrder=6;mesh.frustumCulled=false;mesh.userData={noProjectileContact:true,noWorldShadow:true,noCeilingCollision:true};salle(id).g.add(mesh);
 }
 // Braises : points montants, tourbillonnants, éteints en haut de course.
 for(const [id,foyers] of Object.entries(FOYERS)){
  const rnd=R(),p=[],q=[],s=[];let n=0;const source={value:1};
  for(const [x0,x1,z0,z1,y,h,nb] of foyers)for(let i=0;i<Math.round(nb*(compact?.5:1));i++){
   let x=x0+(x1-x0)*rnd(),z=z0+(z1-z0)*rnd();
   if(id==='arene'){const a=rnd()*Math.PI*2,r=42.2+rnd()*3.4;x=Math.sin(a)*r;z=306+Math.cos(a)*r;}
   p.push(x,y,z);q.push(rnd(),h*(.55+.45*rnd()),.35+rnd()*.75,rnd()*6.283);s.push(.6+rnd()*1.1);n++;
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('vol',new T.Float32BufferAttribute(q,4));g.setAttribute('taille',new T.Float32BufferAttribute(s,1));
  const m=new T.ShaderMaterial({uniforms:{temps,force:source,echelle},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'attribute vec4 vol;attribute float taille;uniform float temps;uniform float echelle;varying float vA;void main(){float t=fract(vol.x+temps*vol.z*.11);vec3 p=position;p.y+=t*vol.y;p.x+=sin(temps*.9+vol.w+t*7.)*(.12+t*.7);p.z+=cos(temps*.7+vol.w*1.7+t*5.)*(.12+t*.6);vA=smoothstep(0.,.08,t)*pow(1.-t,1.4)*(.65+.35*sin(temps*9.+vol.w*5.));vec4 v=viewMatrix*modelMatrix*vec4(p,1.);gl_PointSize=clamp(taille*echelle*46./max(.6,-v.z),1.4,13.);gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform float force;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*vA*force;gl_FragColor=vec4(vec3(1.,.42,.11)*a*1.5+vec3(1.,.8,.5)*pow(a,3.),1.);}'});
  const pts=new T.Points(g,m);pts.name='Braises / '+id;pts.frustumCulled=false;pts.renderOrder=7;pts.userData={noProjectileContact:true,noWorldShadow:true,noCeilingCollision:true};salle(id).g.add(pts);salle(id).forces.push({source,nom:foyers[0][7]});
 }
 // Soudure : deux bras de la chaîne jettent des étincelles par rafales ; la lueur éclaire vraiment les tôles.
 const arcs=(CREUSET_MOBILES.assemblage||[]).filter(b=>/^bras[03]$/.test(b.n)).map((b,i)=>({x:b.x+(b.x<0?2.6:-2.6),y:1.25,z:b.z,i})),etincelles=[];
 const eclair=new T.PointLight(0xa8d4ff,0,15,1.7);eclair.name='Lueur de soudure';root.add(eclair);
 if(arcs.length){
  const rnd=R(),n=compact?26:44,p=[],q=[];for(const a of arcs)for(let i=0;i<n;i++){p.push(a.x,a.y,a.z);const t=rnd()*6.283,v=.7+rnd()*2.1;q.push(Math.cos(t)*v,1.1+rnd()*2.4,Math.sin(t)*v,rnd()+a.i*10);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('vol',new T.Float32BufferAttribute(q,4));
  const force={value:[0,0]},m=new T.ShaderMaterial({uniforms:{temps,force,echelle},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'attribute vec4 vol;uniform float temps;uniform float echelle;uniform float force[2];varying float vA;void main(){float c=floor(vol.w/10.);float t=fract(fract(vol.w)+temps*1.7);vec3 p=position+vol.xyz*t*.62;p.y-=4.4*t*t*.62;p.y=max(p.y,.03);vA=(1.-t)*(c<.5?force[0]:force[1]);vec4 v=viewMatrix*modelMatrix*vec4(p,1.);gl_PointSize=clamp(echelle*26./max(.6,-v.z),1.2,7.);gl_Position=projectionMatrix*v;}',
   fragmentShader:'varying float vA;void main(){float a=smoothstep(1.,.2,length(gl_PointCoord-.5)*2.)*vA;gl_FragColor=vec4(vec3(1.,.78,.46)*a*1.7,1.);}'});
  const pts=new T.Points(g,m);pts.name='Étincelles de soudure';pts.frustumCulled=false;pts.userData={noProjectileContact:true,noWorldShadow:true,noCeilingCollision:true};salle('assemblage').g.add(pts);etincelles.push(force);
 }
 let vues=new Set();
 return {
  montrer(ids){vues=ids;for(const [id,s] of salles)s.g.visible=ids.has(id);},
  update(time,dt,{fonderie=1,rigole=1,reacteur=0,soudure=1}={}){
   temps.value=time;for(const s of salles.values())for(const f of s.forces)f.source.value=f.nom==='fonderie'?fonderie:f.nom==='rigole'?rigole:f.nom==='douve'?.55+.45*reacteur:1;
   // Rafales de soudure : un bras à la fois, et rien quand la chaîne est arrêtée.
   const k=time*.31,i=Math.floor(k)%2,rafale=(k%1)<.42?soudure:0;for(const f of etincelles){f.value[0]=i===0?rafale:0;f.value[1]=i===1?rafale:0;}
   if(arcs.length&&vues.has('assemblage')&&rafale>.02){const a=arcs[i];eclair.position.set(a.x,a.y+.1,a.z);eclair.intensity=rafale*(7+9*Math.abs(Math.sin(time*47)*Math.sin(time*31)));}else eclair.intensity=0;
  },
  dispose(){for(const s of salles.values()){s.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});s.g.removeFromParent();}eclair.removeFromParent();}
 };
}
