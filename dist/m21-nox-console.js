import {NOX_SOURCE,readNoxPlan,lineForCompanion} from './m21-nox-read.js?v=1';
export function mountNoxConsole(host,{hero,onDecoded=()=>{}}={}){
 const doc=host.ownerDocument,who=hero==='lylu'?'Carla':'Gaby';
 let active=false,run=0,timer=0,mode='source',plan=null,shown=0;
 const root=doc.createElement('section');root.className='nox-console';
 root.innerHTML=`<header><strong>CONSOLE D’ARCHIVES</strong><small>NOX_01_R07.NXR</small></header>
   <div class="nox-console-tabs" role="group" aria-label="Vue du fichier">
    <button type="button" class="button" data-nox="source" aria-pressed="true">Code brut</button>
    <button type="button" class="button" data-nox="guide" disabled aria-pressed="false">Assemblage</button>
    <button type="button" class="button primary" data-nox="analyze"></button>
   </div><p data-nox="status" role="status" aria-live="polite"></p>
   <div class="nox-console-columns">
    <pre data-nox="raw" aria-label="Fichier d’assemblage brut" tabindex="0"></pre>
    <ol data-nox="steps" aria-label="Ordre d’assemblage interprété" hidden></ol>
   </div>`;
 host.append(root);
 const el=k=>root.querySelector('[data-nox="'+k+'"]'),source=el('raw'),log=el('steps'),status=el('status'),button=el('analyze');
 button.textContent='Interpréter avec '+who;
 const lines=NOX_SOURCE.split('\n').map((line,i)=>{
  const div=doc.createElement('span');div.className='nox-code-line';div.dataset.line=String(i+1);
  const number=doc.createElement('small');number.textContent=String(i+1).padStart(2,'0');number.setAttribute('aria-hidden','true');
  div.append(number,doc.createTextNode(line));source.append(div);return div;
 });
 function show(which){
  mode=which;
  const wide=which==='working'||which==='finished';
  source.hidden=which==='guide';
  log.hidden=which==='source';
  root.classList.toggle('nox-split',wide);
  el('source').setAttribute('aria-pressed',String(which==='source'));
  el('guide').setAttribute('aria-pressed',String(which==='guide'||which==='finished'));
 }
 function card(step,i){
  const li=doc.createElement('li'),heading=doc.createElement('strong'),out=doc.createElement('code'),
   text=doc.createElement('p'),speech=doc.createElement('p');
  heading.textContent=String(i+1).padStart(2,'0')+' · '+step.title;
  out.textContent=step.test+' → '+step.expected;
  text.textContent=step.detail;speech.className='nox-companion';
  speech.textContent=who+' : « '+lineForCompanion(step,hero)+' »';
  li.append(heading,out,text,speech);log.append(li);
 }
 function mark(n){
  for(const l of lines)l.classList.toggle('nox-active-line',Number(l.dataset.line)===n);
  const row=lines[n-1];if(row)source.scrollTop=Math.max(0,row.offsetTop-source.clientHeight*.43);
 }
 function finish(){
  shown=plan.steps.length;button.disabled=false;el('guide').disabled=false;
  status.textContent=who+' · '+plan.parts+' pièces, '+plan.steps.length+' étapes. Liaison ORDRE : aucune.';
  button.textContent='Relancer l’analyse';show('finished');onDecoded(plan);
 }
 function interpret(){
  if(!active)return;
  clearTimeout(timer);const serial=++run;
  try{plan=readNoxPlan();}catch(e){status.textContent='Lecture bloquée : '+e.message;return;}
  log.replaceChildren();shown=0;button.disabled=true;el('guide').disabled=true;show('working');
  const next=()=>{
   if(!active||serial!==run)return;
   if(shown===plan.steps.length){finish();return;}
   const step=plan.steps[shown];mark(step.line);status.textContent=who+' · vérification '+(shown+1)+'/'+plan.steps.length+' · '+step.test;
   card(step,shown++);log.scrollTop=log.scrollHeight;
   timer=setTimeout(next,410);
  };
  timer=setTimeout(next,270);
 }
 el('source').onclick=()=>{if(!button.disabled)show('source')};
 el('guide').onclick=()=>{if(!button.disabled&&shown)show('guide')};
 button.onclick=interpret;
 return {open({decoded=false}={}){
  active=true;button.disabled=false;button.textContent='Interpréter avec '+who;
  el('guide').disabled=true;shown=0;log.replaceChildren();mark(0);source.scrollTop=0;show('source');
  status.textContent='Dossier récupéré · aucun module matériel n’est actionné.';
  if(decoded){plan=readNoxPlan();plan.steps.forEach(card);shown=plan.steps.length;el('guide').disabled=false;
   status.textContent=who+' · interprétation précédente disponible.';}
 },close(){active=false;run++;clearTimeout(timer);},interpret};
}
