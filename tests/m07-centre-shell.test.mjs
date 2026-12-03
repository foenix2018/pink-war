import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCentreShell,centreOpenings} from '../dist/m07-centre-shell.js';
import {archiveSolids,MEDICAL_ARCHIVE,MEDICAL_BAY} from '../dist/m07-medical-bay-spec.js';

const make=(kind,x1,x2,z1,z2,h,entryX)=>{
 const parts=[],colliders=[],materials=Object.fromEntries(['concrete','metal','dark','pink','moss','rust','brokenGlass'].map(n=>[n,new T.MeshBasicMaterial()]));
 const slab=(w,h,d,x,z,y,mat)=>{const a=new T.Mesh(new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),mat);parts.push(a);return a;};
 buildCentreShell(T,{parts,materials,slab,colliders,ground:3.8,low:true,x1,x2,z1,z2,h,kind,solids:archiveSolids(),entryX});
 const ray=(point,direction)=>new T.Raycaster(new T.Vector3(...point),new T.Vector3(...direction)).intersectObjects(parts)[0]?.point;
 return {parts,colliders,ray};
};

test('centre glazing is recessed behind an opening in masonry on all four sides',()=>{
 const {ray,colliders}=make('main',34,66,-42,-20,8.2,50);
 const q=centreOpenings({width:32,height:7.8,kind:'main',isFront:true}).holes[0];
 const d=centreOpenings({width:22,height:7.8,kind:'main',isFront:false}).holes[0];
 const y=q.y+3.8+.79;
 assert.ok(ray([50+q.x-.32,y,-17],[0,0,-1]).z< -20.25);
 assert.ok(ray([50-q.x+.32,y,-45],[0,0,1]).z> -41.75);
 assert.ok(ray([69,y,-31-d.x+.32],[-1,0,0]).x<65.75);
 assert.ok(ray([31,y,-31+d.x-.32],[1,0,0]).x>34.25);
 assert.ok(Math.abs(ray([43.1,7.2,-17],[0,0,-1]).z+20)<.001);
 assert.deepEqual(colliders,[{x:50,z:-31,hx:16.35,hz:11.35,ry:0,top:3.8-.4+8.2}]);
});

test('the playable annex opening stays clear and the three original collision volumes remain',()=>{
 const {x1,x2,z1,z2,h}=MEDICAL_ARCHIVE, y=3.8;
 const {colliders,ray}=make('archive',x1,x2,z1,z2,h,MEDICAL_BAY.entrance);
 assert.deepEqual(colliders,archiveSolids().map(([a,b,c,e])=>({x:(a+b)*.5,z:(c+e)*.5,hx:(b-a)*.5+.35,hz:(e-c)*.5+.35,ry:0,top:y-.4+h})));
 assert.ok(ray([75,y+1.6,-5],[0,0,-1]).z< -13.49);
 assert.ok(Math.abs(ray([71.5,y+1.6,-5],[0,0,-1]).z+8)<.001);
 const headers=centreOpenings({width:14,height:5.2,kind:'archive',isFront:true});
 assert.equal(headers.entry.w,5.64);
 assert.ok(headers.holes.length===4&&headers.holes.every(q=>q.y>4.39&&q.y+q.h<5.2));
});

test('technical louvres are inset and never use the infirmary’s glazing',()=>{
 const {ray}=make('servers',68,82,-42,-24,6.6,75);
 const q=centreOpenings({width:14,height:6.2,kind:'servers',isFront:true}).holes.find(q=>q.y<2);
 assert.equal(q.variant,'vent');
 const p=ray([75+q.x,3.8+q.y+.12,-22],[0,0,-1]);
 assert.ok(p.z< -24.07);
 assert.equal(centreOpenings({width:10,height:3.8,kind:'store',isFront:true}).holes.length,0);
});
