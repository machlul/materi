import {createCourseStore} from './github-course-store.js?v=github-switch-1';
const store=createCourseStore(),cards=[...document.querySelectorAll('[data-course-code]')],status=document.getElementById('course-load-status'),message=document.getElementById('course-load-message'),retry=document.getElementById('course-load-retry');let pending=false;
async function load(){
 if(pending||!status)return;pending=true;if(retry)retry.hidden=true;
 if(location.protocol==='file:'){cards.forEach(c=>c.hidden=false);status.hidden=true;pending=false;return;}
 try{const {settings}=await store.publicSettings(new URL('../course-settings.json',import.meta.url));let count=0;for(const card of cards){const show=settings.courses[card.dataset.courseCode]===true;card.hidden=!show;if(show)count++;}status.hidden=count>0;if(message)message.textContent='Belum ada mata kuliah yang ditampilkan.';}
 catch(error){status.hidden=false;if(message)message.textContent=error.message;if(retry)retry.hidden=false;}
 finally{pending=false;}
}
retry?.addEventListener('click',load);window.addEventListener('pageshow',load);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')load();});if('BroadcastChannel' in window){const channel=new BroadcastChannel('portal-github-courses');channel.onmessage=load;}load();
