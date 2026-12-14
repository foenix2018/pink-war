import {RLH_RUNWAY_ALBEDO,configureRunwayTexture,applyRunwaySurface} from './m01-rlh-runway.js';
// The Blender UV atlas is in world metre units (one UV tile = 2.4 m).
const ligne9 = stem => ['diff','nor','rough'].map(channel => '../ligne9/l9-'+stem+'_'+channel+'_512.jpg');
const cc=stem=>[stem+'_diff_512.jpg',stem+'_normal_512.jpg',stem+'_rough_512.jpg'];
export const M01BIS_MATERIAL_PROFILES=Object.freeze({
  road:{maps:cc('asphalt_03'),tint:0x858890,repeat:1.04,rough:.78,relief:.42},
  polished:{maps:cc('concrete_floor'),tint:0x666a70,repeat:1,rough:.46,relief:.21},
  concrete:{maps:ligne9('concrete_wall_006'),tint:0xaaa9a1,repeat:1,rough:.93,relief:.38},
  ceiling:{maps:cc('concrete_floor'),tint:0x8e8a82,repeat:1.12,rough:1,relief:.18},
  brick:{maps:['m01-brick-diff_512.jpg','m01-brick-normal_512.jpg','m01-brick-orm_512.jpg'],tint:0xc9a18f,repeat:1.08,rough:.96,relief:.53},
  coated:{maps:cc('rusty_painted_metal'),tint:0x626e76,repeat:1.32,rough:.88,relief:.33},
  redSteel:{maps:['vesper-paint_diff_512.jpg','rusty_painted_metal_normal_512.jpg','rusty_painted_metal_rough_512.jpg'],tint:0xa64e56,repeat:1.61,rough:.86,relief:.28},
  brushed:{maps:['vesper-steel_diff_512.jpg','rusty_painted_metal_normal_512.jpg','rusty_painted_metal_rough_512.jpg'],tint:0x989d9a,repeat:1.49,rough:.72,relief:.14},
  clinicResin:{maps:cc('concrete_floor'),tint:0x71899a,repeat:.81,rough:.84,relief:.18},
  towerConcrete:{maps:cc('concrete_floor'),tint:0x85939d,repeat:.73,rough:.69,relief:.16},
  vaultConcrete:{maps:cc('concrete_floor'),tint:0x64757c,repeat:.92,rough:.81,relief:.17},
  tile:{maps:ligne9('worn_tile_floor'),tint:0xc5c7be,repeat:1,rough:.91,relief:.29},
  wood:{made:'wood',tint:0xd3b298,repeat:1.34,rough:.87,relief:.39},
  paper:{made:'paper',tint:0xf0d6aa,repeat:2.5,rough:.99,relief:.14},
});
export function m01bisSurfaceFamily(name){
  if(/^Asphalte/.test(name))return 'road';
  if(/^Béton atelier/.test(name))return 'polished';
  if(/^Béton gris|^Béton humide/.test(name))return 'concrete';
  if(/^Enduit plafond/.test(name))return 'ceiling';
  if(/^Brique/.test(name))return 'brick';
  if(/^Acier thermolaqué/.test(name))return 'coated';
  if(/^Jaune sécurité/.test(name))return 'brushed';
  if(/^Acier peint/.test(name))return 'redSteel';
  if(/^Acier brossé/.test(name))return 'brushed';
  if(/^Résine minérale · sol continu des Épars/.test(name))return 'clinicResin';
  if(name==='Carrelage technique · granit de la tour')return 'towerConcrete';
  if(name==='Carrelage technique · dalles de salle serveur')return 'vaultConcrete';
  if(/^Carrelage/.test(name))return 'tile';
  if(/^Bois/.test(name))return 'wood';
  if(/^Papier/.test(name))return 'paper';
  return null; // deliberately smooth glass, water, lenses and vegetation retain their authored response
}
function originalSurface(T,kind){
  const n=128, heights=new Float32Array(n*n);
  let seed=kind==='wood'?703:625;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const c=()=>{const v=document.createElement('canvas');v.width=v.height=n;return v;};
  const alb=c(),nor=c(),rough=c(),ga=alb.getContext('2d'),gn=nor.getContext('2d'),gr=rough.getContext('2d');
  if(!ga||!gn||!gr)return [];
  const ca=ga.createImageData(n,n),cn=gn.createImageData(n,n),cr=gr.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,u=x/n,v=y/n,r=rand()-.5;let h,t,roughness,rgb;
    if(kind==='wood'){
      const drift=Math.sin(u*Math.PI*4)*.26+Math.sin(u*Math.PI*8)*.07;
      h=.52+Math.sin((v*19+drift)*Math.PI*2)*.08+r*.07;
      t=.74+Math.sin((v*8+drift)*Math.PI*2)*.11+Math.cos((v*29+drift)*Math.PI*2)*.063+r*.08;
      roughness=.65+r*.11;rgb=[168,136,105];
    }else{
      h=.57+r*.09;
      t=.79+.08*Math.sin(u*Math.PI*6)*Math.sin(v*Math.PI*8)+r*.12;
      roughness=.92+r*.07;rgb=[231,222,193];
    }
    heights[i]=h;
    for(let k=0;k<3;k++){ca.data[i*4+k]=rgb[k]*t;cr.data[i*4+k]=roughness*255;}
    ca.data[i*4+3]=cn.data[i*4+3]=cr.data[i*4+3]=255;
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,dx=heights[y*n+(x+1)%n]-heights[y*n+(x+n-1)%n],dy=heights[((y+1)%n)*n+x]-heights[((y+n-1)%n)*n+x],length=Math.hypot(dx,dy,1);
    cn.data[i*4]=128-127*dx/length;cn.data[i*4+1]=128+127*dy/length;cn.data[i*4+2]=128+127/length;
  }
  ga.putImageData(ca,0,0);gn.putImageData(cn,0,0);gr.putImageData(cr,0,0);
  return [alb,nor,rough].map(canvas=>new T.CanvasTexture(canvas));
}
const loaderTextures = new WeakMap();
export function attachM01bisMaterials(T,root,{loader=new T.TextureLoader(),low=false,allowApply=()=>true}={}){
  if(!loaderTextures.has(loader))loaderTextures.set(loader,new Map());
  const cache=loaderTextures.get(loader),assignments=new Map(),assigned=new Set();
  const texture=(file,repeat)=>{
    const key=file+'/'+repeat+'/'+low;
    if(!cache.has(key))cache.set(key,loader.loadAsync(new URL('./assets/cc0/'+file,import.meta.url).href)
      .then(t=>configure(t,repeat,/[-_]diff_/i.test(file))).catch(()=>null));
    return cache.get(key);
  };
  function configure(t,repeat,albedo){
    t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=low?4:8;
    t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
    t.colorSpace=albedo?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;
  }
  root.traverse(o=>{
    if(!o.isMesh)return;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(!m||assigned.has(m))continue;assigned.add(m);
      const id=m01bisSurfaceFamily(m.name);if(!id)continue;
      if(!assignments.has(id))assignments.set(id,[]);assignments.get(id).push(m);
    }
  });
  const result={families:[...assignments.keys()],bound:0};
  const ready=Promise.all([...assignments].map(async([id,materials])=>{
    const spec=M01BIS_MATERIAL_PROFILES[id];
    if(id==='road'){
      const key='rlh-runway/'+low;
      if(!cache.has(key))cache.set(key,loader.loadAsync(new URL('./assets/'+RLH_RUNWAY_ALBEDO,import.meta.url).href)
        .then(t=>configureRunwayTexture(T,t,2.4,{flipY:false,low})).catch(()=>null));
      const texture=await cache.get(key);
      if(!allowApply()||!texture)return;
      for(const m of materials)applyRunwaySurface(m,texture);
      result.bound++;return;
    }
    let maps;
    if(spec.made){
      const key=spec.made+'/'+low;
      if(!cache.has(key))cache.set(key,typeof document==='undefined'?[]:originalSurface(T,spec.made).map((t,i)=>configure(t,spec.repeat,i===0)));
      maps=cache.get(key);
    }
    else maps=await Promise.all(spec.maps.map(file=>texture(file,spec.repeat)));
    const [diff,normal,rough]=maps;
    if(!allowApply()||!(diff||normal||rough))return;
    result.bound++;
    for(const m of materials){
      if(diff){
        m.map=diff;
        const tint=m.name.startsWith('Brique sombre · gris charbon')?0x878a93:
          m.name.startsWith('Brique sombre · quartier anthracite')?0x7d8590:
          m.name.startsWith('Béton gris · quartier érodé')?0x8e979b:
          m.name.startsWith('Brique sombre · ancienne messagerie')?0xb47d65:
          m.name.startsWith('Brique sombre · atelier sombre')?0x777d85:
          m.name.startsWith('Béton gris · immeuble sur le carrefour')?0xbab1a1:
          m.name.startsWith('Béton gris · revêtement de la conciergerie')?0x81979c:
          m.name.startsWith('Jaune sécurité · marquage')?0xa78b49:
          m.name.startsWith('Jaune sécurité')?0xf5c54d:
          m.name.startsWith('Acier thermolaqué · tôle charbon')?0x525a63:spec.tint;
        m.color.setHex(tint);
      }
      if(normal){m.normalMap=normal;m.normalScale.set(spec.relief,spec.relief);}
      if(rough){m.roughnessMap=rough;m.roughness=spec.rough;}
      m.needsUpdate=true;
    }
  }));
  return {ready,stats:()=>({...result})};
}
