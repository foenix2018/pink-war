// Fly through the playable M02 scene with mission simulation paused.
const sectors = [
  ['Vue aérienne', [95,105,135], [0,0,0]],
  ['Marché des Épars', [5.3,1.82,86.7], [8.55,1.26,84.1]],
  ['Dispensaire', [23.65,1.86,85.25], [24.92,1.05,82.15]],
  ['Local radio', [32.3,1.86,89.15], [29,1,87.6]],
  ['Conteneur C-3', [31.15,1.95,-88.15], [34.95,1.27,-85.15]],
  ['Pupitre du quai', [41.4,1.78,-85.35], [44.55,1.02,-84.6]],
];

export function mountM02Inspection({view, renderer, chapter=2, waypoints=sectors}) {
  const canvas = renderer.domElement;
  const panel = document.createElement('aside');
  panel.id = 'm02-inspection';
  panel.setAttribute('aria-label', `Inspection du niveau ${chapter}`);
  panel.innerHTML = `
    <style>
      #m02-inspection {color:#ebedf1;font:14px system-ui;isolation:isolate;position:fixed;inset:0;pointer-events:none;z-index:100}
      #m02-inspection header {display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px;max-width:max-content;background:#141923ed;border:1px solid #576173;border-radius:8px;margin:max(10px,env(safe-area-inset-top)) 10px 0}
      #m02-inspection select,#m02-inspection button,#m02-inspection a {background:#212935;border:1px solid #69788a;color:#fff;border-radius:5px;font:inherit;padding:5px 8px;pointer-events:auto}
      #m02-inspection input {pointer-events:auto;width:90px;vertical-align:middle;accent-color:#e35a94}
      #m02-inspection .m02-drone-mobile {display:none;position:absolute;inset:auto 12px max(14px,env(safe-area-inset-bottom)) 12px;justify-content:space-between;align-items:end}
      #m02-inspection .m02-drone-mobile button {touch-action:none;font-size:16px;min-width:76px;margin:4px 0;display:block}
      #m02-inspection .m02-drone-stick {pointer-events:auto;touch-action:none;width:104px;height:104px;border:1px solid #69788a;border-radius:50%;background:#151a27cc;display:grid;place-items:center}
      #m02-inspection .m02-drone-stick span {pointer-events:none;width:38px;height:38px;background:#d66b99bb;border-radius:50%}
      @media (pointer:coarse) {#m02-inspection .m02-drone-mobile{display:flex}}
    </style>
    <header>
      <select aria-label="Secteur du niveau ${chapter}"></select>
      <label>Vitesse <input type="range" min="2" max="28" step="2" value="6"></label>
      <button type="button" class="m02-drone-capture">Capture</button>
      <a>Jouer</a>
      <output aria-live="polite"></output>
    </header>
    <div class="m02-drone-mobile">
      <div class="m02-drone-stick" aria-label="Déplacement tactile"><span></span></div>
      <div><button type="button" data-lift="up">Monter</button><button type="button" data-lift="down">Descendre</button></div>
    </div>`;
  document.body.append(panel);
  for (const id of ['pwMission','pwSettings']) document.getElementById(id)?.style.setProperty('display','none');
  const play = new URL(location.href);
  play.searchParams.delete('drone');
  panel.querySelector('a').href = play.href;
  const sector = panel.querySelector('select'), speed = panel.querySelector('input');
  const state = panel.querySelector('output');
  const keys = new Set(), touch = {x:0,z:0,up:0,down:0};
  let yaw = 0, pitch = 0, drag = null, capture = false;

  function pose(index) {
    const [,eye,look] = waypoints[index];
    view.rotation.order = 'YXZ';
    view.position.set(...eye);
    view.lookAt(...look);
    yaw = view.rotation.y;
    pitch = view.rotation.x;
  }
  waypoints.forEach(([label],index) => sector.add(new Option(label,index)));
  sector.value = '0';
  sector.onchange = () => pose(Number(sector.value));
  pose(0);
  const pressed = (...codes) => codes.some(code=>keys.has(code)) ? 1 : 0;
  window.addEventListener('keydown',e=>{
    if (panel.contains(e.target) || !/^(?:Key[ZQSDWA]|Arrow(?:Up|Down|Left|Right)|Space|Control(?:Left|Right)|Shift(?:Left|Right))$/.test(e.code)) return;
    e.preventDefault();
    keys.add(e.code);
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>keys.clear());
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    speed.value = String(Number(speed.value)-Math.sign(e.deltaY)*2);
  },{passive:false});
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown',e=>{
    if (drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
    canvas.setPointerCapture(e.pointerId);
    drag = e;
  });
  canvas.addEventListener('pointermove',e=>{
    if (drag?.pointerId !== e.pointerId) return;
    yaw -= (e.clientX-drag.clientX)*.004;
    pitch = Math.max(-1.55,Math.min(1.55,pitch-(e.clientY-drag.clientY)*.004));
    drag = e;
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});

  const stick = panel.querySelector('.m02-drone-stick');
  function readStick(e) {
    const bounds = stick.getBoundingClientRect();
    const x = (2*(e.clientX-bounds.left)/bounds.width)-1, y = (2*(e.clientY-bounds.top)/bounds.height)-1;
    const length = Math.max(1,Math.hypot(x,y));
    touch.x = x/length;
    touch.z = -y/length;
    stick.firstElementChild.style.transform = `translate(${touch.x*30}px,${-touch.z*30}px)`;
  }
  stick.onpointerdown = e=>{stick.setPointerCapture(e.pointerId);readStick(e);};
  stick.onpointermove = e=>{if(stick.hasPointerCapture(e.pointerId))readStick(e);};
  stick.onlostpointercapture = ()=>{touch.x=touch.z=0;stick.firstElementChild.style.transform='';};
  for (const button of panel.querySelectorAll('[data-lift]')) {
    const direction = button.dataset.lift;
    button.onpointerdown = e=>{button.setPointerCapture(e.pointerId);touch[direction]=1;};
    button.onlostpointercapture = ()=>{touch[direction]=0;};
  }
  panel.querySelector('.m02-drone-capture').onclick = ()=>{capture=true;state.textContent='Capture en cours';};
  return {
    update(dt) {
      const x = touch.x + pressed('KeyD','ArrowRight') - pressed('KeyQ','KeyA','ArrowLeft');
      const z = touch.z + pressed('KeyZ','KeyW','ArrowUp') - pressed('KeyS','ArrowDown');
      const y = touch.up - touch.down + pressed('Space') - pressed('ControlLeft','ControlRight');
      const distance = Number(speed.value)*dt*(pressed('ShiftLeft','ShiftRight')?2.5:1)/Math.max(1,Math.hypot(x,z));
      view.position.x += (x*Math.cos(yaw)-z*Math.sin(yaw))*distance;
      view.position.z -= (x*Math.sin(yaw)+z*Math.cos(yaw))*distance;
      view.position.y += y*distance;
      view.rotation.set(pitch,yaw,0,'YXZ');
    },
    afterRender() {
      if (!capture) return;
      capture = false;
      try {
        canvas.toBlob(blob=>{
          if(!blob){state.textContent='Capture indisponible';return;}
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'pink-wars-m'+String(chapter).padStart(2,'0')+'.png';
          link.click();
          setTimeout(()=>URL.revokeObjectURL(url),2000);
          state.textContent='Capture enregistrée';
        });
      } catch {
        state.textContent='Capture indisponible dans ce mode de rendu';
      }
    },
  };
}
