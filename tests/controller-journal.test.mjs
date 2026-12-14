import test from 'node:test';
import assert from 'node:assert/strict';
import {DESKTOP_BUTTONS,createHeldCross} from '../dist/desktop-input.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
test('PlayStation input uses Rond to interact and R3 to crouch, only on edges',()=>{
 const i=createPinkWarsInput(),keys=new Set(),pad={index:0,id:'DualSense',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
 const read=()=>i.read(1/60,keys,[pad]);
 read();pad.buttons[1].pressed=true;
 assert.equal(read().interact,true);assert.equal(read().interact,false);assert.equal(read().crouchToggle,false);
 pad.buttons[11].pressed=true;assert.equal(read().crouchToggle,true);assert.equal(read().crouchToggle,false);
 assert.equal(DESKTOP_BUTTONS.journal,17);assert.deepEqual(['up','down','left','right'].map(k=>DESKTOP_BUTTONS[k]),[12,13,14,15]);
});
test('holding Cross creates exactly one extra jump request per hold',()=>{
 const tick=createHeldCross();
 for(let pass=0;pass<2;pass++){let n=0;
 for(let f=0;f<60;f++){const yes=tick(true,1/60);if(f<12)assert.equal(yes,false);n+=yes;}
 assert.equal(n,1);tick(false,0);}
});

test('DS4 touchpad and SHARE normalize into one journal edge with no Home activation',async()=>{
 const {desktopActionPressed,normalizeDesktopGamepad}=await import('../dist/desktop-input.js');
 const b=n=>Array.from({length:n},()=>({pressed:false,value:0}));
 const raw={index:0,id:'DualShock 4 054c 09cc',mapping:'',connected:true,axes:[0,0,0,-1,-1,0,0,0,0,2],buttons:b(14)};
 assert.equal(desktopActionPressed(normalizeDesktopGamepad(raw),'journal'),false);
 raw.buttons[12].pressed=true;
 assert.equal(desktopActionPressed(normalizeDesktopGamepad(raw),'journal'),false,'PS Home is not a journal button');
 raw.buttons[13].pressed=true;
 assert.equal(desktopActionPressed(normalizeDesktopGamepad(raw),'journal'),true);
 raw.buttons[13].pressed=false;raw.buttons[8].pressed=true;
 assert.equal(desktopActionPressed(normalizeDesktopGamepad(raw),'journal'),true,'SHARE fallback when OS hides touchpad');
 const safari={...raw,mapping:'standard',axes:[0,0,0,0],buttons:b(17)};
 safari.buttons[8].value=1;
 assert.equal(desktopActionPressed(safari,'journal'),true);
 const standard={...safari,buttons:b(18)};
 standard.buttons[17].pressed=true;
 assert.equal(desktopActionPressed(standard,'journal'),true);
 const controller=createPinkWarsInput(),read=()=>controller.read(1/60,new Set(),[standard]);
 standard.buttons[17].pressed=false;read();
 standard.buttons[3].pressed=true;
 assert.equal(read().next,true);assert.equal(read().next,false);
});

import {applyQuickControllerEdges,quickControllerSlots} from '../dist/controller-journal.js';

test('absolute PlayStation slots: left grenade, right grapple, up arc; R1 alone fires only the selected item',()=>{
 const used=[];
 const game={canEquipWeapon:()=>true,throwEclipse:()=>used.push('eclipse'),medkitReserve:1,useMedkit:()=>used.push('heal'),arcEnabled:true,triggerArc:()=>used.push('arc'),grappleEnabled:true,toggleGrapple:()=>used.push('grapple'),projectedShieldsEnabled:true,toggleProjectedShield:()=>used.push('shield')};
 const state={game},invoke=x=>used.push(x);
 const slots=quickControllerSlots(state,invoke);
 assert.deepEqual(['left','right','up','down'].map(d=>slots[d].id),['grenade','grapple','arc','shield']);
 let selected=null;
 const edge=(...keys)=>{const a=new Set(keys);const r=applyQuickControllerEdges(state,a,selected,invoke);selected=r.selected;return {r,a};};
 edge('melee');assert.deepEqual(used,[]);
 edge('left');assert.deepEqual(used,[]);edge('melee');
 edge('right');assert.deepEqual(used,['grenade']);edge('melee');
 edge('up');assert.deepEqual(used,['grenade','grapple']);edge('melee');
 assert.deepEqual(used,['grenade','grapple','arc']);
 assert.equal(edge('down','melee').r.feedback,'↓ Bouclier');
 assert.deepEqual(used,['grenade','grapple','arc','shield']);
 assert.equal(selected,'up');edge('melee');
 assert.deepEqual(used,['grenade','grapple','arc','shield','arc']);
});

test('a locked grapple/arc cannot launch a different skill, and noncombat input is not consumed',()=>{
 const used=[],game={grappleEnabled:false,toggleGrapple:()=>used.push('grapple'),arcEnabled:false,triggerArc:()=>used.push('arc'),projectedShieldsEnabled:false,toggleProjectedShield:()=>used.push('shield')};
 const state={game};
 const unavailable=applyQuickControllerEdges(state,new Set(['right','melee']),'left',x=>used.push(x));
 assert.equal(unavailable.selected,null);assert.match(unavailable.feedback,/Grappin indisponible/);
 assert.deepEqual(used,[]);
 const rest=new Set(['melee']);assert.equal(applyQuickControllerEdges({game,combat:false},rest,null).feedback,null);assert.ok(rest.has('melee'));
});

import {ArenaGame} from '../dist/game-logic.js';
test('the gamepad selector actually triggers the shield, stocked grenade, grappling hook and Arc in the game engine',()=>{
 const origin={x:0,y:1.55,z:0},direction={x:0,y:0,z:-1};
 const wall={x:0,z:-8,y:0,hx:5,hz:.4,height:5,surface:'concrete'};
 const game=new ArenaGame([wall],()=>.5,null,'ghju');
 Object.assign(game.player,{x:0,z:0,yaw:0,elevation:0});
 game.enableProjectedShields();game.arcEnabled=true;game.grappleEnabled=true;
 let selected=null;
 const edge=(...codes)=>{
  const r=applyQuickControllerEdges({game},new Set(codes),selected,action=>{
   if(action==='grenade')game.throwCharge(origin,direction);
  });selected=r.selected;
 };
 edge('down');assert.equal(game.player.shieldDeployed,true);edge('down');assert.equal(game.player.shieldDeployed,false);
 const before=game.charges;
 edge('left');assert.equal(game.charges,before);
 edge('melee');assert.equal(game.charges,before-1);
 edge('right');assert.equal(game.grapple.phase,'idle');
 edge('melee');assert.equal(game.grapple.phase,'flying');
 game.releaseGrapple();
 edge('up');assert.notEqual(game.arc?.phase,'charge');
 edge('melee');assert.equal(game.arc.phase,'charge');
});
