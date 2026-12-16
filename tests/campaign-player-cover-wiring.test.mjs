import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('the 20 numbered chapters ship the same versioned 3P touch control',()=>{
 const small={1:['niveau1bis','m01bis-play'],2:['niveau2','m02bis-play'],5:['ligne9','ligne9'],7:['foret','niveau7']};
 for(let level=1;level<=20;level++){
  const [page,boot]=small[level]??Array(2).fill('niveau'+level);
  assert.match(read(page+'.html'),new RegExp(boot+'\\.js\\?v=[^"\']*couvert-3p3'),'page '+level);
  const code=read(boot+'.js');
  assert.match(code,/player-cover\.js\?v=aim-3/,'controller '+level);
  assert.match(code,/\.step\(/,'frame progression '+level);
  assert.match(code,/playerCover\.step\(/,'cover frame '+level);
 }
});
