// Interlude III : le jour tombe pendant l'assaut. Une seule valeur, k : 0 au couchant de la première vague, 1 dans la nuit claire de la fin.
// La teinte se fait dans la courbe d'exposition commune à toutes les matières : aucune passe d'image en plus, rien à recompiler en cours de partie.
import {ShaderChunk} from './vendor/three.module.min.js';
export const JOUR=1.08,NUIT=.56,ETAPES=Object.freeze([0,.34,.66,.90,1]);
/** À appeler avant la première compilation. Ce qui éclaire (feux, lampes, fenêtres) garde sa couleur ; le reste perd la sienne et bleuit. */
export function preparerNuit(){
 const c=ShaderChunk.tonemapping_pars_fragment,ligne='color *= toneMappingExposure / 0.6;';
 if(c.includes('pwNuit'))return true;const i=c.indexOf('vec3 ACESFilmicToneMapping'),j=c.indexOf(ligne,i);if(i<0||j<0)return false;
 ShaderChunk.tonemapping_pars_fragment=c.slice(0,j)+`float pwNuit=clamp((${JOUR.toFixed(3)}-toneMappingExposure)/${(JOUR-NUIT).toFixed(3)},0.0,1.0),pwL=dot(color,vec3(.2126,.7152,.0722)),pwVif=smoothstep(.75,1.9,max(color.r,max(color.g,color.b)));
 color=mix(color,mix(mix(vec3(pwL),color,.58)*vec3(.66,.86,1.30),color,pwVif),pwNuit);color*=mix(toneMappingExposure,${JOUR.toFixed(3)},pwVif*pwNuit)/0.6;`+c.slice(j+ligne.length);return true;
}
const mel=(a,b,k)=>a+(b-a)*k;
export function creerLumiere(T,{renderer,scene,lampe,voute,montagne,reste}){
 const dome=montagne.groupe.getObjectByName('Ciel / sky'),teinte={value:new T.Color(1,1,1)},brume=montagne.brume,origine=Uint8Array.from(brume.image.data),fog0=scene.fog.color.clone(),nuitFog=new T.Color(0x141a2b),reste0=reste.clone(),env0=scene.environmentIntensity;
 if(dome){const m=dome.material;m.uniforms.uTeinte=teinte;m.fragmentShader=m.fragmentShader.replace('void main(){','uniform vec3 uTeinte;void main(){').replace('#include <colorspace_fragment>','gl_FragColor.rgb*=mix(uTeinte,vec3(1.0),.25*smoothstep(.55,1.0,gl_FragColor.r)*step(d.y,.10));\n#include <colorspace_fragment>');m.needsUpdate=true;}
 let k=0,but=0,pose=-1,eclat=0,eclatPose=0,prochaine=4;
 // Nuit : le feu de camp et le projecteur du poste éclairent le pied de la falaise ; ils sont là dès le départ, à puissance nulle le jour.
 const camp=new T.PointLight(0xff8a3c,0,13,1.7),porte=new T.PointLight(0xffd2a0,0,19,1.6);camp.position.set(-6.2,1.15,1.3);porte.position.set(2.6,4.3,-3.4);scene.add(camp,porte);
 // Fusées éclairantes : elles montent de la vallée et redescendent sous leur parachute ; la lumière et les ombres tournent avec elles.
 const point=(()=>{const N=64,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),d=g.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);d.addColorStop(0,'#fff');d.addColorStop(.12,'rgba(255,246,226,.95)');d.addColorStop(.35,'rgba(255,214,170,.28)');d.addColorStop(1,'rgba(255,200,150,0)');g.fillStyle=d;g.fillRect(0,0,N,N);return new T.CanvasTexture(c);})();
 const fusee=new T.Sprite(new T.SpriteMaterial({map:point,color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));fusee.name='Fusée éclairante';fusee.visible=false;scene.add(fusee);const F={vie:0,x:0,y:0,z:0,t:0};
 function poser(){
  if(Math.abs(k-pose)<.004&&Math.abs(eclat-eclatPose)<.01)return;const brumeAussi=Math.abs(k-pose)>=.004;pose=k;eclatPose=eclat;renderer.toneMappingExposure=mel(JOUR,NUIT,k)*(1+eclat*.55*k);
  lampe.intensity=mel(2.1,.55,k)+eclat*1.9*k;lampe.color.setRGB(mel(1,mel(.62,1,eclat),k),mel(.46,mel(.74,.90,eclat),k),mel(.26,mel(1,.74,eclat),k));voute.intensity=mel(.55,.75,k);
  teinte.value.setRGB(mel(1,.17,k),mel(1,.21,k),mel(1,.40,k));scene.fog.color.copy(fog0).lerp(nuitFog,k);
  if(brumeAussi){const d=brume.image.data;for(let i=0;i<d.length;i+=4){d[i]=origine[i]*mel(1,.30,k);d[i+1]=origine[i+1]*mel(1,.38,k);d[i+2]=origine[i+2]*mel(1,.58,k);}brume.needsUpdate=true;}
  reste.setRGB(mel(reste0.r,.62,k),mel(reste0.g,.66,k),mel(reste0.b,.76,k));montagne.ombre.setRGB(mel(.40,.66,k),mel(.43,.70,k),mel(.50,.80,k));scene.environmentIntensity=env0*mel(1,.85,k);
 }
 const direction=new T.Vector3();
 return {get k(){return k;},get eclat(){return eclat;},
  /** D'où vient la lumière portée : le soleil bas, puis la fusée tant qu'elle brûle. */
  vise(soleil,cible){if(eclat<.02||k<.3)return soleil;direction.set(F.x-cible.x,F.y-cible.y,F.z-cible.z).normalize();return direction.lerp(soleil,1-Math.min(1,eclat*1.4)).normalize();},
  vers(v,net=false){but=v;if(net){k=v;eclat=0;F.vie=0;fusee.visible=false;prochaine=3;poser();}},
  avancer(dt,temps=0,combat=false,fx=null){
   if(k!==but)k+=Math.max(-dt/26,Math.min(dt/26,but-k));
   if(combat&&k>.42&&F.vie<=0&&(prochaine-=dt)<=0)Object.assign(F,{vie:21,t:0,x:-6+Math.random()*34,y:62,z:62+Math.random()*46});
   if(F.vie>0){F.vie-=dt;F.t+=dt;F.x+=dt*.9;F.y-=dt*1.35;const v=.90+.07*Math.sin(temps*23)+.05*Math.sin(temps*61);eclat=Math.min(1,F.t/.9)*Math.min(1,Math.max(0,F.vie)/3.5)*v;fusee.visible=true;fusee.position.set(F.x+Math.sin(F.t*.8)*1.4,F.y,F.z);fusee.scale.setScalar((9+5*eclat)*Math.max(.05,eclat));
    if(fx&&Math.random()<dt*5)fx.bouffee(fusee.position.x,F.y+1.4,F.z,{n:1,taille:2.2,couleur:0x8a8790,vy:.5,duree:4.5,etale:.4});if(F.vie<=0){fusee.visible=false;eclat=0;prochaine=4+Math.random()*5;}}
   const c=Math.max(0,(k-.2)/.8);camp.intensity=c*(17+3*Math.sin(temps*9.1)+2*Math.sin(temps*23.7));porte.intensity=c*26;poser();
  }};
}
