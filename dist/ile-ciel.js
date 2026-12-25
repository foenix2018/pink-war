// Nuages traversés pendant la chute et filets d'air autour du casque : instances et lignes, aucun calcul par image côté processeur.
export function creerAir(T,scene,{compact=false}={}){
 const N=compact?30:64,g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
 const A=new Float32Array(N*4),r=i=>k=>{const v=Math.sin((i+1)*k)*43758.5453;return v-Math.floor(v);};
 // Un tapis troué : quelques masses sur la trajectoire, les autres en couronne ; l'île reste visible entre elles.
 for(let i=0;i<N;i++){const f=r(i),pres=i%4===0,a=f(12.9898)*6.283,d=pres?14+f(78.233)*70:150+f(78.233)*620;A.set([10+Math.cos(a)*d,470+f(37.719)*130-(pres?0:60*f(9.1)),70+Math.sin(a)*d-(pres?0:120),pres?46+f(4.33)*40:110+f(4.33)*170],i*4);}
 g.setAttribute('nuage',new T.InstancedBufferAttribute(A,4));g.instanceCount=N;
 const nm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uV:{value:1}},
  vertexShader:`attribute vec4 nuage;varying vec2 vU;varying float vA;varying float vG;void main(){vU=uv*2.-1.;vG=nuage.w;vec4 p=viewMatrix*vec4(nuage.xyz,1.);float a=nuage.w*3.1;p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*nuage.w*vec2(1.5,1.);vA=smoothstep(4.,nuage.w*.7,-p.z);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform float uV;varying vec2 vU;varying float vA;varying float vG;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float d=length(vU);if(d>1.)discard;vec2 p=vU*2.2+vG;float b=n(p)*.55+n(p*2.3)*.29+n(p*5.1)*.16;float a=smoothstep(.30,.95,b*1.25*(1.-d*d)+.28*(1.-d));vec3 c=mix(vec3(.075,.06,.115),vec3(.36,.22,.31),smoothstep(-.5,.9,vU.y*.6+b));gl_FragColor=vec4(c,a*vA*.62*uV);}`});
 const nuages=new T.Mesh(g,nm);nuages.frustumCulled=false;nuages.renderOrder=5;nuages.name='Île / nuages';scene.add(nuages);
 const M=compact?46:100,l=new T.BufferGeometry(),P=new Float32Array(M*6),B=new Float32Array(M*2);for(let i=0;i<M;i++){const f=r(i+200),a=f(5.17)*6.283,d=1.7+f(8.31)*8;for(const k of [0,1]){P.set([Math.cos(a)*d,f(2.71)*40,Math.sin(a)*d],i*6+k*3);B[i*2+k]=k;}}
 l.setAttribute('position',new T.BufferAttribute(P,3));l.setAttribute('bout',new T.BufferAttribute(B,1));
 const u={uT:{value:0},uV:{value:0},uC:{value:new T.Vector3()}},fm=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'attribute float bout;uniform float uT,uV;uniform vec3 uC;varying float vA;void main(){float y=mod(position.y+uT*1.3,40.)-22.;vec3 p=uC+vec3(position.x,y+bout*(.4+uV*2.6),position.z);vA=(1.-bout)*uV*smoothstep(-22.,-8.,y)*smoothstep(18.,6.,y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:'varying float vA;void main(){gl_FragColor=vec4(vec3(.55,.5,.62)*vA*.34,1.);}'});
 const filets=new T.LineSegments(l,fm);filets.frustumCulled=false;filets.renderOrder=9;filets.name='Île / filets d’air';scene.add(filets);
 let chemin=0;
 return {suivre(dt,{camera,vitesse,altitude}){
   nuages.visible=altitude>40;nm.uniforms.uV.value=Math.min(1,(altitude-40)/160);
   chemin+=vitesse*dt;u.uT.value=chemin;u.uV.value=Math.max(0,Math.min(1,(vitesse-9)/40));u.uC.value.copy(camera.position);filets.visible=u.uV.value>.01;},
  liberer(){for(const o of [nuages,filets]){o.removeFromParent();o.geometry.dispose();o.material.dispose();}}};
}
