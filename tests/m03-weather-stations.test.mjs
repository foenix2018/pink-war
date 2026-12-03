import test from 'node:test';
import assert from 'node:assert/strict';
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
    assert.ok(Math.abs(it.x-h.x)>h.hx||Math.abs(it.z-h.z)>h.hz);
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
    assert.deepEqual(labels[0],[s.title,s.detail]);
    assert.ok(unit.children.length<=8);
    const display=unit.children.find(o=>o.name==='Papier sous vitrage'||o.name.startsWith('Écran intégré'));
    assert.ok(display && display.position.z<s.depth/2&&led[2]>display.position.z);
    const pane=unit.children.find(o=>o.material.transparent);
    assert.equal(Boolean(pane),s.kind==='paper');
    if(pane)assert.ok(pane.position.z>display.position.z);
  }
});
