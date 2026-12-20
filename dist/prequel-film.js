const film=document.getElementById('film');
const panel=document.getElementById('panel');
const statusText=document.getElementById('status');
const play=document.getElementById('play');
const skip=document.getElementById('skip');
let source,leaving=false;

function finish(){
  if(leaving)return;
  leaving=true;
  film.pause();
  location.replace(skip.href);
}
skip.addEventListener('click',e=>{e.preventDefault();finish()});
film.addEventListener('ended',finish);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.fullscreenElement)finish();
});
function failure(){
  panel.hidden=false;
  statusText.textContent='Lecture impossible. Réessaie ou passe au menu des chapitres.';
  play.hidden=false;
  play.textContent='Réessayer';
  play.onclick=()=>location.reload();
}
film.addEventListener('error',failure);
film.addEventListener('playing',()=>{panel.hidden=true});
async function start(){
  if(leaving)return;
  try{await film.play();panel.hidden=true}
  catch(e){
    if(film.error||e.name==='NotSupportedError')return failure();
    panel.hidden=false;
    statusText.textContent='Vesper · 2189   /   1 min 28';
    play.hidden=false;
    play.onclick=start;
  }
}
async function loadFilm(){
  // Static hosting. Keep the 14 pieces ordered, without buffering a second copy.
  let cursor=0,total=0;
  const chunks=new Array(14);
  async function worker(){
    while(cursor<chunks.length&&!leaving){
      const i=cursor++;
      const response=await fetch('./assets/prequel/chute-'+String(i).padStart(2,'0')+'.bin',{signal:globalThis.AbortSignal?.timeout?.(60000)});
      if(!response.ok)throw Error('HTTP '+response.status);
      const part=await response.blob();
      if(part.size!==(i===13?587824:1500000))throw Error('Segment incomplet');
      chunks[i]=part;
      total+=part.size;
      statusText.textContent='Chargement du film · '+Math.floor(total*100/20087824)+' %';
    }
  }
  await Promise.all([worker(),worker(),worker(),worker()]);
  if(leaving)return;
  source=URL.createObjectURL(new Blob(chunks,{type:'video/mp4'}));
  film.src=source;
  await start();
}
window.addEventListener('pagehide',e=>{
  film.pause();
  if(!e.persisted&&source)URL.revokeObjectURL(source);
});
window.addEventListener('pageshow',e=>{if(e.persisted)leaving=false});
loadFilm().catch(failure);
