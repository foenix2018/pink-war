import test from 'node:test';
import assert from 'node:assert/strict';
import {createVoiceIndex,lookupCampaignVoice,campaignVoiceSeconds,createCampaignVoicePlayer} from '../dist/campaign-voice.js';
const samples=[{id:'one',revision:'a1b2c3d4',voice:'gaby',text:"Tu ne m’as jamais vraiment perdue.",duration:2.7},{id:'two',voice:'mara',text:'Rejoignez le relais.',duration:6.2},{id:'three',voice:'tony',text:'Rejoignez le relais.',duration:4.2},{id:'four',voice:'ghju-jeune',text:'Tu viens ?',duration:2}];
const i=createVoiceIndex(samples);
test('identités et texte exact : pas de confusion entre Tony et Mara, jeunes et adultes',()=>{
 assert.equal(lookupCampaignVoice({who:'gab',text:"Tu ne m'as jamais vraiment perdue."},i)?.id,'one');
 assert.equal(lookupCampaignVoice({who:'voss',speaker:{name:'AEGIS · TONY'},text:'Rejoignez le relais.'},i)?.id,'three');
 assert.equal(lookupCampaignVoice({who:'voss',speaker:{name:'AEGIS · VOSS'},text:'Rejoignez le relais.'},i)?.id,'two');
 assert.equal(lookupCampaignVoice({voice:'ghju-jeune',text:'Tu viens ?'},i)?.id,'four');
 assert.equal(lookupCampaignVoice({who:'ghju',text:'Tu viens ?'},i),null);
 assert.equal(lookupCampaignVoice({who:'gaby',text:'Autre phrase.'},i),null);
 assert.equal(campaignVoiceSeconds({who:'voss',speaker:{name:'VOSS'},text:'Rejoignez le relais.'},4,i),6.45);
});
const flush=()=>new Promise(r=>setImmediate(r));
function fixture({defer=false}={}){
 const starts=[],stops=[],fetches=[];let enabled=true,pending=[];
 const ctx={state:'running',destination:{},decodeAudioData:async a=>({duration:3,a}),createGain:()=>({gain:{value:0},connect(){},disconnect(){}}),createBufferSource(){let s={connect(){},disconnect(){},start(){starts.push(s);},stop(){stops.push(s);}};return s;}};
 const fetchFile=(url,{signal}={})=>{fetches.push(url.toString());const ok=()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)});if(!defer)return Promise.resolve(ok());return new Promise(resolve=>pending.push(()=>resolve(ok())));};
 const player=createCampaignVoicePlayer({getContext:()=>ctx,enabled:()=>enabled,fetchFile,voiceIndex:i,maxCache:2});
 return {ctx,player,starts,stops,fetches,mute(){enabled=false;player.stop();},release(){for(const f of pending)f();pending=[];}};
}
test('absence et son désactivé : pas de téléchargement, ni blocage, ni voix erronée',async()=>{
 const f=fixture();assert.equal(f.player.play({who:'gaby',text:'Pas dans les assets'}),false);f.mute();assert.equal(f.player.play({who:'gaby',text:samples[0].text}),false);await flush();assert.equal(f.fetches.length,0);
});
test('chargement à la demande, répliques successives, arrêt, cache limité',async()=>{
 const f=fixture();assert.equal(f.player.playSequence(samples.map(x=>({voice:x.voice,text:x.text}))),true);await flush();assert.equal(f.starts.length,1);assert.equal(f.fetches.length,1);f.starts[0].onended();await flush();assert.equal(f.starts.length,2);f.starts[1].onended();await flush();assert.equal(f.player.cached,2);f.player.stop();assert.equal(f.stops.length,1);assert.equal(f.fetches.length,3);f.player.dispose();assert.equal(f.player.cached,0);
});
test('un téléchargement en retard ne lance pas une ancienne réplique',async()=>{
 const f=fixture({defer:true});f.player.play({who:'gaby',text:samples[0].text});f.player.play({voice:'mara',text:samples[1].text});f.release();await flush();assert.equal(f.starts.length,1);assert.equal(f.fetches.length,2);f.mute();assert.equal(f.stops.length,1);
});

test('la version de la prise vocale identifie le fichier téléchargé',async()=>{const f=fixture();f.player.play({voice:'gaby',text:samples[0].text});await flush();assert.equal(new URL(f.fetches[0]).searchParams.get('v'),'a1b2c3d4');});
