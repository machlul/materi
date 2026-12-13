(()=>{
'use strict';
const course=document.getElementById('course-view'),deck=document.getElementById('lesson-deck');if(!course||!deck)return;
const slides=[...deck.querySelectorAll('.lesson-slide')],stage=document.createElement('div');stage.id='slide-stage';stage.className='slide-stage';stage.setAttribute('aria-label','Area presentasi 16 banding 9');deck.insertBefore(stage,slides[0]);
const frames=slides.map(slide=>{const frame=document.createElement('div');frame.className='slide-frame';frame.appendChild(slide);stage.appendChild(frame);return frame;});
let queued=false,printing=false;
function layout(){queued=false;const reading=course.classList.contains('read-mode')&&!document.body.classList.contains('slideshow-mode');const fullscreen=document.body.classList.contains('slideshow-mode');
 frames.forEach((frame,i)=>{const slide=slides[i],show=printing||reading||slide.classList.contains('active');if(frame.hidden===show)frame.hidden=!show;if(!show)return;
  if(fullscreen){const w=Math.min(window.innerWidth,window.innerHeight*16/9);frame.style.width=w+'px';frame.style.height=(w*9/16)+'px';}else{frame.style.width='100%';frame.style.height='';}
  const width=frame.clientWidth;slide.style.transform='scale('+(width/1280)+')';
  if(slide.classList.contains('cover-slide')||slide.classList.contains('closing-slide'))return;
  const inner=slide.querySelector('.slide-inner');if(!inner)return;inner.style.transform='none';inner.style.left='0px';inner.style.top='0px';
  const height=Math.max(inner.scrollHeight,inner.offsetHeight);const fit=Math.min(1,680/Math.max(1,height));
  inner.style.transform='scale('+fit+')';inner.style.left=((1280-1280*fit)/2)+'px';slide.dataset.contentScale=fit.toFixed(3);
 });
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(layout);}}
new ResizeObserver(schedule).observe(deck);
new MutationObserver(schedule).observe(course,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','hidden','open']});
window.addEventListener('resize',schedule);document.fonts?.ready.then(schedule);document.addEventListener('toggle',schedule,true);window.addEventListener('hashchange',schedule);
document.querySelectorAll('[data-simulation-slide]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();course.querySelector('[data-mode="slides"]')?.click();const picker=document.getElementById('slide-jump');picker.value=String(Number(link.dataset.simulationSlide)-1);picker.dispatchEvent(new Event('change',{bubbles:true}));schedule();}));
// Resolve the reading position before returning to the single-slide view.
course.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',event=>{
 event.preventDefault();event.stopImmediatePropagation();
 const targetMode=button.dataset.mode;
 if(targetMode==='slides'&&course.classList.contains('read-mode')){
  const toolbar=course.querySelector('.course-toolbar');const top=(toolbar?.getBoundingClientRect().bottom||0)+20;
  const visible=frames.map((frame,i)=>({i,r:frame.getBoundingClientRect()})).filter(x=>x.r.bottom>top&&x.r.top<window.innerHeight);
  if(visible.length){const area=x=>Math.max(0,Math.min(x.r.bottom,window.innerHeight)-Math.max(x.r.top,top));const best=visible.reduce((a,b)=>area(a)>=area(b)?a:b);const picker=document.getElementById('slide-jump');picker.value=String(best.i);picker.dispatchEvent(new Event('change',{bubbles:true}));}
 }
 if(typeof window.setMode==='function')window.setMode(targetMode);
 layout();if(targetMode==='read'){const current=slides.findIndex(slide=>slide.classList.contains('active'));if(current>=0){const frame=frames[current];const toolbar=course.querySelector('.course-toolbar');window.scrollBy({top:frame.getBoundingClientRect().top-(toolbar?.getBoundingClientRect().bottom||0)-24,behavior:'instant'});}}schedule();
},true));
const originalFullscreenButton=document.getElementById('fullscreen-btn');
function setSlideshow(on){const current=[...course.querySelectorAll('.lesson-slide')].findIndex(s=>s.classList.contains('active'));document.body.classList.toggle('slideshow-mode',on);if(on){const presentation=course.querySelector('[data-mode="slides"]');if(presentation?.getAttribute('aria-pressed')!=='true')presentation?.click();if(current>=0){const picker=document.getElementById('slide-jump');picker.value=String(current);picker.dispatchEvent(new Event('change',{bubbles:true}));}}schedule();}
async function exit(){if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});setSlideshow(false);}
originalFullscreenButton.addEventListener('click',async e=>{e.preventDefault();e.stopImmediatePropagation();if(document.body.classList.contains('slideshow-mode')){await exit();return;}setSlideshow(true);try{await stage.requestFullscreen();}catch(_){/* Same slide-only layout remains available when native fullscreen is unsupported. */}schedule();},true);
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)setSlideshow(false);else schedule();});
function next(delta){const id=delta<0?'slide-prev':'slide-next';const button=document.getElementById(id);if(button&&!button.disabled)button.click();}
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('slideshow-mode'))return;if(e.key==='Escape'){e.preventDefault();exit();return;}if(['INPUT','SELECT','TEXTAREA','BUTTON','SUMMARY'].includes(e.target.tagName))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();next(1);}else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();next(-1);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();e.stopImmediatePropagation();const picker=document.getElementById('slide-jump');picker.value=e.key==='Home'?'0':String(slides.length-1);picker.dispatchEvent(new Event('change',{bubbles:true}));}
},true);
let touchStart=null;
stage.addEventListener('touchstart',e=>{if(document.body.classList.contains('slideshow-mode')&&e.touches.length===1)touchStart=e.touches[0].clientX;},{passive:true});
stage.addEventListener('touchend',e=>{if(touchStart===null)return;const dx=e.changedTouches[0].clientX-touchStart;touchStart=null;if(Math.abs(dx)>60)next(dx<0?1:-1);},{passive:true});
stage.addEventListener('dblclick',e=>{if(document.body.classList.contains('slideshow-mode')&&!e.target.closest('button,input,select,summary,a'))exit();});
window.addEventListener('beforeprint',()=>{printing=true;layout();});window.addEventListener('afterprint',()=>{printing=false;schedule();});
schedule();
})();
