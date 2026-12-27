import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {IDENTITY_READER} from './m08-pweis.js?v=1';
export async function createJanusIdentityVisual(T,scene){
 try{
 const {scene:model}=await new GLTFLoader().loadAsync(new URL('./assets/pweis/janus-identity.glb',import.meta.url).href);
 const token=model.getObjectByName('Identity'),reader=model.getObjectByName('Cradle');
 if(!token||!reader)throw Error('Jeton ou lecteur absent');
 scene.add(token,reader);token.visible=reader.visible=false;reader.rotation.x=Math.PI/2;
 reader.position.set(IDENTITY_READER.x,IDENTITY_READER.y,IDENTITY_READER.z);
 let state={enabled:false,state:'off'},last='off',insert=0;
 return {
  set(s){state=s;if(s.state==='inserted'&&last==='carried')insert=.8;last=s.state;},
  update(dt,player){
   const nearReader=Math.hypot(player.x-IDENTITY_READER.x,player.z-IDENTITY_READER.z)<28;
   reader.visible=!!state.enabled&&nearReader;
   token.visible=false;if(!state.enabled)return;
   if(state.state==='token'&&state.point){const p=state.point;if(Math.hypot(player.x-p.x,player.z-p.z)<25){token.visible=true;token.position.set(p.x,(p.y||0)+.07,p.z);token.rotation.set(0,0,0);}}
   if((state.state==='backup'||state.state==='inserted')&&nearReader){
    token.visible=true;token.rotation.set(Math.PI/2,0,0);
    insert=Math.max(0,insert-dt);const offset=state.state==='inserted'?insert*.23:.10;
    token.position.set(IDENTITY_READER.x,IDENTITY_READER.y,IDENTITY_READER.z+.06+offset);
   }
  },
  stats(){return {loaded:true,state:state.state,visible:token.visible,reader:reader.visible};},
  dispose(){for(const o of [token,reader]){scene.remove(o);o.traverse(m=>{m.geometry?.dispose();for(const mat of Array.isArray(m.material)?m.material:[m.material])mat?.dispose();});}}
 };
 }catch(e){console.warn('PWEIS identité JANUS : repli original',e);return null;}
}
