import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {roomCraft,packRoomMeshes} from '../dist/m09-room-craft.js';
test('grouping retains room-scoped bounds and a separate emissive material',()=>{
 const root=new T.Group(),pass=roomCraft(T,root,'rooms',{span:20}),a=pass.mk('one',[4,2,7],Math.PI/2),b=pass.mk('two',[-25,3,7]);
 a.box([0,2,1],[.6,1,.2],0x8899bb);
 a.box([1,0,0],[.4,.4,.4],0xddfffb,{on:true});
 b.cyl([0,0,0],[.11,.16,.3],0x233349);
 const stats=pass.finish();assert.deepEqual(stats.sites,['one','two']);assert.equal(stats.drawCalls,3);assert.equal(root.children[0].children[1].material.isMeshBasicMaterial,true);
 for(const child of root.children[0].children){const g=child.geometry;assert.equal(g.attributes.color.count,g.attributes.position.count);assert.ok(g.boundingSphere.radius<1.6);}
 stats.dispose();assert.equal(root.children.length,0);
});
test('existing local groups retain yaw and component translations after merging',()=>{
 const root=new T.Group(),group=new T.Group(),room=new T.Group();
 root.add(group);group.add(room);room.position.set(6,0,-2);room.rotation.y=Math.PI/2;
 const front=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xbbaadd}));front.position.z=2;room.add(front);
 root.updateWorldMatrix(true,true);const original=new T.Box3().setFromObject(front);
 const stats=packRoomMeshes(T,group,{one:room});assert.equal(stats.drawCalls,1);
 const packed=new T.Box3().setFromObject(root);
 assert.ok(packed.min.distanceTo(original.min)<1e-5);assert.ok(packed.max.distanceTo(original.max)<1e-5);
});
