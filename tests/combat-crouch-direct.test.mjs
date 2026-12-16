import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('stance control is independent from the hidden palette and switches state with an accessible label',()=>{
 const js=read('combat-hud.js');
 assert.match(js,/<\/div><\/div>\s+<button type="button" class="pw-hud-crouch-direct pw-glass" data-hud-action="crouch" aria-label="S’accroupir ou se relever" aria-pressed="false" hidden>\$\{hudIcon\('crouch'\)\}/);
 assert.doesNotMatch(js,/touchActionLayer\.append\(crouchButton/);
 assert.match(js,/\(any-pointer: coarse\)/);
 assert.match(js,/navigator\?\.maxTouchPoints/);
 assert.match(js,/crouchButton\.setAttribute\('aria-pressed',String\(!!game\.player\?\.crouched\)\)/);
 assert.match(js,/if\(pressNow\)\{[^}]*e\.preventDefault\(\);command\('crouch'\)/);
 assert.doesNotMatch(js,/__pwCrouchPressAt/);
 const css=read('combat-hud.css');
 assert.match(css,/\.pw-hud>\.pw-hud-crouch-direct:not\(\[hidden\]\)\{\s*position:fixed;display:grid/);
 assert.match(css,/\.pw-hud>\.pw-hud-crouch-direct\[aria-pressed=true\]/);
});
test('all twenty campaign runtimes import the same updated combat HUD',()=>{
 const shared={1:'m01bis-play',2:'m02bis-play',5:'ligne9'};
 for(let level=1;level<=20;level++){
  const name=shared[level]??'niveau'+level;
  const js=read(name+'.js');
  assert.match(js,/combat-hud\.js\?v=[^'"]*accroupi-fixe-1/,name);
 }
});
