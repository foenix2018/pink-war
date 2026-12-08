import {countdownText} from './event-countdown.js';

const path=[
 'M4 1h16l3 3-3 3H4L1 4Z','M21 7l3-3 3 3v12l-3 3-3-3Z',
 'M21 24l3-3 3 3v12l-3 3-3-3Z','M4 36h16l3 3-3 3H4l-3-3Z',
 'M0 24l3-3 3 3v12l-3 3-3-3Z','M0 7l3-3 3 3v12l-3 3-3-3Z',
 'M5 18h14l3 3-3 3H5l-3-3Z'
];
const masks=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f];
const state=new WeakMap();

// Pure shapes rather than a font dependency: clear LCD numerals on every device.
export function segmentGlyphs(time){
 let x=0,off='',on='';
 for(const digit of time){
  if(digit===':'){on+=`<path d="M${x+4} 13h5v5h-5z M${x+4} 25h5v5h-5z"/>`;x+=16;continue;}
  const mask=masks[Number(digit)];if(mask===undefined)continue;
  for(let i=0;i<7;i++){
   const markup=`<path transform="translate(${x} 0)" d="${path[i]}"/>`;
   if(mask&(1<<i))on+=markup;else off+=markup;
  }
  x+=33;
 }
 return `<svg aria-hidden="true" focusable="false" viewBox="0 0 ${Math.max(1,x-6)} 43"><g opacity=".11">${off}</g><g>${on}</g></svg>`;
}

function mount(panel){
 const doc=panel.ownerDocument;
 if(!doc.head.querySelector('link[data-mission-countdown]')){
  const sheet=doc.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('./mission-countdown.css?v=compass-clearance-1',import.meta.url).href;sheet.dataset.missionCountdown='';doc.head.append(sheet);
 }
 panel.dataset.missionCountdown='';
 panel.setAttribute('role','timer');panel.setAttribute('aria-live','off');
 const label=doc.createElement('div'),digits=doc.createElement('div');
 label.className='pw-mission-clock-label';digits.className='pw-mission-clock-digits';
 panel.replaceChildren(label,digits);
 const s={label,digits,key:null,text:'',title:null,danger:null,ended:null,lastNow:null};
 state.set(panel,s);return s;
}

// Read only the mission's simulation time and objective state. No independent
// clock or objective mutations. A confirmed finish shows zero briefly, a
// canceled/reset objective vanishes, and a defense may stay at zero until clear.
export function missionCountdown(panel,active,{now=0,complete,reset=false}={}){
 if(!panel)return;
 const s=state.get(panel)??(active?mount(panel):null);if(!s)return;
 if(reset||s.lastNow!==null&&now<s.lastNow){s.key=null;s.ended=null;}
 s.lastNow=now;
 if(reset){panel.hidden=true;return;}
 if(!active&&s.key!==null&&s.ended===null){
  if(complete?.(s.key))s.ended={until:now+.66,title:s.title,danger:s.danger};
  s.key=null;
 }
 if(active){s.key=active.key;s.ended=null;}
 const row=active||(s.ended&&now<s.ended.until?{...s.ended,remaining:0}:null);
 panel.hidden=!row;
 if(!row){s.ended=null;return;}
 const title=row.title||'OBJECTIF',text=countdownText(row.remaining),danger=!!row.danger;
 if(s.title!==title){s.title=title;s.label.textContent=title;}
 if(s.danger!==danger){s.danger=danger;panel.classList.toggle('danger',danger);}
 if(s.text!==text){s.text=text;s.digits.innerHTML=segmentGlyphs(text);s.digits.dataset.remaining=text;}
 const spoken=title+' : '+text;
 if(panel.getAttribute('aria-label')!==spoken)panel.setAttribute('aria-label',spoken);
}

export function createMissionCountdown(doc){
 const node=doc.createElement('div');node.className='pw-hold';node.hidden=true;doc.body.append(node);return node;
}
