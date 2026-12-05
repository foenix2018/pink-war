import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {sectorObstacles,sectorTraversal} from '../dist/m03-sector.js';
import {createM03Mission} from '../dist/m03-mission.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M03_WEATHER_STATIONS, m03WeatherStationHull, createM03WeatherStation} from '../dist/m03-weather-stations.js';
import {AREAS, INTERACTIONS, extraObstacles} from '../dist/m03-layout.js';

test('five exposed records get weatherproof fittings and both indoor computers stay indoors', () => {
  const ids = ['relais','regulation','doc-couvre-feu','doc-ravel','doc-stabilisation'];
  assert.deepEqual(Object.keys(M03_WEATHER_STATIONS),ids);
  for (const id of ids) {
    const it=INTERACTIONS.find(i=>i.id===id);
    assert.ok(it?.log);
    assert.equal(AREAS.some(a=>a.roof&&it.x>=a.x1&&it.x<=a.x2&&it.z>=a.z1&&it.z<=a.z2),false,id);
  }
  for(const id of ['dossier','manifeste','doc-carnet','doc-atelier']){
    assert.equal(m03WeatherStationHull(INTERACTIONS.find(i=>i.id===id)),null);
  }
});

test('stations have physical bounds behind their original use point, including elevated A3 and freight booth', () => {
  const colliders=extraObstacles().filter(o=>o.kind==='weather-station');
  assert.equal(colliders.length,5);
  for(const h of colliders){
    const it=INTERACTIONS.find(i=>i.id===h.device);
    const station=M03_WEATHER_STATIONS[it.id],dx=Math.sin(station.yaw),dz=Math.cos(station.yaw);
    const gap=(it.x-h.x)*dx+(it.z-h.z)*dz-station.depth/2;
    assert.ok(Math.abs(gap-.54)<1e-8, [it.id,gap]);
    assert.ok(h.blocksInteraction);
    assert.ok(Math.abs(h.x-(it.stationAnchor.x-station.inset*dx))<1e-8);
    assert.ok(Math.abs(h.z-(it.stationAnchor.z-station.inset*dz))<1e-8);
    assert.ok(h.y>=it.y && h.height>0);
    assert.ok(it.radius>Math.hypot(h.hx,h.hz));
  }
  assert.equal(colliders.find(h=>h.device==='relais').y,5.06);
  const booth=colliders.find(h=>h.device==='regulation');
  assert.ok(booth.x>89 && booth.x+booth.hx<90 && booth.hz>booth.hx);
});

test('enclosures batch by material and recess the display behind their protective rim', () => {
  const M=Object.fromEntries(['galva','dark','white','yellow'].map(k=>[k,new T.MeshStandardMaterial()]));
  for(const it of INTERACTIONS.filter(i=>M03_WEATHER_STATIONS[i.id])){
    const labels=[], s=M03_WEATHER_STATIONS[it.id];
    const {unit,led}=createM03WeatherStation(T,it,{M,signTex:(label)=>{labels.push(label);return new T.Texture();}});
    assert.equal(unit.rotation.y,s.yaw);
    const hull=m03WeatherStationHull(it);
    assert.ok(Math.abs(it.x+unit.position.x-hull.x)<1e-8);
    assert.ok(Math.abs(it.z+unit.position.z-hull.z)<1e-8);
    assert.deepEqual(labels[0],[s.title,s.detail]);
    assert.ok(unit.children.length<=8);
    const display=unit.children.find(o=>o.name==='Papier sous vitrage'||o.name.startsWith('Écran intégré'));
    assert.ok(display && display.position.z<s.depth/2&&led[2]>display.position.z);
    const pane=unit.children.find(o=>o.material.transparent);
    assert.equal(Boolean(pane),s.kind==='paper');
    if(pane)assert.ok(pane.position.z>display.position.z);
  }
});

test('the three exposed documents can be approached on foot and cannot be read through their back',()=>{
  const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
  const base=sectorObstacles(meta),traversal=sectorTraversal(meta);
  for(const id of ['doc-couvre-feu','doc-ravel','doc-stabilisation']){
    const it=INTERACTIONS.find(i=>i.id===id),h=m03WeatherStationHull(it),s=M03_WEATHER_STATIONS[id];
    const game=new ArenaGame(base,()=>.5,traversal,'ghju'),mission=createM03Mission({game,characterId:'ghju',base});
    mission.start();
    game.state='playing';
    const dx=Math.sin(s.yaw),dz=Math.cos(s.yaw);
    const at=(x,z)=>Object.assign(game.player,{x,z,elevation:it.y,grounded:true,verticalSpeed:0});
    at(h.x-dx*.95,h.z-dz*.95);
    assert.ok(Math.hypot(game.player.x-it.x,game.player.z-it.z)<it.radius,id+' within nominal range');
    assert.notEqual(mission.nearInteraction()?.id,id,id+' impermeable back');
    at(it.x+dx*2.7,it.z+dz*2.7);
    for(let i=0;i<30&&mission.nearInteraction()?.id!==id;i++){
      game.step(1/60,{x:0,z:-1,yaw:s.yaw,moveYaw:s.yaw});
    }
    assert.equal(mission.nearInteraction()?.id,id,id+' prompt reached on foot');
    assert.equal(mission.interact()?.log,it.log);
    assert.ok(mission.reads.includes(it.log));
  }
});
