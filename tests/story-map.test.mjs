import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {STORY_MAPS,STORY_ACTS,STORY_START_CHAPTERS} from '../dist/story-map-data.js';
import {buildCards,dotState,projector,cameraFor,swipeIntent,wheelIntent,keyIntent,step,defaultZone,isStartable} from '../dist/story-map-model.js';
import {prepareZoneStart,checkpointKey,zoneStartSupported} from '../dist/story-start.js';
import {buildMaps,render} from '../tools/build-story-map-data.mjs';
import {CHAPTER_ROUTES} from '../dist/hideout-state.js';

const memory=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m};};

test('the generated map data is current (node tools/build-story-map-data.mjs)',async()=>{
  const text=render(await buildMaps());
  assert.equal(readFileSync(new URL('../dist/story-map-data.js',import.meta.url),'utf8'),text);
});

test('twenty chapters, five acts, one aerial image per chapter at the same extent as the plan',()=>{
  assert.equal(STORY_MAPS.length,20);
  assert.deepEqual(STORY_ACTS.flatMap(a=>a.chapters),Array.from({length:20},(_,i)=>i+1));
  for(const map of STORY_MAPS){
    const file=new URL(`../dist/art/story-map/chapter-${String(map.n).padStart(2,'0')}.webp`,import.meta.url);
    assert.ok(existsSync(file),`image ${map.n}`);assert.ok(statSync(file).size>8e3&&statSync(file).size<400e3,`image size ${map.n}`);
    const buf=readFileSync(file),P=projector(map);
    // En-tête WebP : « RIFF….WEBP » puis VP8 (dimensions aux octets 26–29) ; on contrôle le rapport largeur/hauteur.
    assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WEBP');
    let w,h;const fmt=buf.toString('ascii',12,16);
    if(fmt==='VP8 '){w=buf.readUInt16LE(26)&0x3fff;h=buf.readUInt16LE(28)&0x3fff;}
    else if(fmt==='VP8X'){w=1+buf.readUIntLE(24,3);h=1+buf.readUIntLE(27,3);}
    else{const b=buf.readUInt32LE(21);w=1+(b&0x3fff);h=1+((b>>14)&0x3fff);}
    assert.ok(Math.abs(w/h-P.W/P.H)<.01,`aspect ${map.n}: image ${w}×${h} vs plan ${P.W}×${P.H}`);
  }
});

test('every dot is a real stage position inside the map, ordered along the chapter',()=>{
  for(const map of STORY_MAPS){
    assert.ok(map.d.length>=3,`chapter ${map.n} has zones`);
    let last=-1;
    for(const d of map.d){
      assert.ok(d.s>last&&d.e>=d.s,`order ${map.n}/${d.s}`);last=d.e;
      assert.ok(d.x>=map.b[0]&&d.x<=map.b[2]&&d.z>=map.b[1]&&d.z<=map.b[3],`${map.n}/${d.n} inside the map`);
      assert.ok(d.n&&d.g!==undefined);
    }
    assert.equal(map.d[0].s,0,`chapter ${map.n} starts at its first stage`);
  }
});

test('zone start exists exactly for chapters 9 to 20, with interaction ids matching the stages',()=>{
  assert.deepEqual(STORY_START_CHAPTERS,[9,10,11,12,13,14,15,16,17,18,19,20]);
  for(const map of STORY_MAPS){
    assert.equal(isStartable(map),map.n>=9);assert.equal(!!map.ids,map.n>=9);
    if(map.ids)for(const d of map.d)assert.ok(d.s<map.ids.length,`${map.n}/${d.n} resumable`);
    assert.ok(CHAPTER_ROUTES[map.n],`route ${map.n}`);
  }
});

test('prepareZoneStart writes the checkpoint each mission resumes from, and never outside chapters 9–20',()=>{
  const m12=STORY_MAPS[11],ids=m12.ids,zone=m12.d[5],st=memory();
  assert.equal(checkpointKey(13,'ghju'),'pink-wars-m13-checkpoint-v3-ghju');assert.equal(checkpointKey(12,'lylu'),'pink-wars-m12-checkpoint-v1-lylu');
  const r=prepareZoneStart({level:12,hero:'ghju',stage:zone.s,ids,storage:st});
  assert.deepEqual([r.resume,r.changed,r.reason],[true,true,'written']);
  const saved=JSON.parse(st.getItem(checkpointKey(12,'ghju')));
  assert.equal(saved.version,1);assert.equal(saved.stage,zone.s);assert.deepEqual(saved.done,ids.slice(0,zone.s));
  // Même étape : le point de contrôle réel est conservé (lectures, état).
  st.setItem(checkpointKey(12,'ghju'),JSON.stringify({...saved,reads:['x']}));
  assert.deepEqual(prepareZoneStart({level:12,hero:'ghju',stage:zone.s,ids,storage:st}),{resume:true,changed:false,reason:'same-stage'});
  assert.deepEqual(JSON.parse(st.getItem(checkpointKey(12,'ghju'))).reads,['x']);
  // Première zone : départ à zéro, sans reprise.
  assert.deepEqual(prepareZoneStart({level:12,hero:'ghju',stage:0,ids,storage:st}),{resume:false,changed:true,reason:'fresh'});
  assert.equal(st.getItem(checkpointKey(12,'ghju')),null);
  // Chapitres sans point de contrôle par étape : rien n'est écrit.
  for(const level of [1,2,3,4,5,6,7,8]){assert.equal(zoneStartSupported(level),false);assert.equal(prepareZoneStart({level,hero:'ghju',stage:2,ids:['a','b','c'],storage:st}).reason,'unsupported');}
  assert.equal(st.m.size,0);
  assert.equal(prepareZoneStart({level:12,hero:'ghju',stage:ids.length,ids,storage:st}).reason,'unsupported');
});

test('the checkpoint written by the map is accepted by the mission resume rule of chapters 9–20',()=>{
  for(const map of STORY_MAPS.filter(m=>m.n>=9)){
    const st=memory(),z=map.d[map.d.length-1];
    prepareZoneStart({level:map.n,hero:'ghju',stage:z.s,ids:map.ids,storage:st});
    const p=JSON.parse(st.getItem(checkpointKey(map.n,'ghju')));
    // Règle de reprise des missions : version 1, entier, stage < nombre d'interactions, done = préfixe des ids.
    assert.ok(p.version===1&&Number.isInteger(p.stage)&&p.stage>0&&p.stage<map.ids.length&&p.done.length===p.stage&&p.done.every((id,i)=>id===map.ids[i]),`chapter ${map.n}`);
  }
});

test('dot states follow the saved checkpoint stage and the completed flag',()=>{
  const map=STORY_MAPS[11],save={version:1,stage:map.d[2].s,done:[]};
  const states=map.d.map(d=>dotState(map,d,{chapterState:'checkpoint',save}));
  assert.deepEqual(states.slice(0,3),['completed','completed','checkpoint']);assert.ok(states.slice(3).every(s=>s==='unplayed'));
  assert.ok(map.d.every(d=>dotState(map,d,{chapterState:'completed'})==='completed'));
  assert.ok(map.d.every(d=>dotState(map,d,{})==='unplayed'));
  // Chapitre 2 : le point de contrôle nomme l'étape.
  const m2=STORY_MAPS[1],hit=m2.d[2],s2=m2.d.map(d=>dotState(m2,d,{chapterState:'checkpoint',save:{stage:hit.q[0]}}));
  assert.deepEqual(s2.slice(0,3),['completed','completed','checkpoint']);
  assert.equal(defaultZone(map,{chapterState:'checkpoint',save}),2);assert.equal(defaultZone(map,{chapterState:'unplayed',save:null}),0);
});

test('gestures: the dominant axis wins; left/right = chapter, up/down = zone',()=>{
  assert.equal(swipeIntent(-90,10),'chapter-next');assert.equal(swipeIntent(90,-10),'chapter-prev');
  assert.equal(swipeIntent(5,-80),'zone-next');assert.equal(swipeIntent(5,80),'zone-prev');
  assert.equal(swipeIntent(20,10),null,'too short');assert.equal(swipeIntent(60,55),null,'ambiguous diagonal');
  assert.equal(wheelIntent(0,90),'zone-next');assert.equal(wheelIntent(0,-90),'zone-prev');assert.equal(wheelIntent(90,0),'chapter-next');assert.equal(wheelIntent(0,90,{shift:true}),'chapter-next');
  assert.equal(keyIntent('ArrowLeft'),'chapter-prev');assert.equal(keyIntent('ArrowUp'),'zone-next');assert.equal(keyIntent('x'),null);
});

test('navigation order: prequel, chapters 01–20, epilogue; edges do not move; entering a chapter opens its checkpoint zone',()=>{
  const cards=buildCards();
  assert.equal(cards.length,22);assert.equal(cards[0].kind,'prequel');assert.equal(cards[21].kind,'epilogue');
  assert.deepEqual(cards.slice(1,21).map(c=>c.map.n),Array.from({length:20},(_,i)=>i+1));
  assert.equal(step(cards,{card:0,zone:0},'chapter-prev').moved,false);assert.equal(step(cards,{card:21,zone:0},'chapter-next').moved,false);
  const a=step(cards,{card:1,zone:0},'zone-next');assert.deepEqual([a.card,a.zone,a.moved],[1,1,true]);
  assert.equal(step(cards,{card:1,zone:0},'zone-prev').moved,false);
  const last=cards[1].map.d.length-1;assert.equal(step(cards,{card:1,zone:last},'zone-next').moved,false);
  const b=step(cards,{card:1,zone:3},'chapter-next',()=>2);assert.deepEqual([b.card,b.zone],[2,2]);
  assert.equal(step(cards,{card:0,zone:0},'zone-next').moved,false,'the prequel has a single page');
});

test('camera keeps the chosen dot in frame and the plan inside the view',()=>{
  for(const map of STORY_MAPS){
    const P=projector(map);
    for(const d of map.d){
      const c=cameraFor(map,P,d);
      assert.ok(c.s>=1&&c.s<=2.3,`${map.n} scale ${c.s}`);
      const x=P.X(d.x)*c.s+c.tx,y=P.Y(d.z)*c.s+c.ty;
      assert.ok(x>=-1&&x<=P.W+1&&y>=-1&&y<=P.H+1,`${map.n}/${d.n} visible`);
      assert.ok(c.tx<=0&&c.tx>=P.W-P.W*c.s-1e-6&&c.ty<=0&&c.ty>=P.H-P.H*c.s-1e-6);
    }
    assert.deepEqual(cameraFor(map,P,map.d[0],{zoom:false}),{s:1,tx:0,ty:0});
  }
});

test('the lobby launches a chosen zone through the story map, and the old chapter list is gone',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),entry=readFileSync(new URL('../dist/entry.js',import.meta.url),'utf8');
  assert.ok(html.includes('<section id="story-map"')&&!html.includes('id="story-chapters"')&&!html.includes('data-chapter="campaign9"'));
  assert.ok(html.includes('story-map.css'));
  assert.match(entry,/createStoryMap/);assert.match(entry,/prepareZoneStart/);assert.match(entry,/openMission\(startZone\.level,\{resume:zonePrep\.resume/);
});

