const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(process.argv[2]||'.');const base=path.resolve(process.argv[3]||'m15-surface-work');fs.mkdirSync(base+'/raw',{recursive:true});
const source=fs.readFileSync(path.join(root,'dist/m15-art.js'),'utf8');
const i=source.indexOf(' function surface(kind)'),j=source.indexOf(' const baked=',i)>=0?source.indexOf(' const baked=',i):source.indexOf(' const concrete=surface(',i);
if(i<0||j<0)throw Error('missing surface code');
const code=source.slice(i,j);

let manifest={sourceSHA:crypto.createHash('sha256').update(code).digest('hex'),profiles:{}};
for(const compact of [true,false]){
 const p=compact?'compact':'high';let count=0,current='',maps={};
 const start=performance.now();
 const document={createElement(type){if(type!=='canvas')throw Error('unexpected element');let c={width:0,height:0,getContext(){return {createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},putImageData(im){const name=current+'-'+['color','normal','rough'][count++%3];const f=base+'/raw/'+p+'-'+name+'.rgba';fs.writeFileSync(f,im.data);maps[name]={size:im.width,sha256:crypto.createHash('sha256').update(im.data).digest('hex')};}}}};return c;}};
 const T={CanvasTexture:class{},RepeatWrapping:1,SRGBColorSpace:'srgb'};
 const fn=new Function('document','T','compact','setKind','source',`let seed=213;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const surfaceSets={},textures=[]; ${code}
 for(const kind of ['concrete','steel','road','rock','grate']){setKind(kind);surface(kind)}return seed;`);
 let finalSeed=fn(document,T,compact,k=>current=k,code);
 manifest.profiles[p]={finalSeed,maps,elapsedms:Math.round(performance.now()-start)};
 console.log(p,manifest.profiles[p].elapsedms,finalSeed);
}
fs.writeFileSync(base+'/source.json',JSON.stringify(manifest,null,2))
