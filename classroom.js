// Local demo classroom. Media stays on the device; no upload or AI API calls.
let classroomMedia=null,classroomCaptions=null,mediaLesson=null;
function sessionFor(id){const lesson=state.school.schedule.find(x=>x.id===id);if(!lesson)return null;if(!state.school.sessions)state.school.sessions={};if(!state.school.sessions[id]){state.school.sessions[id]={classes:[group()],students:[{name:'Демоученик №1',group:group()},{name:'Демоученик №2',group:group()}],ended:false,description:''};save()}return {lesson,session:state.school.sessions[id]}}
function classroomPage(id){const data=sessionFor(id);if(!data)return '<div class="panel"><h1>Занятие не найдено</h1><a href="#schedule">← Расписание</a></div>';const {lesson:l,session:s}=data;return `<a class="muted" href="#schedule">← Расписание</a><div class="hello-row"><div><span class="eyebrow">${schoolDays[l.day].toUpperCase()} · ${schoolTimes[l.slot]}</span><h1>${esc(l.subject)}</h1><p class="muted">Преподаватель: ${esc(l.teacher)} · Кабинет ${esc(l.room)}</p></div><span class="status">${s.ended?'Занятие завершено · просмотр записи':'Занятие запланировано'}</span></div><div class="notice">Локальная демоверсия. Здесь нет прямой трансляции или серверного архива. Видеофайл и VTT-субтитры выбираются с компьютера и не отправляются в сеть. Список учеников демонстрационный, это не учёт присутствующих.</div><div class="classroom-layout"><section><div class="panel"><h2>${s.ended?'Запись урока':'Материалы занятия'}</h2><video id="lessonVideo" controls playsinline preload="metadata" style="width:100%;max-height:460px;background:#1f2c24;border-radius:12px" aria-label="Видеозапись урока"></video><p id="mediaStatus" class="muted" role="status">Выбери видео, чтобы посмотреть урок. Поддержка формата зависит от браузера.</p><div class="media-controls"><button class="secondary" id="backVideo">↶ 10 секунд</button><button class="secondary" id="forwardVideo">10 секунд ↷</button><label>Скорость<select id="videoSpeed"><option value="0.75">0,75×</option><option value="1" selected>1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option><option value="2">2×</option></select></label><button class="secondary" id="toggleCaptions">Субтитры: выкл.</button></div><label>Открыть видео с устройства<input id="videoFile" type="file" accept="video/*"></label><label>Подключить субтитры WebVTT (.vtt)<input id="captionFile" type="file" accept=".vtt,text/vtt"></label><p class="notice">Плеер и перемотка бесплатны. Субтитры должны содержать временные метки. Выбранные файлы доступны до перезагрузки страницы и не сохраняются в архив школы.</p></div><div class="panel"><h2>ИИ-обработка и субтитры</h2><p>Автоматическая расшифровка пока не подключена. Бесплатный вариант — локальный Whisper на отдельном компьютере или сервере: он создаёт текст и VTT-субтитры, которые можно открыть выше.</p><p class="notice">Никакая модель сейчас не скачивается и не запускается. Не используем Ollama и не нагружаем видеокарту. Для общей записи после урока потребуются серверное хранилище и подтверждённые права доступа.</p><a class="secondary" href="sample-captions.vtt" download>Скачать пример VTT ↓</a></div></section><aside><section class="panel"><h3>Классы на занятии</h3><div class="class-tags">${s.classes.map(c=>`<span class="tag">${esc(c)}</span>`).join('')}</div>${staff()?`<form id="sessionClasses"><label>Классы через запятую<input name="classes" value="${esc(s.classes.join(', '))}" required maxlength="150"></label><button class="secondary">Сохранить классы</button></form>`:''}</section><section class="panel"><h3>Список учеников · ${s.students.length}</h3><p class="muted" style="font-size:11px">Демоимена, не реальные участники.</p>${s.students.map(p=>`<div class="student-row"><span class="avatar">${esc(p.name.slice(0,1))}</span><div><strong>${esc(p.name)}</strong><small>${esc(p.group)}</small></div></div>`).join('')||'<p class="muted">Список пуст</p>'}${staff()?`<form id="sessionStudents"><label>Список: имя | класс<textarea name="students" maxlength="6000" placeholder="Ученик №1 | 7А">${esc(s.students.map(p=>p.name+' | '+p.group).join('\n'))}</textarea></label><button class="secondary">Сохранить список</button></form>`:''}</section>${staff()?`<section class="panel"><h3>Состояние занятия</h3><p class="muted">Завершение сохраняет статус, но не создаёт запись автоматически.</p><button class="primary" id="endSession">${s.ended?'Вернуть в запланированные':'Завершить занятие'}</button></section>`:''}</aside></div>`}
function bindClassroom(id){const data=sessionFor(id);if(!data)return;if(mediaLesson!==id){if(classroomMedia)URL.revokeObjectURL(classroomMedia);if(classroomCaptions)URL.revokeObjectURL(classroomCaptions);classroomMedia=null;classroomCaptions=null;mediaLesson=id;}const s=data.session,video=$('#lessonVideo');
 function attachCaptions(){video.querySelectorAll('track').forEach(t=>t.remove());if(classroomCaptions){const t=document.createElement('track');t.kind='subtitles';t.label='Русские субтитры';t.srclang='ru';t.src=classroomCaptions;t.default=true;video.appendChild(t);t.onload=()=>{t.track.mode='showing';$('#toggleCaptions').textContent='Субтитры: вкл.'};t.onerror=()=>toast('Не удалось прочитать VTT. Проверь формат субтитров.')}}
 if(classroomMedia){video.src=classroomMedia;$('#mediaStatus').textContent='Открыт локальный видеофайл. После перезагрузки выбери его повторно.'}attachCaptions();
 video.onerror=()=>{$('#mediaStatus').textContent='Браузер не смог открыть видео. Попробуй MP4 (H.264) или WebM.'};
 $('#videoFile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(classroomMedia)URL.revokeObjectURL(classroomMedia);classroomMedia=URL.createObjectURL(f);video.src=classroomMedia;attachCaptions();$('#mediaStatus').textContent=f.name+' · файл остаётся на устройстве'};
 $('#captionFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>5*1024*1024){toast('Выбери VTT меньше 5 МБ');return}const text=await f.text();if(!text.replace(/^\uFEFF/,'').startsWith('WEBVTT')){toast('Нужен файл WebVTT, начинающийся с WEBVTT');return}if(classroomCaptions)URL.revokeObjectURL(classroomCaptions);classroomCaptions=URL.createObjectURL(new Blob([text],{type:'text/vtt'}));attachCaptions()};
 $('#backVideo').onclick=()=>{if(Number.isFinite(video.duration))video.currentTime=Math.max(0,video.currentTime-10)};$('#forwardVideo').onclick=()=>{if(Number.isFinite(video.duration))video.currentTime=Math.min(video.duration,video.currentTime+10)};$('#videoSpeed').onchange=e=>video.playbackRate=Number(e.target.value);
 $('#toggleCaptions').onclick=()=>{if(!video.textTracks.length){toast('Сначала выбери файл субтитров .vtt');return}const t=video.textTracks[0];t.mode=t.mode==='showing'?'hidden':'showing';$('#toggleCaptions').textContent='Субтитры: '+(t.mode==='showing'?'вкл.':'выкл.')};
 if($('#sessionClasses'))$('#sessionClasses').onsubmit=e=>{e.preventDefault();if(!staff())return;const classes=new FormData(e.target).get('classes').split(',').map(x=>x.trim()).filter(Boolean);if(!classes.length)return;if(s.students.some(p=>!classes.includes(p.group))){toast('Сначала обнови список учеников: их классы должны остаться в занятии');return}s.classes=[...new Set(classes)];save();render();toast('Классы сохранены')};
 if($('#sessionStudents'))$('#sessionStudents').onsubmit=e=>{e.preventDefault();if(!staff())return;const lines=new FormData(e.target).get('students').split('\n').map(l=>l.trim()).filter(Boolean),students=[];for(const line of lines){const parts=line.split('|').map(x=>x.trim());if(parts.length!==2||!parts[0]||!s.classes.includes(parts[1])){toast('Формат: имя | класс. Класс должен быть в списке занятия.');return}students.push({name:parts[0],group:parts[1]})}s.students=students;save();render();toast('Ученики сохранены')};
 if($('#endSession'))$('#endSession').onclick=()=>{if(!staff())return;s.ended=!s.ended;save();render()};
}
const schoolRenderWithRooms=render;
render=function(){const [page,id]=location.hash.slice(1).split('/');if(page==='classroom'){initSchool();$('#crumb').textContent='Занятие';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.dataset.page==='schedule'));$('#app').innerHTML=classroomPage(id);bindClassroom(id);return}schoolRenderWithRooms();if(page==='schedule'){document.querySelectorAll('.day-panel').forEach((panel,day)=>{const lessons=state.school.schedule.filter(l=>l.day===day).sort((a,b)=>a.slot-b.slot);panel.querySelectorAll('.timetable-lesson').forEach((el,i)=>{const link=document.createElement('a');link.href='#classroom/'+encodeURIComponent(lessons[i].id);link.className='lesson-room-link';link.innerHTML=el.innerHTML+'<small>Открыть занятие ↗</small>';el.replaceWith(link)})})}};
render();
// Weekly timetable uses the device's local day/time. Only update time controls,
// never redraw forms or interrupt media when a minute boundary passes.
function lessonTimeState(lesson,now=new Date()){
 const match=/^(\d{2}):(\d{2})[–-](\d{2}):(\d{2})$/.exec(schoolTimes[lesson.slot]||'');
 if(!match)return {phase:'invalid',label:'Время не задано'};
 const monday=new Date(now);monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-(now.getDay()+6)%7);
 const start=new Date(monday);start.setDate(start.getDate()+lesson.day);start.setHours(Number(match[1]),Number(match[2]),0,0);
 const end=new Date(start);end.setHours(Number(match[3]),Number(match[4]),0,0);
 if(state.school.sessions?.[lesson.id]?.ended||now>=end)return {phase:'ended',label:'Урок завершён'};
 if(now>=start)return {phase:'live',label:'Войти на урок',end};
 return {phase:'upcoming',label:'Начало: '+schoolDays[lesson.day]+', '+match[1]+':'+match[2]};
}
function refreshLessonEntry(){
 document.querySelectorAll('[data-lesson-entry]').forEach(box=>{
  const lesson=state.school.schedule.find(l=>l.id===box.dataset.lessonEntry);if(!lesson)return;
  const t=lessonTimeState(lesson);box.replaceChildren();
  if(t.phase==='live'){
   const button=document.createElement('button');button.className='primary';button.textContent='Войти на урок';
   button.onclick=()=>{if(lessonTimeState(lesson).phase!=='live'){refreshLessonEntry();toast('Время занятия уже закончилось');return}if(location.hash!=='#classroom/'+lesson.id){location.hash='classroom/'+lesson.id;return}const notice=document.createElement('p');notice.className='notice';notice.textContent='Ты в демокомнате урока. Материалы и список учеников — ниже. Прямой видеосвязи пока нет; микрофон, камера и Qwen не запускаются.';box.replaceChildren(notice)};
   box.append(button);
  }else{const label=document.createElement('span');label.className='status';label.textContent=t.label;box.append(label)}
 });
}
function mountLessonEntry(){
 const [page,id]=location.hash.slice(1).split('/');
 if(page==='schedule')document.querySelectorAll('.lesson-room-link').forEach(link=>{
  const lessonId=decodeURIComponent(link.hash.split('/')[1]||'');
  const box=document.createElement('div');box.dataset.lessonEntry=lessonId;box.style.margin='0 0 12px';link.after(box);
 });
 if(page==='classroom'&&state.school.schedule.some(l=>l.id===id)){
  const box=document.createElement('section');box.className='panel';box.dataset.lessonEntry=id;
  const note=document.createElement('p');note.className='muted';note.style.fontSize='11px';note.textContent='Вход доступен от начала до конца урока по местному времени устройства. Это демонстрация, не серверная проверка доступа.';
  const heading=document.querySelector('#app .hello-row');heading?.after(note);note.after(box);
 }
 refreshLessonEntry();
}
const renderWithoutLessonEntry=render;render=function(){renderWithoutLessonEntry();mountLessonEntry()};
setInterval(()=>{if(!document.hidden)refreshLessonEntry()},10000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshLessonEntry()});
render();
const teacherScript=document.createElement('script');teacherScript.src='teacher.js';document.body.appendChild(teacherScript);
