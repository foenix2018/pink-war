import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createSceneCeilingProbe,clipAscent} from '../dist/player-ceiling.js';

// Plafond bosselé de 12 800 triangles (maillage « gros » → grille de triangles) + une dalle plate inclinée.
function scene(){
  const s=new T.Scene(),n=80,g=new T.PlaneGeometry(40,40,n,n);g.rotateX(Math.PI/2);          // plan horizontal, normales vers -y
  const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,4+Math.sin(p.getX(i)*.9)*.35+Math.cos(p.getZ(i)*.7)*.3);
  g.computeVertexNormals();
  const big=new T.Mesh(g,new T.MeshBasicMaterial());big.position.set(3,0,-5);big.rotation.y=.4;s.add(big);
  const slab=new T.Mesh(new T.BoxGeometry(6,.3,6),new T.MeshBasicMaterial());slab.position.set(-8,2.2,4);slab.rotation.z=.2;s.add(slab);
  s.updateMatrixWorld(true);return {s,big,slab};
}
// Référence : rayon vertical Three.js sur tous les maillages, mêmes filtres que la sonde.
function brute(s,x,z,lo,hi){
  const ray=new T.Raycaster(new T.Vector3(x,lo,z),new T.Vector3(0,1,0),0,hi-lo+1e-6),nm=new T.Matrix3(),nrm=new T.Vector3();
  let nearest=hi,found=false;
  s.traverse(o=>{if(!o.isMesh)return;const m=o.material.clone();m.side=T.DoubleSide;const probe=new T.Mesh(o.geometry,m);probe.matrixWorld.copy(o.matrixWorld);probe.matrixAutoUpdate=false;
    const hits=[];probe.raycast(ray,hits);nm.getNormalMatrix(o.matrixWorld);
    for(const h of hits){if(h.point.y>nearest||!h.face||Math.abs(nrm.copy(h.face.normal).applyNormalMatrix(nm).y)<.28)continue;nearest=h.point.y;found=true;}});
  return found?nearest:Infinity;
}

test('la grille de triangles donne le même plafond que le rayon Three.js sur tout le maillage',()=>{
  const {s}=scene(),probe=createSceneCeilingProbe(T,s);let compared=0,hits=0;
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<600;i++){
    const x=-22+rnd()*44,z=-24+rnd()*44,lo=1+rnd()*3.4,hi=lo+.15+rnd()*1.6;
    const a=probe(x,z,lo,hi,0),b=brute(s,x,z,lo,hi);compared++;
    // la sonde teste 5 points de tête ; avec r = 0 ils se confondent : résultat identique au rayon unique
    if(Number.isFinite(b))hits++;
    assert.ok(a===b||Math.abs(a-b)<1e-6,`écart en (${x.toFixed(2)}, ${z.toFixed(2)}) lo ${lo.toFixed(2)} : grille ${a} · rayon ${b}`);
  }
  assert.ok(hits>40&&hits<compared,'le jeu d\u2019essai contient des touches et des vides : '+hits);
});

test('la matrice d\u2019un maillage change : la grille est reconstruite',()=>{
  const {s,big}=scene(),probe=createSceneCeilingProbe(T,s);
  const before=probe(3,-5,2,6,0);assert.ok(Number.isFinite(before));
  big.position.y=-10;big.updateMatrixWorld(true);probe.invalidate();
  assert.equal(probe(3,-5,2,6,0),Infinity,'le plafond a quitté la zone');
  assert.ok(Math.abs(probe(3,-5,-8,-4,0)-(before-10))<1e-6,'il est retrouvé à sa nouvelle hauteur');
});

test('clipAscent s\u2019arrête sous un plafond bosselé',()=>{
  const {s}=scene(),probe=createSceneCeilingProbe(T,s);
  const top=brute(s,3,-5,.5+1.8,4.5+1.8);
  const y=clipAscent(.5,4.2,{x:3,z:-5,bodyHeight:1.8,radius:0,probe});
  assert.ok(Number.isFinite(top)&&y<=top-1.8+1e-6,'la tête reste sous le plafond : '+y.toFixed(3)+' / '+(top-1.8).toFixed(3));
});

test('sur un gros maillage la grille est nettement plus rapide que le test de tous les triangles',()=>{
  const {s}=scene(),probe=createSceneCeilingProbe(T,s);probe(0,0,2,5,0);      // construit la grille
  const pts=Array.from({length:400},(_,i)=>[-20+(i*7919%4000)/100,-22+(i*104729%4400)/100]);
  let t0=performance.now();for(const [x,z] of pts)probe(x,z,3.2,4.6,.25);const fast=performance.now()-t0;
  t0=performance.now();for(const [x,z] of pts)for(const [a,b] of [[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25]])brute(s,x+a,z+b,3.2,4.6);const slow=performance.now()-t0;
  assert.ok(fast*5<slow,`grille ${fast.toFixed(1)} ms · tous les triangles ${slow.toFixed(1)} ms`);
});
