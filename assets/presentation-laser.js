(()=>{'use strict';
 const stage=document.getElementById('slide-stage');if(!stage)return;
 const tools=document.createElement('div');tools.className='laser-tools';tools.setAttribute('aria-label','Penunjuk presentasi');
 const button=document.createElement('button');button.type='button';button.textContent='Laser (L)';button.setAttribute('aria-label','Aktifkan penunjuk laser');button.setAttribute('aria-pressed','false');tools.append(button);
 const exit=document.createElement('button');exit.type='button';exit.textContent='Keluar (Esc)';exit.setAttribute('aria-label','Keluar dari layar penuh');tools.append(exit);stage.append(tools);
 const dot=document.createElement('span');dot.className='laser-dot';dot.setAttribute('aria-hidden','true');dot.hidden=true;stage.append(dot);let on=false;
 function enable(v){on=v;document.body.classList.toggle('laser-enabled',on);button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Nonaktifkan penunjuk laser':'Aktifkan penunjuk laser');if(!on)dot.hidden=true;}
 button.addEventListener('click',()=>enable(!on));exit.addEventListener('click',()=>document.getElementById('fullscreen-btn')?.click());
 stage.addEventListener('pointermove',e=>{if(!on||!document.body.classList.contains('slideshow-mode'))return;dot.hidden=Boolean(e.target.closest('.laser-tools'));dot.style.left=e.clientX+'px';dot.style.top=e.clientY+'px';});stage.addEventListener('pointerleave',()=>dot.hidden=true);
 document.addEventListener('keydown',e=>{if(!document.body.classList.contains('slideshow-mode')||e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key.toLowerCase()==='l'){e.preventDefault();enable(!on);}if(e.key==='Escape')enable(false);});
 new MutationObserver(()=>{if(!document.body.classList.contains('slideshow-mode'))enable(false);}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
