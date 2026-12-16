import {Vector3,Float32BufferAttribute} from './vendor/three.module.min.js';

export const portalSideProps=Object.freeze([
 {kind:'Portail · coffret ouest',x:-15.53,z:-223.60,hx:.350,hz:.367,y:0,height:1.64},
 {kind:'Portail · coffret est',x:8.88,z:-224.48,hx:.350,hz:.367,y:0,height:1.64},
 {kind:'Portail · casiers d’outillage est',x:9.33,z:-220.84,hx:.329,hz:.704,y:0,height:.60},
]);
export const portalGalleryLights=Object.freeze([
 {id:'Portail / galerie ouest',position:[-14.51,3.72,-227.26],aim:[-11.52,.40,-228.6],watts:240,color:[.72,.84,1],circuit:null},
 {id:'Portail / galerie est',position:[7.77,3.72,-228.70],aim:[5.84,.40,-230.3],watts:260,color:[.76,.86,1],circuit:null},
 {id:'Portail / milieu ouest',position:[-14.49,3.72,-235.42],aim:[-10.83,.41,-236.3],watts:220,color:[.78,.86,1],circuit:null},
 {id:'Portail / milieu est',position:[7.79,3.72,-238.03],aim:[4.11,.42,-239.1],watts:220,color:[.78,.86,1],circuit:null},
]);

export function finishM03NorthPortal(root,{wall,metal,pad},radiance){
 if(!root)return;
 const v=new Vector3(),adjusted=new WeakMap();
 root.updateMatrixWorld(true);
 const tags=(o)=>{for(let p=o;p&&p!==root;p=p.parent)if((p.userData.name||p.name).includes('Nord'))return true;return false;};
 root.traverse(o=>{
  if(!o.isMesh||!tags(o))return;
  const update=(m)=>{
   if(!m)return m;
   if(m.name==='Portail / dalle de service grise'&&pad){
    const g=o.geometry,ps=g.getAttribute('position'),uv=new Float32Array(ps.count*2);
    for(let i=0;i<ps.count;i++){
     v.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld);
     uv[i*2]=(v.x<0?.19:.68)+(v.x-(v.x<0?-14.12:7.20))/13.93;

     uv[i*2+1]=(v.z+237.80)/19.87;
    }
    g.setAttribute('uv1',new Float32BufferAttribute(uv,2));
    m.map=pad;m.color.setRGB(.86,.91,.95);m.needsUpdate=true;
    return m;
   }
   if(!((m.name==='Périmètre · béton et pierre'&&wall)||(m.name==='Périmètre · acier et zinc'&&metal)))return m;
   if(adjusted.has(m))return adjusted.get(m);
   const finish=m.clone();
   if(m.name==='Périmètre · béton et pierre'){
    finish.map=wall;finish.color.setScalar(1.48);finish.roughness=.85;
   }else{
    finish.map=metal;finish.color.setScalar(1.64);finish.envMap=radiance;finish.envMapIntensity=.49;
   }
   finish.needsUpdate=true;adjusted.set(m,finish);return finish;
  };
  if(Array.isArray(o.material))o.material=o.material.map(update);
  else o.material=update(o.material);
 });
}
