import test from 'node:test';
import assert from 'node:assert/strict';
import {sablesCampaignURL,sablesChapter9URL,sablesChapter3URL,signatureChapter13URL} from '../dist/m21-campaign-route.js';
import {ANTONY,MARA,contactForLevel,briefingHost,maraArrived} from '../dist/story-contacts.js';
import {topics,needsWeaponLowering,lowerWeapon} from '../dist/signature-story.js';
test('V3: I1 sortie vers N9, même pour les imports historiques',()=>{
 assert.match(sablesCampaignURL('lylu','?renderer=webgl'),/^\.\/niveau21.html\?/);
 for(const fn of [sablesChapter9URL,sablesChapter3URL]){
  const u=new URL(fn('lylu','?renderer=webgl&quality=low&vr=1&debug=1'),'https://example.test');
  assert.equal(u.pathname,'/niveau9.html');assert.equal(u.searchParams.get('character'),'lylu');assert.equal(u.searchParams.get('renderer'),'webgl');assert.equal(u.searchParams.get('quality'),'low');assert.equal(u.searchParams.get('vr'),'1');assert.equal(u.searchParams.get('debug'),null);
 }
 assert.match(signatureChapter13URL('ghju',''),/^\.\/niveau13.html\?/);
});
test('V3: Mara rejoint après I2, Tony commande jusqu’à N15',()=>{
 const mem=completed=>key=>key.startsWith('pw-signature')?JSON.stringify({outcome:'joined'}):JSON.stringify({completed});
 assert.equal(maraArrived('ghju',mem([12])),true);
 assert.equal(briefingHost('ghju',mem([12])),ANTONY);
 assert.equal(briefingHost('ghju',mem([12,15])),MARA);
 for(let n=1;n<=15;n++)assert.equal(contactForLevel(n),ANTONY);
 for(let n=16;n<=20;n++)assert.equal(contactForLevel(n),MARA);
});
test('V3: Mara évoque le détour aux Tilleuls sans identifier les sphères',()=>{
 const transfer=topics.find(t=>t[0]==='Le transfert des filles');
 const dialogue=JSON.stringify(transfer);
 assert.match(dialogue,/Tilleuls/);assert.match(dialogue,/ambulance/);
 assert.doesNotMatch(dialogue,/Carla me tenait le poignet|C’était toi qui tenais le mien|Gabrielle est GAB-1|Carla est CAR-14/);
});
test('Gold V3: entry to Mara interrogation waits indefinitely for explicit lowering without losing earlier save progress',()=>{
 const old={inTalk:true,questions:[0,1]};
 for(let t=0;t<100;t++)assert.equal(needsWeaponLowering(old),true);
 assert.equal(lowerWeapon(old),true);assert.equal(needsWeaponLowering(old),false);assert.deepEqual(old.questions,[0,1]);
 assert.equal(lowerWeapon(old),false);assert.equal(needsWeaponLowering({inTalk:false}),false);
});
