import test from 'node:test';
import assert from 'node:assert/strict';
import {chapterOneNext} from '../dist/m01bis-integration.js';
import {creusetCampaignURL,creusetNextURL} from '../dist/m01-creuset-route.js';
const parse=url=>new URL(url,'https://pink-wars.invalid/');
const prefs='renderer=webgl&quality=low&vr=1&view=third';
for(const hero of ['ghju','lylu']){
 test(hero+': the official end visits the Creuset and then the canonical level 2 door',()=>{
  const noisy='?'+prefs+'&character=wrong&source=preview&resume=0&debug=1&pause-restart=level';
  const fromN1=chapterOneNext({hero,official:true,search:noisy});
  assert.equal(fromN1,creusetCampaignURL(hero,noisy));
  const creuset=parse(fromN1),n2=parse(creusetNextURL(hero,creuset.search));
  assert.equal(creuset.pathname,'/creuset-des-cendres.html');
  assert.equal(n2.pathname,'/niveau2.html');
  for(const url of [creuset,n2])assert.deepEqual(Object.fromEntries(url.searchParams),{
   character:hero,source:'campaign',autostart:'1',renderer:'webgl',quality:'low',vr:'1',view:'third'
  });
 });
}
test('a direct link to chapter 1 also ends in the Creuset',()=>{
 assert.equal(chapterOneNext({hero:'ghju',search:prefs}),chapterOneNext({hero:'ghju',official:true,search:prefs}),'every chapter 1 entry ends in the Creuset, where Cerbère waits');
});
