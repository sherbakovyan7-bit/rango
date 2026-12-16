function teacherPage(){return `<span class="eyebrow">РАНГО × QWEN</span><h1>Разберёмся вместе.</h1><p class="muted">Текстовый ИИ-помощник по учёбе. Не заменяет преподавателя и может ошибаться.</p><div class="notice">Локальная модель qwen2.5:1.5b через Ollama. Только CPU, 2 потока. Первый ответ может быть медленным. После прежнего сбоя компьютера безопасность повторного запуска не гарантирована. Не отправляй вопрос, если компьютер нестабилен.</div><section class="panel"><form id="teacherForm"><label>Тема<select name="context"><option>Математика</option><option>Русский язык</option><option>Программирование Python</option><option>История</option><option>Другая учебная тема</option></select></label><label>Что объяснить?<textarea name="question" required maxlength="1200" placeholder="Например: почему 25% — это четверть числа?"></textarea></label><p class="muted">Передаётся только тема и этот вопрос, без профиля, оценок и списка учеников. Каждый вопрос независимый, без памяти диалога.</p><button class="primary" id="askTeacher">Спросить Qwen ↗</button></form><div id="teacherAnswer" class="work-text" role="status" style="margin-top:24px;line-height:1.9"></div></section>`}
let teacherBusy=false;
let teacherLast='';
function bindTeacher(){
 const form=$('#teacherForm'),button=$('#askTeacher'),answer=$('#teacherAnswer');
 answer.textContent=teacherBusy?'Qwen ещё обрабатывает вопрос…':teacherLast;button.disabled=teacherBusy;
 form.onsubmit=async e=>{
  e.preventDefault();if(teacherBusy)return;
  const data=new FormData(form),question=data.get('question').trim();if(!question)return;
  window.dispatchEvent(new Event('rango-question'));
  teacherBusy=true;button.disabled=true;
  answer.textContent='Qwen думает на CPU… Ожидание до 65 секунд. Уход со страницы не гарантирует остановку вычислений.';
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),65000);
  try{
   const response=await fetch('/api/teacher',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,context:data.get('context')}),signal:controller.signal});
   let result;try{result=await response.json()}catch{throw Error('Для ИИ открой http://127.0.0.1:8089 — обычный статический сервер не поддерживает Qwen.')}
   if(!response.ok)throw Error(result.error||'Ошибка сервера');
   teacherLast=result.answer;answer.textContent=teacherLast;
   window.dispatchEvent(new CustomEvent('rango-answer',{detail:{text:teacherLast}}));
  }catch(error){teacherLast=error.name==='AbortError'?'Время ожидания истекло. Вычисление в Ollama могло ещё не остановиться; не повторяй запрос сразу.':error.message;answer.textContent=teacherLast}
  finally{clearTimeout(timeout);teacherBusy=false;button.disabled=false;if(location.hash==='#teacher'&&!document.body.contains(answer))render()}
 };
}
const teacherLink=document.createElement('a');teacherLink.href='#teacher';teacherLink.dataset.page='teacher';teacherLink.innerHTML='✦ <span>ИИ-учитель · Qwen</span>';document.querySelector('nav').insertBefore(teacherLink,document.querySelector('[data-page="courses"]'));
const renderWithoutTeacher=render;render=function(){if(location.hash==='#teacher'){$('#crumb').textContent='ИИ-учитель';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.dataset.page==='teacher'));$('#app').innerHTML=teacherPage();bindTeacher();return}renderWithoutTeacher()};render();
const pythonCourseScript=document.createElement('script');pythonCourseScript.src='python-course.js';document.body.appendChild(pythonCourseScript);
const voiceTeacherScript=document.createElement('script');voiceTeacherScript.src='voice-teacher.js';document.body.appendChild(voiceTeacherScript);
