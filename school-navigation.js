// Always-visible school navigation and a readable one-day timetable.
let selectedSchoolDay=(new Date().getDay()+6)%7;
if(selectedSchoolDay>4)selectedSchoolDay=0;
function mountSchoolNavigation(){
 const app=document.querySelector('#app');if(!app)return;
 const page=location.hash.slice(1).split('/')[0]||'home';
 const links=[['schedule','◷ Расписание'],['diary','▣ Дневник'],['journal','▥ Журнал'],['homework','✎ Домашние задания']];
 const nav=document.createElement('nav');nav.className='school-shortcuts';nav.setAttribute('aria-label','Школьные разделы');
 for(const [id,title] of links){const a=document.createElement('a');a.href='#'+id;a.textContent=title;a.className=page===id?'primary':'secondary';if(page===id)a.setAttribute('aria-current','page');nav.append(a)}
 app.prepend(nav);
 if(page!=='schedule')return;
 const grid=app.querySelector('.week-grid');if(!grid)return;
 const tabs=document.createElement('div');tabs.className='filters';tabs.setAttribute('aria-label','День расписания');
 const panels=[...grid.querySelectorAll('.day-panel')];
 function choose(day){selectedSchoolDay=day;panels.forEach((p,i)=>p.hidden=i!==day);tabs.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('selected',i===day);b.setAttribute('aria-pressed',String(i===day))})}
 schoolDays.forEach((name,day)=>{const b=document.createElement('button');b.type='button';b.className='filter';b.textContent=name+(((new Date().getDay()+6)%7===day)?' · сегодня':'');b.onclick=()=>choose(day);tabs.append(b)});
 grid.before(tabs);grid.classList.add('single-day-grid');choose(selectedSchoolDay);
 const info=document.createElement('p');info.className='notice';info.id='scheduleClock';grid.before(info);
 function updateClock(){const now=new Date(),day=(now.getDay()+6)%7;const active=state.school.schedule.find(l=>l.day===day&&lessonTimeState(l,now).phase==='live');info.textContent='Сейчас '+now.toLocaleString('ru-RU')+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone+'. '+(active?'Идёт '+active.subject+' ('+schoolTimes[active.slot]+'). Нажми «Войти на урок» под предметом.':day>4?'Выходной. Показана учебная неделя.':'Сейчас нет активного урока: перемена либо время до/после занятий.');}
 updateClock();const timer=setInterval(()=>{if(!document.body.contains(info)){clearInterval(timer);return}updateClock()},10000);
}
const navigationStyle=document.createElement('style');navigationStyle.textContent='.school-shortcuts{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:28px;position:relative}.school-shortcuts a{display:inline-block;white-space:nowrap}.single-day-grid{display:block}.single-day-grid .day-panel:not([hidden]){display:block;padding:24px}.single-day-grid .day-panel[hidden]{display:none!important}.single-day-grid .lesson-room-link{padding:18px 12px}.single-day-grid .lesson-room-link strong{font-size:17px}.single-day-grid .lesson-room-link small,.single-day-grid .lesson-room-link span{font-size:12px}.single-day-grid [data-lesson-entry]{padding:0 12px 12px}@media(max-width:760px){.school-shortcuts{display:grid;grid-template-columns:1fr 1fr}.school-shortcuts a{font-size:11px;padding:12px 8px;text-align:center}}';document.head.append(navigationStyle);
const renderWithoutSchoolNavigation=render;render=function(){renderWithoutSchoolNavigation();mountSchoolNavigation()};render();
const rtcScript=document.createElement('script');rtcScript.src='webrtc.js';document.body.appendChild(rtcScript);
