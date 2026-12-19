import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {findPlayerMantle,isGenericClimbable,GENERIC_CLIMB_MIN,GENERIC_CLIMB_MAX_RISE} from '../dist/player-mantle.js';

const base={x:0,z:0,y:0,hx:1.2,hz:.9};
const game=(b,{x=0,z=1.45}={})=>{const g=new ArenaGame([b],()=>.5);g.reset('ghju');g.nextWave=Infinity;g.toSpawn=0;
  Object.assign(g.player,{x,z,elevation:0,grounded:true});return g;};
const climb=(b,opts)=>{const g=game(b);return findPlayerMantle(g,g.player,0,-1,opts);};

test('seuils : 1 m minimum pour un élément quelconque',()=>{
  assert.equal(GENERIC_CLIMB_MIN,1);assert.ok(GENERIC_CLIMB_MAX_RISE>=2);
  assert.equal(isGenericClimbable({...base,height:1,kind:'générateur'}),true);
  assert.equal(isGenericClimbable({...base,height:.95,kind:'générateur'}),false);
});

test('n\'importe quel élément solide d\'au moins 1 m se grimpe, quel que soit son nom',()=>{
  for(const kind of ['generator','workshop-machine','épave','ambulance','bench','tower','AEGIS / cloison intérieure V3','sans nom'])
    for(const height of [1,1.4,1.9,2.2]){
      const m=climb({...base,height,kind});
      assert.ok(m,kind+' '+height);assert.ok(Math.abs(m.toY-height)<1e-6||m.vault,kind+' '+height);
    }
});

test('plus haut que ce qu\'on atteint à la force des bras : refusé',()=>{
  assert.equal(climb({...base,height:2.6,kind:'generator'}),null);
});

test('la montée dure d\'autant plus que l\'élément est haut',()=>{
  const low=climb({...base,height:1.2,kind:'generator'}),high=climb({...base,height:2.2,kind:'generator'});
  assert.ok(high.duration>low.duration+.15,low.duration+' < '+high.duration);
});

test('ce qui ferme un passage ne se contourne pas par l\'escalade',()=>{
  for(const kind of ['porte','sas','sas-bastion','portail nord','gate-a','locked-door','grille','rideau métallique','shutter','ascenseur','trappe'])
    assert.equal(climb({...base,height:1.6,kind}),null,kind);
  for(const flag of ['gate','door','locked'])assert.equal(climb({...base,height:1.6,kind:'generator',[flag]:true}),null,flag);
  assert.equal(climb({...base,height:1.6,kind:'generator',mantle:false}),null);
});

test('un élément de moins d\'un mètre sans nom de caisse ne change pas',()=>{
  assert.equal(climb({...base,height:.9,kind:'générateur'}),null);
  assert.ok(climb({...base,height:.9,kind:'crate'}),'les caisses basses restent grimpables');
});

test('le chapitre 13 (legacy) garde sa liste d\'origine',()=>{
  assert.equal(climb({...base,height:1.1,kind:'générateur'},{legacy:true}),null);
});

test('un sol praticable ou une rampe ne devient pas un obstacle à grimper',()=>{
  assert.equal(climb({...base,height:1.5,kind:'toiture',walkableSurface:true}),null);
  assert.equal(climb({...base,height:1.5,kind:'rampe',slope:true}),null);
  assert.equal(climb({...base,height:1.5,kind:'escalier',stairBody:true}),null);
});
