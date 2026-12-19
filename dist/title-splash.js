// Display exactly the chosen responsive home poster, including baked title and both heroes.
export async function showTitleSplash(){
 const q=new URLSearchParams(location.search);
 if(q.get('screen')==='chapters'||['mode','autostart','resume','vr','skipSplash'].some(k=>q.has(k)))return;
 const key='pw-title-accueil-2026';
 try{if(sessionStorage.getItem(key)==='1')return;}catch{}
 const home=document.getElementById('welcome-art'),img=home?.querySelector('img');
 if(!img)return;
 // The browser has already chosen the proper source. Do not warm the other orientation.
 const ready=await Promise.race([
  img.decode().then(()=>true,()=>false),
  new Promise(resolve=>setTimeout(()=>resolve(false),2500)),
 ]);
 if(!ready)return;
 const d=document.createElement('dialog');d.id='pw-title-splash';
 d.setAttribute('aria-label','Pink Wars — Les Héritiers du Silence');
 const copy=home.cloneNode(true);copy.removeAttribute('id');
 const button=document.createElement('button');button.type='button';button.id='pw-title-start';
 button.textContent='Commencer';button.setAttribute('aria-label','Commencer Pink Wars');
 d.append(copy,button);document.body.append(d);
 if(typeof d.showModal!=='function'){d.remove();return;}
 return new Promise(resolve=>{
  let finished=false,frame=0,neutral=false;
  const finish=()=>{
   if(finished)return;finished=true;cancelAnimationFrame(frame);d.remove();
   try{sessionStorage.setItem(key,'1');}catch{}
   resolve();
  };
  button.addEventListener('click',finish);
  d.addEventListener('cancel',e=>{e.preventDefault();finish();});
  d.addEventListener('close',finish);
  try{d.showModal();}catch{finish();return;}
  const poll=()=>{
   const pressed=Array.from(navigator.getGamepads?.()||[]).some(p=>p?.buttons[0]?.pressed);
   if(!pressed)neutral=true;
   if(neutral&&pressed){finish();return;}
   frame=requestAnimationFrame(poll);
  };
  frame=requestAnimationFrame(poll);
 });
}
