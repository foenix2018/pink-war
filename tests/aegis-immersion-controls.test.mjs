import test from 'node:test';
import assert from 'node:assert/strict';
import {REFUGE_STATIONS,extendRefugeLayout,REFUGE_HEIGHTS} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {loungeTVMenu,robotWorkshopMenu} from '../dist/hideout-immersion-controls.js';
import {stationMenu} from '../dist/planque-vr-stations.js';

test('displays and robot requests have real navigable stations at different refuge levels',()=>{
 const from={x:-18.7,z:31,elevation:-4.6};
 const rooms=[{id:'atelier',y:0,bounds:[5,-4,12,4]}];
 const layout={stations:[],rooms,colliders:[],doors:[]};
 extendRefugeLayout(layout);
 const nav=createHideoutNavigation(layout);
 const tv=REFUGE_STATIONS.find(s=>s.id==='lounge-tv'),bot=REFUGE_STATIONS.find(s=>s.id==='robots');
 assert.ok(nav.inRoom({...tv},'lounge'));
 assert.equal(nav.inRoom({...tv,elevation:0},'lounge'),false);
 assert.ok(nav.inRoom(bot,'atelier'));
 assert.equal(bot.elevation,REFUGE_HEIGHTS[0]);
 assert.ok(nav.free(tv.x,tv.z,tv.elevation));
 assert.ok(nav.path(from,tv)?.length);
 assert.ok(nav.path(tv,bot)?.length);
});
test('TV and robotics actions are consistent in the screen and WebXR menus',()=>{
 const seen=[],tv={snapshot:()=>({powered:seen.includes('power'),title:'Météo de Vesper'})};
 const media=()=>loungeTVMenu(tv,{power:()=>seen.push('power'),channel:()=>seen.push('channel'),watch:()=>seen.push('watch')});
 assert.equal(media().buttons[1].disabled,true);media().buttons[0].onSelect();
 assert.equal(media().buttons[1].disabled,false);media().buttons[1].onSelect();
 assert.ok(media().body[0].includes('Météo'));
 const phase={'gab-1':'docked','car-14':'standby'},robotics=()=>robotWorkshopMenu({status:id=>({phase:phase[id]})},{request:id=>seen.push(id),recall:id=>{seen.push('retour-'+id);phase[id]='standby';},watch(){}});
 const vr=stationMenu('robots',{roomStationModel:robotics});
 assert.equal(vr.buttons[1].disabled,true);vr.buttons[0].onSelect();
 assert.equal(robotics().buttons[1].disabled,false);robotics().buttons[1].onSelect();
 assert.deepEqual(seen,['power','channel','retour-gab-1','car-14']);
});
