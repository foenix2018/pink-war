import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createM02bisMobility,m02bisImpulse} from '../dist/m02bis-mobility.js';
import {createM02bisGrapple} from '../dist/m02bis-grapple.js';

const make=(p,stage=8,{g=[true,true,true,false,true,true,false,false,false,false,false],hp=()=>100}={})=>{
 const a=createM02bisMobility(),events=[];
 const sys=createM02bisGrapple('ghju',p,a,{stage:()=>stage,gates:()=>g,hp,event:e=>events.push(e)});
 const cast=(x,y,z)=>{sys.game.grappleAim={direction:{x,y,z}};return sys.game.toggleGrapple();};
 const advance=(n=120)=>{for(let i=0;i<n;i++)sys.tick(1/60);};
 return {sys,a,cast,advance,events};
};
test('Reconstructed market physical wall takes the 20 m grapple with canonical latch, impulse and cooldown',()=>{
 const p={x:-20,z:93,y:0,yaw:0};const {sys,a,cast,advance,events}=make(p);
 assert.ok(cast(-1,.11,0));assert.equal(sys.game.grapple.phase,'flying');
 advance();assert.ok(p.x< -28&&p.x> -29.5);
 assert.equal(p.y,0);assert.ok(a.elevation>.8);assert.ok(events.includes('grapple-latch'));
 assert.ok(sys.tick(.016,{jumpPressed:true}));
 assert.equal(sys.game.grapple.phase,'idle');assert.ok(a.verticalSpeed>7);
 assert.ok(m02bisImpulse(a,.016).x>0);
 assert.equal(cast(-1,0,0),false);
});
test('Grapple cannot pass a closed route, attach to floors/rails, or jump from street onto deck',()=>{
 const p={x:1.75,z:81.25,y:0,yaw:0},q=make(p);
 assert.equal(q.cast(-.2,0,-1),false);
 assert.equal(p.z,81.25);
 const deck={x:0,z:-17,y:12,yaw:0},o=make(deck,12);
 assert.equal(o.cast(0,-1,0),false);
 assert.equal(o.cast(0,0,-1),false);
 assert.equal(deck.y,12);
 const corridor={x:36,z:92,y:0,yaw:0},r=make(corridor,3,{g:[false,false,false,false,false,false,false,false,false,false,false]});
 assert.equal(r.cast(1,0,0),false);assert.equal(corridor.x,36);
});
test('Pause and KO release the cable; no tether is persisted',()=>{
 let hp=100;const p={x:-20,z:93,y:0,yaw:0},{sys,cast}=make(p,8,{hp:()=>hp});
 assert.ok(cast(-1,0,0));
 sys.tick(.1,{paused:true});assert.equal(sys.game.grapple.phase,'idle');
 for(let i=0;i<60;i++)sys.tick(1/60);
 assert.ok(cast(-1,0,0));hp=0;sys.tick(.001);
 assert.equal(sys.game.grapple.phase,'idle');assert.equal(p.x,-20);
 sys.reset();assert.equal(sys.game.grapple.anchor,null);
});
