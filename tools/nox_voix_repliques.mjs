// Toutes les phrases que NOX peut dire, avec leur clé de piste. Sortie JSON lue par tools/nox_voix.py.
import {voiceSentences,voiceKey} from '../dist/nox-voice.js';
import * as C from '../dist/nox-character.js';
import * as R from '../dist/nox-radio.js';
import * as S from '../dist/nox-story.js';
import {NOX_STEPS,NOX_STAGES} from '../dist/nox-repair.js';
import {LAB_LINES} from '../dist/nox-lab-course.js';
import {RESEARCH_FINDS} from '../dist/research-finds.js';

const textes=[];
const marcher=(o,prendre)=>{if(typeof o==='string'){if(prendre)textes.push(o);}else if(o&&typeof o==='object')for(const [k,v] of Object.entries(o))marcher(v,prendre||k==='text');};
for(const k of ['NOX_GREETINGS','NOX_THANKS','NOX_BROKE','NOX_WAITING','NOX_GRUMBLES'])marcher(C[k],false);
for(const t of C.NOX_TOPICS)marcher(t.replies,false);
for(const chapitre of Object.values(R.NOX_RADIO))for(const moment of Object.values(chapitre))for(const prises of Object.values(moment))for(const prise of prises)for(const x of prise)if(typeof x==='string')textes.push(x);
for(const repaired of [true,false])for(const phase of ['wreck','mid','almost','x'])for(const blocked of ['nano','mission','both',null])for(let stage=0;stage<=NOX_STAGES;stage++)for(const nextChapter of [6,8,10,12,14,16,18,stage+1])
  textes.push(R.noxProgressLine({found:true,repaired,phase,blocked,stage,need:100,nextChapter,nextStep:NOX_STEPS[stage]}));
for(const h of ['ghju','lylu'])for(const m of S.noxAllMemories(h))textes.push(m.text);
textes.push(LAB_LINES.reset,...Object.values(LAB_LINES.learned),...Object.values(LAB_LINES.fail),'On la refait.','Je suis de retour, bordel.','Pas encore, putain.',
  'Pas un plan pour NOX.','Plan à retrouver.',...RESEARCH_FINDS.flatMap(f=>[f.noxReact,f.needStage?'NOX doit d’abord être réparé jusqu’à l’étape '+f.needStage+'.':null]));

const phrases={};
for(const t of textes)if(t)for(const p of voiceSentences(t)){const k=voiceKey(p);if(phrases[k]&&phrases[k]!==p)throw new Error('collision '+k);phrases[k]=p;}
process.stdout.write(JSON.stringify(phrases));
