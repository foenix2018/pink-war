"""Pack the actual game GLB into an offline 3D proof sheet. No game runtime overhead."""
import base64, json, html
from pathlib import Path
root=Path(__file__).resolve().parents[2]
dist=root/'dist'
vendor=dist/'vendor'
assets=dist/'assets/aegis-blender'
out=root/'docs/pink-wars/revue-refuge-objets'
out.mkdir(parents=True,exist_ok=True)
data={p.name:base64.b64encode(p.read_bytes()).decode() for p in [
 vendor/'three.core.min.js',vendor/'three.webgpu.min.js',vendor/'s19-gltf-loader.js',
 assets/'vie.glb.gz',assets/'vie.webp',assets/'vie-rm.webp']}
page="""<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AEGIS · Mobilier du refuge</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#f8eedf;background:radial-gradient(ellipse at 45% 45%,#344053,#11141d 72%);font:16px system-ui}
main{width:min(100%,1080px);margin:auto;height:100dvh;display:grid;grid-template-rows:auto 1fr auto;padding:clamp(12px,3vw,34px);gap:10px}
header,footer,nav{display:flex;align-items:center;gap:12px;flex-wrap:wrap}header,footer{justify-content:space-between}
b{color:#ff78ac;letter-spacing:3px;font-size:13px}small,output{color:#c0ccda}section{min-height:180px;position:relative}
canvas{display:block;width:100%;height:100%;position:absolute;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}
select,button{background:#242d3d;color:inherit;border:1px solid #576175;border-radius:8px;font:inherit;padding:9px;min-height:42px}
button{min-width:42px;cursor:pointer}button:hover{border-color:#ff78ac}h1{font-size:clamp(22px,3vw,34px);margin:7px 0}
dialog{background:#191f2c;color:white;width:min(90%,660px);border:1px solid #767d94;border-radius:10px}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}#status{font:13px monospace}#source{font-size:12px}
</style><main><header><div><b>PINK WARS　 /　 AEGIS</b><h1>Mobilier du refuge</h1><small>Vue studio · Modèles du jeu, éclairage de présentation</small></div>
<nav><button id="prev" aria-label="Précédent">‹</button><select id="models" aria-label="Modèle"></select><button id="next" aria-label="Suivant">›</button></nav></header>
<section><canvas></canvas></section>
<footer><div><output id="status">Ouverture de la collection…</output><br><small>Glisser pour tourner · Molette pour zoomer</small></div>
<nav><button id="reset">Recentrer</button><button id="source">Crédits</button></nav></footer></main>
<dialog><form method="dialog"><button>Fermer</button></form><pre>CREDITS_TEXT</pre></dialog>
<script type="module">
const data=DATA_JSON;
const names={'patere':'Porte-manteau et badges','sac-rose':'Sac de GHJU','sac-bleu':'Sac de LYLU','sac-kaki':'Sac de terrain','vestes':'Vestiaire de secours','soins':'Chariot de soins','froid':'Vitrine réfrigérée','epicerie':'Épicerie','culture':'Potager vertical','pompe':'Pompe de circulation','inspection':'Banc de contrôle','touret':'Dévidoir','fauteuil':'Fauteuil de veille','secours':'Mallette de secours','transit':'Valise de transit','banquette':'Banquette','fiches':'Fichier des résidents','rayonnage':'Bibliothèque','retours':'Chariot de retour','reserve':'Réserve','dossiers':'Dossiers','lampe':'Lampe articulée','crayons':'Pot à crayons','soupe':'Bol de soupe','plateau':'Plateau-repas','bouquet':'Bouquet','avocat':'Avocat','gourde':'Gourde','toilette':'Nécessaire de toilette','linge':'Linge de bain'};
const $=id=>document.getElementById(id),list=$('models'),canvas=document.querySelector('canvas'),out=$('status');
$('source').onclick=()=>document.querySelector('dialog').showModal();
const binary=key=>Uint8Array.from(atob(data[key]),x=>x.charCodeAt(0));
const moduleURL=text=>URL.createObjectURL(new Blob([text],{type:'text/javascript'}));
async function start(){
 const core=moduleURL(atob(data['three.core.min.js']));
 const T=await import(moduleURL(atob(data['three.webgpu.min.js']).replaceAll('./three.core.min.js',core)));
 const {GLTFLoader}=await import(moduleURL(atob(data['s19-gltf-loader.js'])));
 const renderer=new T.WebGPURenderer({canvas,alpha:true,antialias:true});
 await renderer.init();
 const backend=renderer.backend.isWebGPUBackend?'WebGPU':'WebGL';
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.002,100);
 const payload=new Blob([binary('vie.glb.gz')]).stream().pipeThrough(new DecompressionStream('gzip'));
 const gltf=await new GLTFLoader().parseAsync(await new Response(payload).arrayBuffer(),'');
 const load=async file=>{const t=await new T.TextureLoader().loadAsync('data:image/webp;base64,'+data[file]);t.flipY=false;t.anisotropy=4;return t};
 const map=await load('vie.webp'),rm=await load('vie-rm.webp');map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({map,metalnessMap:rm,roughnessMap:rm,metalness:1,roughness:1,alphaTest:.45,side:T.DoubleSide});
 scene.add(new T.HemisphereLight(0xfff7ef,0xb4cbe0,1.7));
 for(const [color,x,y,z,power] of [[0xffebcc,4,6,4,2.4],[0xff588e,-4,2,-4,2],[0x9acfff,-3,1,1,1.3]]){
  const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
 }
 const spinner=new T.Group();scene.add(spinner);
 let zoom=1,angle=.41,tilt=.21,dist=2,frame;
 const render=()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.z=dist*zoom/Math.min(1,camera.aspect);
  spinner.rotation.set(tilt,angle,0,'XYZ');renderer.render(scene,camera);
 };
 function resize(){
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);render();
 }
 const entries=Object.entries(names);
 for(const [id,title] of entries)list.add(new Option(title,id));
 function select(index){
  list.selectedIndex=(index+entries.length)%entries.length;
  const obj=gltf.scene.getObjectByName(list.value).clone();spinner.clear();
  const box=new T.Box3().setFromObject(obj),size=box.getSize(new T.Vector3());
  obj.position.sub(box.getCenter(new T.Vector3()));let triangles=0;
  obj.traverse(n=>{if(n.isMesh){n.material=mat;triangles+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3}});
  spinner.add(obj);dist=size.length()*1.75;angle=.41;tilt=.21;zoom=1;
  out.textContent=(list.selectedIndex+1)+' / '+entries.length+' · '+size.toArray().map(n=>Math.round(n*100)).join(' × ')+' cm · '+triangles+' triangles · '+backend;
  render();
 }
 list.onchange=()=>select(list.selectedIndex);$('next').onclick=()=>select(list.selectedIndex+1);$('prev').onclick=()=>select(list.selectedIndex-1);$('reset').onclick=list.onchange;
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle+=e.movementX*.011;tilt=Math.max(-1.5,Math.min(1.5,tilt+e.movementY*.011));cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}};
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.36,Math.min(2.5,zoom*Math.exp(e.deltaY*.001)));render()};
 select(0);new ResizeObserver(resize).observe(canvas);resize();
}
start().catch(e=>{out.textContent=e.message;console.error(e)});
</script></html>"""
credits=(assets/'VIE-CREDITS.md').read_text()+'\n'+(vendor/'LICENSE.three.txt').read_text()
(out/'Mobilier-AEGIS.html').write_text(page.replace('CREDITS_TEXT',html.escape(credits)).replace('DATA_JSON',json.dumps(data)))
