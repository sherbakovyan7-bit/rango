// Public demo calls use an external Jitsi service, not GitHub infrastructure.
schoolTimes.splice(0,schoolTimes.length,'09:00–09:40','09:45–10:25','10:30–11:10','11:20–12:00');
const callsStyle=document.createElement('style');callsStyle.textContent='.call-frame{width:100%;height:650px;border:0;border-radius:12px;background:#17241b}.call-actions{display:flex;gap:12px;flex-wrap:wrap;margin:15px 0}@media(max-width:760px){.call-frame{height:75vh}}';document.head.appendChild(callsStyle);
function callRoomName(lesson){return 'RangoDemoSchool2026-'+attendancePeriod(lesson).replace(/[^a-zA-Z0-9-]/g,'-')}
function mountCalls(){
 const [page,id]=location.hash.slice(1).split('/');if(page!=='classroom')return;
 const data=sessionFor(id);if(!data)return;
 const section=document.createElement('section');section.className='panel';section.id='callPanel';
 section.innerHTML='<h2>Видеоурок</h2><p>Перед входом Jitsi предложит указать имя и настроить камеру и микрофон. Разрешения выдаёт браузер — можно войти без камеры.</p><div class="notice">Внешний сервис Jitsi Meet. Его правила обработки данных применяются к звонку. Первый ведущий может быть обязан войти в аккаунт. Комнаты этой демоверсии общие и не защищены школьной авторизацией: не используйте их для конфиденциальных разговоров и реальных данных детей. Ведущему стоит включить пароль и зал ожидания.</div><div class="call-actions"><button class="primary" id="joinVideoCall">Войти на урок · камера и микрофон</button><button class="secondary" id="leaveVideoCall" hidden>Отключиться от звонка</button></div><p id="callAvailability" class="muted"></p><div id="callHost"></div>';
  document.querySelector('.classroom-layout').before(section);
  section.querySelector('h2 + p').textContent='Имя берётся из профиля Ранго. Камера и микрофон выбираются на нашем экране входа; повторный экран знакомства Jitsi отключён.';
 const button=section.querySelector('#joinVideoCall'),leave=section.querySelector('#leaveVideoCall'),status=section.querySelector('#callAvailability');
 function available(){const live=lessonTimeState(data.lesson).phase==='live';button.disabled=!live;status.textContent=live?'Сейчас время урока. Можно подключиться.':'Вход по расписанию: '+schoolDays[data.lesson.day]+', '+schoolTimes[data.lesson.slot]+'. Часовой пояс — устройство.'}
 available();const timer=setInterval(()=>{if(!document.body.contains(section)){clearInterval(timer);return}available()},10000);
 document.querySelectorAll('[data-lesson-entry]').forEach(box=>box.addEventListener('click',()=>section.scrollIntoView({behavior:'smooth',block:'start'})));
  button.onclick=()=>{if(lessonTimeState(data.lesson).phase!=='live'){available();return}showLessonPrejoin(id);
  };
  section.startConference=(audio,video)=>{
  markLessonEntry(id);const frame=document.createElement('iframe');frame.className='call-frame';frame.title='Jitsi: настройка и участие в видеоуроке';frame.allow='camera; microphone; fullscreen; display-capture; autoplay';frame.allowFullscreen=true;frame.referrerPolicy='no-referrer';
   const displayName=state.profile?.name?.trim()||'Участник Ранго';
   const options={'config.prejoinConfig.enabled':false,'config.prejoinPageEnabled':false,'config.startWithAudioMuted':!audio,'config.startWithVideoMuted':!video,'userInfo.displayName':displayName};
   const hash=Object.entries(options).map(([key,value])=>key+'='+encodeURIComponent(JSON.stringify(value))).join('&');
   const url='https://meet.jit.si/'+encodeURIComponent(callRoomName(data.lesson))+'#'+hash;frame.src=url;section.querySelector('#callHost').replaceChildren(frame);leave.hidden=false;button.hidden=true;
   status.textContent='Имя передано из профиля Ранго, повторная настройка Jitsi отключена. Если сервис требует авторизацию ведущего, это его обязательное правило — Ранго не может его отменить.';
  const link=document.createElement('a');link.className='secondary';link.textContent='Не открывается? Войти в отдельной вкладке ↗';link.href=url;link.target='_blank';link.rel='noopener noreferrer';section.querySelector('#callHost').append(link);
 };
 leave.onclick=()=>{section.querySelector('#callHost').replaceChildren();leave.hidden=true;button.hidden=false;status.textContent='Звонок закрыт. Проверь индикаторы камеры и микрофона браузера.'};
}
function showLessonPrejoin(id){
 const section=document.querySelector('#callPanel');if(!section)return;
 section.querySelector('#prejoinSetup')?.remove();
 const setup=document.createElement('form');setup.id='prejoinSetup';setup.className='panel';
 setup.innerHTML='<h2>Вход на урок</h2><p>Выбери устройства перед подключением. Камеру и микрофон можно оставить выключенными.</p><label><input name="camera" type="checkbox"> Подключить камеру</label><label><input name="microphone" type="checkbox"> Подключить микрофон</label><p class="notice">Продолжая, ты открываешь внешний сервис Jitsi Meet. Браузер запросит разрешения при необходимости. Ведущему может потребоваться авторизация; подключение не гарантируется. Не указывай личные данные.</p><button class="primary">Войти в видеокомнату →</button> <button type="button" class="secondary" id="cancelPrejoin">Отмена</button>';
 setup.onsubmit=e=>{e.preventDefault();const data=sessionFor(id);if(!data||lessonTimeState(data.lesson).phase!=='live'){toast('Урок сейчас не идёт по расписанию');return}const f=new FormData(setup);section.startConference(f.has('microphone'),f.has('camera'));setup.remove();section.scrollIntoView({block:'start'})};
 setup.querySelector('#cancelPrejoin').onclick=()=>setup.remove();section.querySelector('.call-actions').after(setup);setup.scrollIntoView({block:'start'});
}
// Capture the scheduled entry before the old material-page handler runs.
document.addEventListener('click',e=>{const b=e.target.closest('[data-lesson-entry] button');if(!b)return;const id=b.closest('[data-lesson-entry]').dataset.lessonEntry,l=state.school.schedule.find(l=>l.id===id);if(!l||lessonTimeState(l).phase!=='live')return;e.preventDefault();e.stopImmediatePropagation();const target='#classroom/'+id+'/join';if(location.hash===target)showLessonPrejoin(id);else location.hash=target;},true);
const renderWithoutCalls=render;render=function(){renderWithoutCalls();mountCalls();const [page,id,action]=location.hash.slice(1).split('/');if(page==='classroom'&&action==='join')showLessonPrejoin(id);if(page==='schedule'){
 const note=document.createElement('p');note.className='notice';note.textContent='Уроки 09:00–12:00 · '+Intl.DateTimeFormat().resolvedOptions().timeZone+' · сейчас '+new Date().toLocaleString('ru-RU')+'. Вход доступен только во время текущего урока; на перемене кнопки нет.';document.querySelector('.week-grid')?.before(note);
 document.querySelectorAll('.day-panel').forEach((panel,index)=>{if(index===(new Date().getDay()+6)%7){panel.style.border='2px solid #426b4c';panel.querySelector('h3').append(' · сегодня')}});
}};render();
if(location.hostname.endsWith('github.io')){
 const originalTeacherBind=bindTeacher;bindTeacher=function(){originalTeacherBind();const b=document.querySelector('#askTeacher');if(b){b.disabled=true;const note=document.createElement('p');note.className='notice';note.textContent='На публичной версии Qwen недоступен: GitHub Pages не запускает ИИ-сервер. Локальная версия на компьютере поддерживает Ollama.';b.after(note)}};
 if(location.hash==='#teacher')render();
}
const navigationScript=document.createElement('script');navigationScript.src='school-navigation.js';document.body.appendChild(navigationScript);
