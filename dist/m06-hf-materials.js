const slots=['map','normalMap','roughnessMap'];
export const FOUNDRY_HF_MAPS=Object.freeze({
ballast:['./assets/ligne9/hf/ballast_diff_256.jpg','./assets/ligne9/hf/ballast_nor_256.jpg','./assets/m06/hf/ballast_dry_rough_128.jpg'],
press:['./assets/m06/hf/press_diff_256.jpg','./assets/m06/hf/press_nor_256.jpg','./assets/m06/hf/press_rough_128.jpg']});
export function createFoundryHF(T,{loader=new T.TextureLoader(),low=false}={}){
 const owned=new Set(),pending=[];let disposed=false;
 const load=(url,idx)=>new Promise(resolve=>{let settled=false;const finish=v=>{if(settled)return;settled=true;clearTimeout(timer);resolve(v);};const timer=setTimeout(()=>finish(null),6000);loader.load(url,t=>{
  if(disposed||settled){t.dispose();finish(null);return;}
  t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=idx===0?T.SRGBColorSpace:T.NoColorSpace;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=low?2:4;t.needsUpdate=true;
  owned.add(t);finish(t);
 },undefined,()=>finish(null));});
 return {
  bind(role,entries){const maps=FOUNDRY_HF_MAPS[role];if(!maps)throw Error('Unknown foundry scan: '+role);
   const p=Promise.all(maps.map(load)).then(textures=>{
    if(!disposed)for(const {material:m,normal} of entries){
     for(let i=0;i<slots.length;i++)if(textures[i])m[slots[i]]=textures[i];
     if(textures[1])m.normalScale.set(normal,normal);m.needsUpdate=true;
    }return textures;});pending.push(p);return p;},
  get ready(){return Promise.all(pending);},
  dispose(){disposed=true;for(const t of owned)t.dispose();owned.clear();}
 };
}
