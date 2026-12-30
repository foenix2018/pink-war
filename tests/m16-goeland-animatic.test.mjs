import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {evacuationURL,readEvacuation,markEvacuationSeen,readEvacuationMediaTime,markEvacuationMediaTime} from '../dist/m16-evacuation-route.js';
import {evacuationPresentation,legacyEvacuationURL,goelandCaption,GOELAND_ANIMATIC_SECONDS,GOELAND_ANIMATIC_SRC} from '../dist/m16-goeland-animatic.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const mission=({suit=6,partnerSuit=6,characterId='ghju'}={})=>{
 const s=storage(),p=storage();p.setItem('pink-wars-last-cleared','16');p.setItem('pink-wars-refuge-cycle-v1-'+characterId,JSON.stringify({version:1,level:16,phase:'returning',lastReturn:16,suit,weapon:7,sphere:true}));
 const url=evacuationURL({characterId,suit,partnerSuit,weapon:7,storage:s,search:'?resume=1&renderer=webgl&quality=high&goeland3d=1'});
 const search=url.split('?')[1],state=readEvacuation({search,storage:s,progressStorage:p});
 return {s,p,url,search,state};
};
test('real N16 session selects exact suit-six animatic before WebGL; mismatches and capture keep 3D',()=>{
 const a=mission();assert.equal(a.state.mission,true);assert.equal(evacuationPresentation(a.state,a.search),'video');assert.doesNotMatch(a.url,/goeland3d=/);assert.doesNotMatch(a.url,/resume=/);
 for(const opts of [{suit:5},{partnerSuit:5},{characterId:'lylu',suit:4,partnerSuit:6}]){const b=mission(opts);assert.equal(evacuationPresentation(b.state,b.search),'legacy');}
 const preview=readEvacuation({search:'?capture=1',storage:storage(),progressStorage:storage()});assert.equal(evacuationPresentation(preview,'?capture=1'),'legacy');
 assert.equal(evacuationPresentation(a.state,a.search+'&goeland3d=1'),'legacy');
 markEvacuationSeen(a.s);assert.equal(evacuationPresentation(readEvacuation({search:a.search,storage:a.s,progressStorage:a.p}),a.search),'seen');
});
test('resume only valid mission handoff; invalid/tampered/seen do not write progression',()=>{
 const a=mission({characterId:'lylu'});const progress=a.p.getItem('pink-wars-last-cleared'),cycle=a.p.getItem('pink-wars-refuge-cycle-v1-lylu');
 assert.equal(readEvacuationMediaTime(a.state,a.s),0);assert.equal(markEvacuationMediaTime(a.state,11.8,a.s),true);assert.equal(readEvacuationMediaTime(a.state,a.s),11.8);
 assert.equal(markEvacuationMediaTime({...a.state,character:'ghju'},14,a.s),false);assert.equal(markEvacuationMediaTime({...a.state,mission:false},14,a.s),false);
 assert.equal(markEvacuationMediaTime(a.state,999,a.s),true);assert.equal(readEvacuationMediaTime(a.state,a.s),27.55);
 assert.equal(a.p.getItem('pink-wars-last-cleared'),progress);assert.equal(a.p.getItem('pink-wars-refuge-cycle-v1-lylu'),cycle);
 assert.equal(markEvacuationSeen(a.s),true);assert.equal(readEvacuationMediaTime(a.state,a.s),0);assert.equal(markEvacuationMediaTime(a.state,2,a.s),false);
 const next=evacuationURL({characterId:'lylu',suit:6,partnerSuit:6,weapon:7,storage:a.s});assert.equal(readEvacuationMediaTime(readEvacuation({search:next.split('?')[1],storage:a.s,progressStorage:a.p}),a.s),0);
});
test('fallback preserves query and valid return state without clearing handoff',()=>{
 const a=mission({characterId:'lylu'});const u=new URL(legacyEvacuationURL('https://pink-war.vercel.app/'+a.url.slice(2)));
 assert.equal(u.pathname,'/m16-evacuation.html');assert.equal(u.searchParams.get('goeland3d'),'1');assert.equal(u.searchParams.get('character'),'lylu');assert.equal(u.searchParams.get('renderer'),'webgl');assert.equal(u.searchParams.get('quality'),'high');
 assert.equal(readEvacuation({search:u.search,storage:a.s,progressStorage:a.p}).mission,true);
});
test('exact delivered asset, canonical caption timings, no replacement or voice path',()=>{
 assert.equal(GOELAND_ANIMATIC_SECONDS,28);assert.equal(goelandCaption(5.5).who,'GHJU');assert.equal(goelandCaption(8.1).who,'LYLU');assert.equal(goelandCaption(8.1).text,'Shaheen ! On arrive !');assert.equal(goelandCaption(10).who,'GABY');assert.equal(goelandCaption(14.5).who,'CARA');assert.equal(goelandCaption(19),null);
 const f=new URL('../dist/assets/films/m16-goeland-animatic-v2.mp4',import.meta.url);
 assert.equal(statSync(f).size,3828123);assert.equal(createHash('sha256').update(readFileSync(f)).digest('hex'),'4b97e8f1ec7556fdccbb5151a8170483306d6b858e5ba8274ca08fd9f479f8bf');
 assert(new URL(GOELAND_ANIMATIC_SRC).pathname.endsWith('/assets/films/m16-goeland-animatic-v2.mp4'));assert.equal(new URL(GOELAND_ANIMATIC_SRC).searchParams.get('v'),'91-shaheen');
 const legacy=readFileSync(new URL('../dist/m16-evacuation.js',import.meta.url),'utf8'),entry=readFileSync(new URL('../dist/m16-evacuation-entry.js',import.meta.url),'utf8');
 assert.doesNotMatch(legacy,/createCampaignVoicePlayer|createTimedCampaignVoice|speechSynthesis|textToSpeech|campaign-voice\.js/);
 assert.doesNotMatch(entry,/createCampaignVoicePlayer|createTimedCampaignVoice|speechSynthesis|textToSpeech/);
 assert.match(entry,/record:false/);assert.match(entry,/if\(ended\)return;ended=true/);assert.match(entry,/location.replace\(legacyEvacuationURL\(location.href\)\)/);
 assert.match(legacy,/readEvacuationMediaTime\(state\)/);assert.match(legacy,/markEvacuationMediaTime\(state,t\)/);
});
