// Demo registry and attendance. Not a server-backed identity or camera tracker.
function rememberSchoolProfile(){
 if(!Array.isArray(state.schoolProfiles))state.schoolProfiles=[];
 const p=state.profile;if(!p)return;
 const key=p.role+'|'+p.name+'|'+p.schoolClass;
 if(!state.schoolProfiles.some(x=>x.key===key)){state.schoolProfiles.push({key,name:p.name,role:p.role,schoolClass:p.schoolClass});save()}
}
rememberSchoolProfile();
const profileUIBeforeRegistry=profileUI;profileUI=function(){profileUIBeforeRegistry();rememberSchoolProfile()};
function attendancePeriod(lesson,now=new Date()){
 const monday=new Date(now);monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-(now.getDay()+6)%7);
 return lesson.id+'|'+dateKey(monday);
}
function participantTable(id){
 rememberSchoolProfile();const data=sessionFor(id);if(!data)return '';
 const {lesson,session}=data;
 const pupils=(state.schoolProfiles||[]).filter(p=>p.role==='student'&&session.classes.includes(p.schoolClass));
 const period=attendancePeriod(lesson),records=state.school.attendance?.[period]||{};
 return `<section class="panel table-wrap" id="participantTable"><h2>Ученики занятия · ${pupils.length}</h2><p class="muted">Все демопрофили учеников классов ${session.classes.map(esc).join(', ')}, сохранённые в этом браузере. Учителя и родители сюда не включены. Отметки относятся к текущей учебной неделе.</p><table class="school-table"><thead><tr><th>Ученик</th><th>Класс</th><th>Присутствие</th><th>Опоздание</th><th>Камера</th><th>Оценка</th></tr></thead><tbody>${pupils.map(p=>{const r=records[p.key];return `<tr><td>${esc(p.name)}</td><td>${esc(p.schoolClass)}</td><td>${r?'Вход отмечен · '+esc(new Date(r.joinedAt).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})):'Вход не отмечен'}</td><td>${r?(r.lateMinutes>0?esc(r.lateMinutes)+' мин.':'Без опоздания'):'—'}</td><td>Нет данных</td><td>${staff()?`<form class="participant-grade" data-key="${esc(p.key)}"><select name="grade" aria-label="Оценка ученика ${esc(p.name)}"><option value="">Без оценки</option>${[2,3,4,5].map(n=>`<option value="${n}" ${String(r?.grade)===String(n)?'selected':''}>${n}</option>`).join('')}</select><button class="secondary">Сохранить</button></form>`:esc(r?.grade||'—')}</td></tr>`}).join('')||'<tr><td colspan="6">Нет зарегистрированных демопрофилей учеников этих классов. Создай профиль ученика через аватар.</td></tr>'}</tbody></table><p class="notice">Отметка входа не доказывает постоянное присутствие. Камера не запрашивается и не отслеживается. Настоящий онлайн-статус и регистрация с других устройств потребуют сервера. Оценка занятия отдельно от автоматической проверки тестов.</p></section>`;
}
function mountParticipants(){
 const [page,id]=location.hash.slice(1).split('/');if(page!=='classroom')return;
 const data=sessionFor(id);if(!data)return;
 // Replace the old hand-written fictional list with registered demo pupils.
 document.querySelectorAll('.classroom-layout aside .panel').forEach(panel=>{if(panel.querySelector('.student-row')||panel.querySelector('#sessionStudents')||panel.querySelector('h3')?.textContent.startsWith('Список учеников'))panel.remove()});
 $('#participantTable')?.remove();const wrapper=document.createElement('div');wrapper.innerHTML=participantTable(id);document.querySelector('.classroom-layout').before(wrapper.firstElementChild);
 // A grade alone must not be interpreted as a student joining the lesson.
 const attendance=state.school.attendance?.[attendancePeriod(data.lesson)]||{};
 const pupils=(state.schoolProfiles||[]).filter(p=>p.role==='student'&&data.session.classes.includes(p.schoolClass));
 document.querySelectorAll('#participantTable tbody tr').forEach((row,i)=>{const pupil=pupils[i];if(pupil&&!attendance[pupil.key]?.joinedAt){row.cells[2].textContent='Вход не отмечен';row.cells[3].textContent='—'}});
 document.querySelectorAll('.participant-grade').forEach(form=>form.onsubmit=e=>{
  e.preventDefault();if(!staff())return;
  const p=state.schoolProfiles.find(p=>p.key===form.dataset.key&&p.role==='student'&&data.session.classes.includes(p.schoolClass));if(!p)return;
  const grade=new FormData(form).get('grade');if(!['','2','3','4','5'].includes(grade))return;
  const period=attendancePeriod(data.lesson);state.school.attendance??={};state.school.attendance[period]??={};
  const previous=state.school.attendance[period][p.key]||{};state.school.attendance[period][p.key]={...previous,grade};
  const markId='classroom|'+period+'|'+p.key;state.school.marks=state.school.marks.filter(m=>m.id!==markId);
  if(grade)state.school.marks.push({id:markId,student:p.name,group:p.schoolClass,subject:data.lesson.subject,date:dateKey(),value:grade,comment:'Оценка за занятие'});
  save();mountParticipants();toast('Оценка сохранена в таблице, журнале и дневнике');
 });
}
function markLessonEntry(id){
 const data=sessionFor(id),p=state.profile;
 if(!data||lessonTimeState(data.lesson).phase!=='live')return;
 if(p?.role!=='student'){toast('Вход доступен, но присутствие отмечается только для профиля ученика');return}
 if(!data.session.classes.includes(p.schoolClass)){toast('Твой класс не указан среди участников занятия');return}
 rememberSchoolProfile();const key=p.role+'|'+p.name+'|'+p.schoolClass,period=attendancePeriod(data.lesson);
 state.school.attendance??={};state.school.attendance[period]??={};
 const previous=state.school.attendance[period][key]||{};
 if(!previous.joinedAt){const now=new Date(),start=schoolTimes[data.lesson.slot].split(/[–-]/)[0].split(':').map(Number),minutes=(now.getHours()*60+now.getMinutes())-(start[0]*60+start[1]);state.school.attendance[period][key]={...previous,joinedAt:now.toISOString(),lateMinutes:Math.max(0,minutes)};save()}
 if(location.hash.startsWith('#classroom/'))mountParticipants();
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-lesson-entry] button');if(!button)return;markLessonEntry(button.closest('[data-lesson-entry]').dataset.lessonEntry)},true);
const renderBeforeParticipants=render;render=function(){renderBeforeParticipants();mountParticipants()};render();
const clubsScript=document.createElement('script');clubsScript.src='clubs.js';document.body.appendChild(clubsScript);
