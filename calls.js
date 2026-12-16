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
 const button=section.querySelector('#joinVideoCall'),leave=section.querySelector('#leaveVideoCall'),status=section.querySelector('#callAvailability');
 function available(){const live=lessonTimeState(data.lesson).phase==='live';button.disabled=!live;status.textContent=live?'Сейчас время урока. Можно подключиться.':'Вход по расписанию: '+schoolDays[data.lesson.day]+', '+schoolTimes[data.lesson.slot]+'. Часовой пояс — устройство.'}
 available();const timer=setInterval(()=>{if(!document.body.contains(section)){clearInterval(timer);return}available()},10000);
 document.querySelectorAll('[data-lesson-entry]').forEach(box=>box.addEventListener('click',()=>section.scrollIntoView({behavior:'smooth',block:'start'})));
 button.onclick=()=>{if(lessonTimeState(data.lesson).phase!=='live'){available();return}if(!confirm('Открыть видеокомнату внешнего сервиса Jitsi? Браузер спросит разрешение на камеру и микрофон. Не раскрывай личные данные.'))return;
  markLessonEntry(id);const frame=document.createElement('iframe');frame.className='call-frame';frame.title='Jitsi: настройка и участие в видеоуроке';frame.allow='camera; microphone; fullscreen; display-capture; autoplay';frame.allowFullscreen=true;frame.referrerPolicy='no-referrer';
  const url='https://meet.jit.si/'+encodeURIComponent(callRoomName(data.lesson))+'#config.prejoinConfig.enabled=true&config.startWithAudioMuted=true&config.startWithVideoMuted=true';frame.src=url;section.querySelector('#callHost').replaceChildren(frame);leave.hidden=false;button.hidden=true;
  const link=document.createElement('a');link.className='secondary';link.textContent='Не открывается? Войти в отдельной вкладке ↗';link.href=url;link.target='_blank';link.rel='noopener noreferrer';section.querySelector('#callHost').append(link);
 };
 leave.onclick=()=>{section.querySelector('#callHost').replaceChildren();leave.hidden=true;button.hidden=false;status.textContent='Звонок закрыт. Проверь индикаторы камеры и микрофона браузера.'};
}
const renderWithoutCalls=render;render=function(){renderWithoutCalls();mountCalls()};render();
if(location.hostname.endsWith('github.io')){
 const originalTeacherBind=bindTeacher;bindTeacher=function(){originalTeacherBind();const b=document.querySelector('#askTeacher');if(b){b.disabled=true;const note=document.createElement('p');note.className='notice';note.textContent='На публичной версии Qwen недоступен: GitHub Pages не запускает ИИ-сервер. Локальная версия на компьютере поддерживает Ollama.';b.after(note)}};
 if(location.hash==='#teacher')render();
}
