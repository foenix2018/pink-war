const KEY_AXIS = {
  w:'forward', z:'forward', s:'back',
  a:'left', q:'left', d:'right',
  ' ':'up', control:'down', shift:'boost',
};

export function installComparisonFlight({canvas,button,controls,touchControls,speed,position,direction,redraw,ready}) {
  const keys = new Set();
  const pad = {x:0,y:0};
  const stick = touchControls.querySelector('#flight-stick');
  let active = false, stickId = null, up = false, down = false, frameID = 0, previous = 0;

  function resetMovement() {
    keys.clear();
    pad.x = pad.y = 0;
    stickId = null;
    up = down = false;
    cancelAnimationFrame(frameID);
    frameID = previous = 0;
    stick.style.setProperty('--stick-x','0px');
    stick.style.setProperty('--stick-y','0px');
  }
  function setActive(value) {
    if (active === value) return;
    active = value;
    if (!active) resetMovement();
    button.setAttribute('aria-pressed',String(active));
    controls.hidden = !active;
    touchControls.hidden = !active;
    redraw();
  }
  function update(now) {
    frameID = 0;
    if (!active || !ready()) return;
    const dt = previous ? Math.min(.1,(now-previous)/1000) : 1/60;
    previous = now;
    const amount = (Number(speed.value)||12)*(keys.has('boost')?2.5:1)*dt;
    const forward = Number(keys.has('forward'))-Number(keys.has('back'))-pad.y;
    const side = Number(keys.has('right'))-Number(keys.has('left'))+pad.x;
    const height = Number(up||keys.has('up'))-Number(down||keys.has('down'));
    if (!forward && !side && !height) {previous=0;return;}
    const angle = direction();
    position.x += (-Math.sin(angle)*forward+Math.cos(angle)*side)*amount;
    position.y += height*amount;
    position.z += (-Math.cos(angle)*forward-Math.sin(angle)*side)*amount;
    redraw();
    frameID = requestAnimationFrame(update);
  }
  const start = () => {if (!frameID) frameID=requestAnimationFrame(update);};
  button.addEventListener('click',()=>{if(ready())setActive(!active);});
  window.addEventListener('blur',resetMovement);
  window.addEventListener('keydown',event=>{
    if (!active || event.target?.matches?.('input,select,textarea,[contenteditable]') || event.ctrlKey && event.key.toLowerCase()==='r') return;
    const axis = KEY_AXIS[event.key.toLowerCase()];
    if (!axis) return;
    event.preventDefault();
    keys.add(axis);
    start();
  });
  window.addEventListener('keyup',event=>keys.delete(KEY_AXIS[event.key.toLowerCase()]));
  canvas.addEventListener('wheel',event=>{
    if (!active) return;
    event.preventDefault();
    speed.value = String(Math.max(Number(speed.min),Math.min(Number(speed.max),Number(speed.value)-Math.sign(event.deltaY)*2)));
  },{passive:false});
  function moveStick(event) {
    const bounds = stick.getBoundingClientRect(),radius = bounds.width*.35;
    pad.x = (event.clientX-bounds.x-bounds.width*.5)/radius;
    pad.y = (event.clientY-bounds.y-bounds.height*.5)/radius;
    const magnitude = Math.max(1,Math.hypot(pad.x,pad.y));
    pad.x /= magnitude;
    pad.y /= magnitude;
    stick.style.setProperty('--stick-x',pad.x*radius+'px');
    stick.style.setProperty('--stick-y',pad.y*radius+'px');
    start();
  }
  stick.addEventListener('pointerdown',event=>{stickId=event.pointerId;stick.setPointerCapture(stickId);moveStick(event);});
  stick.addEventListener('pointermove',event=>{if(event.pointerId===stickId)moveStick(event);});
  stick.addEventListener('lostpointercapture',()=> {
    stickId=null;pad.x=pad.y=0;
    stick.style.setProperty('--stick-x','0px');
    stick.style.setProperty('--stick-y','0px');
  });
  for (const item of touchControls.querySelectorAll('[data-flight-height]')) {
    const isUp = item.dataset.flightHeight==='up';
    const hold = value => {if(isUp)up=value;else down=value;if(value)start();};
    item.addEventListener('pointerdown',event=>{item.setPointerCapture(event.pointerId);hold(true);});
    item.addEventListener('lostpointercapture',()=>hold(false));
  }
  return {active:()=>active,stop:()=>setActive(false)};
}
