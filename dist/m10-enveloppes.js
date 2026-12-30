import {registerCampaignFixture} from './campaign-optics.js?v=1';
// Five actual Blender-authored closed links and their anchor buildings. No procedural geometry,
// no new lights/shadow pass. Original stairs, movement, doors, devices and floor meshes preserved.
export function mountN10Envelopes(T,root,{low=false,env}={}){
 const variant=low?'compact':'full';let disposed=false,model=null;const report={state:'loading',variant,links:0,zones:0,meshes:0,triangles:0,bytes:0,geometryBytes:0,textureCount:0,glassMeshes:0,lamps:0};
 const gs=new Set(),ms=new Set(),ts=new Set();
 function collect(o){o.traverse(m=>{if(!m.isMesh)return;gs.add(m.geometry);for(const mat of Array.isArray(m.material)?m.material:[m.material])if(mat){ms.add(mat);for(const t of Object.values(mat))if(t?.isTexture&&t!==env)ts.add(t);}});}
 function drop(s){s?.removeFromParent();for(const g of gs)g.dispose();for(const m of ms)m.dispose();for(const t of ts)t.dispose();gs.clear();ms.clear();ts.clear();}
 const ready=(async()=>{let parsed;
  try{
   const url=new URL('./assets/m10/enveloppes/enveloppes-'+variant+'.glb.gz',import.meta.url),[r,{GLTFLoader}]=await Promise.all([fetch(url),import('./vendor/s19-gltf-loader.js')]);if(!r.ok)throw Error('HTTP '+r.status);let bin=await r.arrayBuffer();report.bytes=bin.byteLength;
   if(new Uint8Array(bin,0,2)[0]===31){if(typeof DecompressionStream!=='undefined')bin=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();else{const{gunzipSync}=await import('./vendor/fflate.module.js');const u=gunzipSync(new Uint8Array(bin));bin=u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength);}}
   if(disposed)return false;parsed=(await new GLTFLoader().parseAsync(bin,url.href)).scene;collect(parsed);if(disposed){drop(parsed);return false;}
   const zones=new Set(),links=new Set(),glass=new Set(),buffers=new Set();
   parsed.traverse(o=>{if(!o.isMesh)return;const {N10_envelope_zone:zone,N10_envelope_role:role}=o.userData;
    if(!['ascension-ouest','ascension-est','liaison-aegis','sas-bastion','entree','batiments-acces','soubassements','laboratoires-archives','galerie-ouest'].includes(zone)||!role)throw Error('Lot enveloppes incomplet');
    zones.add(zone);if(['ascension-ouest','ascension-est','liaison-aegis','sas-bastion','entree'].includes(zone))links.add(zone);
    if(!o.geometry.attributes.normal?.normalized)throw Error('Normales Blender quantifiées absentes');
    o.geometry.computeBoundingSphere();o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;
    for(const a of [...Object.values(o.geometry.attributes),o.geometry.index]){const g=a?.isInterleavedBufferAttribute?a.data.array:a?.array;if(g)buffers.add(g.buffer);}
    if(role==='opal'){for(const l of JSON.parse(o.userData.N10_lamps||'[]'))if(registerCampaignFixture(o,{position:l.position,color:0xbce7ff,size:l.size,kind:'ceiling',power:.43}))report.lamps++;}if(role==='vitre'){glass.add(zone);report.glassMeshes++;o.material.transparent=true;o.material.depthWrite=false;o.material.forceSinglePass=true;o.material.side=T.DoubleSide;o.material.envMap=env??null;o.material.envMapIntensity=.79;}
    report.meshes++;report.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
   });
   if(zones.size!==9||links.size!==5||[...links].some(id=>!glass.has(id))||report.meshes!==47||report.lamps<30)throw Error('Architecture HELIX incomplète');report.zones=zones.size;report.links=links.size;report.textureCount=ts.size;report.geometryBytes=[...buffers].reduce((n,b)=>n+b.byteLength,0);
   // Excluded from the historical residual verifier: this is already authored Blender geometry.
   parsed.name='Blender HELIX / Enveloppes et transferts fermés';root.add(parsed);model=parsed;report.state='ready';return true;
  }catch(e){if(parsed)drop(parsed);model=null;if(!disposed){report.state='fallback';report.error=String(e?.message||e);console.warn('M10 / enveloppes : raccords historiques conservés',e);}return false;}
 })();return{ready,report,dispose(){if(disposed)return;disposed=true;drop(model);model=null;report.state='disposed';}};
}
