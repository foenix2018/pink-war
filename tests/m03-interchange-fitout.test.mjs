import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {createM03WinchLine,WINCH_ORIGIN,TRAILER_SOCKET,TRAILER_DRAG} from '../dist/m03-winch-line.js';

test('winch cable keeps its fixed point and follows the exact moving trailer socket',()=>{
  const root=new T.Group(),cable=new T.Group();root.add(cable);cable.name='PW_WinchCable.001';
  const w=createM03WinchLine(T,root);assert.ok(w);
  const position=(p)=>{root.updateMatrixWorld(true);return new T.Vector3(...p).applyMatrix4(cable.matrixWorld);};
  for(const progress of [0,.5,1]){
    w.setProgress(progress);
    assert.ok(position(WINCH_ORIGIN).distanceTo(new T.Vector3(...WINCH_ORIGIN))<1e-8);
    assert.ok(position(TRAILER_SOCKET).distanceTo(new T.Vector3(TRAILER_SOCKET[0]-progress*TRAILER_DRAG,...TRAILER_SOCKET.slice(1)))<1e-8);
  }
});
test('all ten edits and moving groups export without changing the existing mission duration',()=>{
 const src=readFileSync(new URL('../art/m03-reconstruction/build_interchange.py',import.meta.url),'utf8');
 for(let i=1;i<=10;i++)assert.ok(src.includes('# '+String(i).padStart(2,'0')+' ·'),i);
 assert.ok(src.includes("S['echangeur_treuil_duree']=30"));
 const base=new URL('../dist/assets/m03-reconstruction/',import.meta.url);
 const manifest=JSON.parse(readFileSync(new URL('terminus.json',base)));
 const binary=readFileSync(new URL('echangeur.glb',base));
 const g=JSON.parse(binary.subarray(20,20+binary.readUInt32LE(12)));
 assert.equal(manifest.bundles.echangeur.bytes,binary.length);
 const names=g.nodes.map(o=>o.name||'');
 assert.ok(names.some(n=>/^PW_WinchCable(?:[._]\d+)?$/.test(n))&&names.includes('PW_InterTerrainVallon')&&names.includes('PW_InterTerrainHorizon'));
 for(const prefix of ['PW_Bretelle_','PW_Remorque_'])assert.ok(names.some(n=>n.startsWith(prefix)),prefix);
});
