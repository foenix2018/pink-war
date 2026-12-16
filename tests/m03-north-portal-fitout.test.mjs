import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {portalSideProps,portalGalleryLights} from '../dist/m03-north-portal.js';
import {sectorObstacles} from '../dist/m03-reconstruction-sector.js';

test('detailed side equipment is collidable only when its visual asset is available, away from moving trains',()=>{
 const off=sectorObstacles({bundles:{}}),on=sectorObstacles({bundles:{},northPortal:true});
 assert.equal(on.length-off.length,3);
 assert.ok(portalSideProps.every(p=>p.x+p.hx < -13.1 || p.x-p.hx > 6.1));
 assert.equal(portalGalleryLights.length,4);
 assert.ok(portalGalleryLights.every(l=>l.position[2]<-226&&l.position[1]>3.5));
});

test('ten refinements and three distinct finishes fit within the pre-existing network budget',()=>{
 const src=readFileSync(new URL('../art/m03-reconstruction/build_perimeter.py',import.meta.url),'utf8');
 for(let i=1;i<=10;i++)assert.ok(src.includes('# '+String(i).padStart(2,'0')+' ·'),i);
 const b=readFileSync(new URL('../dist/assets/m03-reconstruction/perimetre.glb',import.meta.url));
 assert.ok(b.length<430000);
 const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 for(const name of ['Portail / dalle de service grise','Portail / lentille diffuse','Portail / balise ambre'])assert.ok(g.materials.some(m=>m.name===name),name);
});

test('actual north service-strip material receives its own non-repeating UVs at boot',async()=>{
 const T=await import('../dist/vendor/three.module.min.js');
 const {finishM03NorthPortal}=await import('../dist/m03-north-portal.js');
 const root=new T.Group(),nord=new T.Group();nord.name='Vesper / soutènement / Nord.Portail / piste';
 const surface=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({name:'Portail / dalle de service grise'}));
 const pad=new T.Texture();
 nord.add(surface);root.add(nord);
 finishM03NorthPortal(root,{pad},null);
 assert.ok(surface.geometry.hasAttribute('uv1'));assert.equal(surface.material.map,pad);
});
