// Lightweight illustrated avatar, browser TTS, opt-in browser speech recognition.
let voiceRecognition=null,voiceUtterance=null,spokenAnswer='',voiceGeneration=0;
const voiceSupported='speechSynthesis' in window;
function voiceStatus(text){const el=$('#voiceStatus');if(el)el.textContent=text}
function stopTeacherVoice(){voiceGeneration++;if(voiceRecognition){voiceRecognition.abort();voiceRecognition=null}if(voiceSupported)speechSynthesis.cancel();voiceUtterance=null;$('#teacherAvatar')?.classList.remove('speaking');voiceStatus('Микрофон и озвучка выключены.');const b=$('#dictateQuestion');if(b)b.textContent='🎙 Продиктовать вопрос'}
function speakTeacher(text){
 stopTeacherVoice();if(!voiceSupported){voiceStatus('Озвучка не поддерживается этим браузером.');return}
 // Do not silently use a network speech service.
 const voices=speechSynthesis.getVoices(),voice=voices.find(v=>v.localService&&v.lang.toLowerCase().startsWith('ru'));
 if(!voice){voiceStatus('Локальный русский голос не найден. Установи русский голос Windows; текст доступен на доске.');return}
 const token=voiceGeneration,u=new SpeechSynthesisUtterance(text);voiceUtterance=u;u.voice=voice;u.lang='ru-RU';u.rate=Number($('#teacherRate')?.value||1);
 u.onstart=()=>{if(token!==voiceGeneration)return;$('#teacherAvatar')?.classList.add('speaking');voiceStatus('Учитель говорит · микрофон выключен.')};
 u.onend=()=>{if(token!==voiceGeneration)return;$('#teacherAvatar')?.classList.remove('speaking');voiceUtterance=null;voiceStatus('Объяснение завершено. Можно задать вопрос.')};
 u.onerror=()=>{if(token!==voiceGeneration)return;$('#teacherAvatar')?.classList.remove('speaking');voiceStatus('Не удалось озвучить ответ. Прочитай текст на доске.')};
 speechSynthesis.speak(u);
}
function voiceTeacherPanel(){return `<section class="panel voice-classroom"><div><div id="teacherAvatar" class="teacher-avatar" aria-label="Рисованный ИИ-учитель, не видеотрансляция"><svg viewBox="0 0 280 250" aria-hidden="true"><circle cx="140" cy="117" r="100" fill="#e3edcc"/><path d="M56 250q4-97 84-97t84 97" fill="#496c54"/><path d="m111 162 29 40 29-40" fill="#f5f2df"/><rect x="125" y="137" width="30" height="34" rx="8" fill="#e7b994"/><ellipse cx="140" cy="99" rx="54" ry="65" fill="#f4cba8"/><path d="M85 92q-15-76 51-76 71-5 61 80l-16-38q-50 24-79 7z" fill="#514338"/><g fill="none" stroke="#344b3b" stroke-width="4"><rect x="97" y="87" width="36" height="25" rx="9"/><rect x="147" y="87" width="36" height="25" rx="9"/><path d="M133 95h14"/></g><circle cx="117" cy="98" r="3" fill="#344036"/><circle cx="162" cy="98" r="3" fill="#344036"/><path d="m140 104-4 14h8" fill="none" stroke="#c69271" stroke-width="3"/><ellipse class="avatar-mouth" cx="140" cy="135" rx="12" ry="3" fill="#9d594c"/></svg></div><p class="muted" style="font-size:11px;text-align:center">ИИ-персонаж · не настоящее видео</p></div><div class="teacher-board"><span class="eyebrow">НАША ДОСКА / ТЕКСТ ОБЪЯСНЕНИЯ</span><div id="teacherCaptions" class="work-text" aria-live="polite">Задай вопрос ниже. Здесь появится ответ Qwen — его можно прочитать или прослушать.</div><p id="voiceStatus" role="status">Камера и микрофон не включены.</p></div><div class="voice-toolbar"><label><input id="autoTeacherVoice" type="checkbox"> Озвучивать новые ответы</label><label>Темп<select id="teacherRate"><option value="0.85">Медленно</option><option value="1" selected>Обычно</option><option value="1.15">Быстрее</option></select></label><button class="secondary" id="replayTeacher">▶ Прочитать ответ</button><button class="secondary" id="stopTeacher">■ Стоп / выключить микрофон</button></div><p class="notice" style="grid-column:1/-1">Озвучка использует только локальный русский голос устройства. Текст на доске — полная текстовая версия ответа, не синхронизированные по словам видеосубтитры. Персонаж анимируется при речи; генерации видео нет.</p></section>`}
function mountVoiceTeacher(){
 if(!$('#teacherForm')||$('#teacherAvatar'))return;
 const holder=document.createElement('div');holder.innerHTML=voiceTeacherPanel();$('#teacherForm').closest('.panel').before(holder.firstElementChild);
 if(spokenAnswer)$('#teacherCaptions').textContent=spokenAnswer;
 $('#replayTeacher').onclick=()=>spokenAnswer?speakTeacher(spokenAnswer):voiceStatus('Сначала получи ответ Qwen.');
 $('#stopTeacher').onclick=stopTeacherVoice;
 $('#autoTeacherVoice').onchange=e=>{if(!e.target.checked)stopTeacherVoice()};
 const mic=document.createElement('button');mic.type='button';mic.id='dictateQuestion';mic.className='secondary';mic.textContent='🎙 Продиктовать вопрос';$('#teacherForm textarea').after(mic);
 const note=document.createElement('p');note.className='notice';note.textContent='Голосовой ввод необязателен. Распознавание браузера может отправлять звук своему внешнему сервису и требует интернета. После диктовки проверь текст и нажми «Спросить Qwen» самостоятельно. Приватный вариант — ввод с клавиатуры.';mic.after(note);
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){mic.disabled=true;mic.textContent='Голосовой ввод не поддерживается — используй текст';return}
 mic.onclick=()=>{
  if(voiceRecognition){stopTeacherVoice();return}
  if(!confirm('Браузер может отправлять голос внешнему сервису распознавания. Не диктуй личные данные. Разрешить разовую диктовку?'))return;
  stopTeacherVoice();const r=new Recognition();voiceRecognition=r;r.lang='ru-RU';r.continuous=false;r.interimResults=false;mic.textContent='■ Остановить диктовку';voiceStatus('Слушаю один вопрос. Нажми «Стоп», чтобы выключить микрофон.');
  const timer=setTimeout(()=>{if(voiceRecognition===r){r.abort();voiceRecognition=null;voiceStatus('Диктовка остановлена по времени.')}},20000);
  r.onresult=e=>{if(voiceRecognition!==r)return;const field=$('#teacherForm textarea');if(field)field.value=e.results[0][0].transcript.slice(0,1200);voiceStatus('Проверь распознанный текст и отправь вопрос кнопкой.')};
  r.onerror=e=>{if(voiceRecognition===r)voiceStatus('Распознавание недоступно ('+e.error+'). Используй текстовый ввод.')};
  r.onend=()=>{clearTimeout(timer);if(voiceRecognition===r)voiceRecognition=null;mic.textContent='🎙 Продиктовать вопрос'};
  try{r.start()}catch{clearTimeout(timer);voiceRecognition=null;mic.textContent='🎙 Продиктовать вопрос';voiceStatus('Не удалось включить диктовку. Используй текст.')}
 };
}
window.addEventListener('rango-question',stopTeacherVoice);
window.addEventListener('rango-answer',e=>{spokenAnswer=e.detail.text;if(location.hash!=='#teacher')return;const el=$('#teacherCaptions');if(el)el.textContent=spokenAnswer;if($('#autoTeacherVoice')?.checked)speakTeacher(spokenAnswer)});
window.addEventListener('hashchange',()=>{stopTeacherVoice();mountVoiceTeacher()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTeacherVoice()});
window.addEventListener('pagehide',stopTeacherVoice);
const renderWithoutVoice=render;render=function(){stopTeacherVoice();renderWithoutVoice();mountVoiceTeacher()};
const css=document.createElement('style');css.textContent='.voice-classroom{display:grid;grid-template-columns:220px minmax(0,1fr);gap:20px}.teacher-avatar{max-width:230px;margin:auto}.teacher-avatar svg{display:block;width:100%}.teacher-board{background:#2f503c;color:#f1f5df;border:7px solid #b6a384;border-radius:12px;padding:24px;min-height:230px}.teacher-board .eyebrow{color:#c6dda3}.teacher-board #teacherCaptions{line-height:1.9;margin-top:18px}.teacher-board #voiceStatus{font-size:11px;color:#c5d5bd;margin-top:24px}.voice-toolbar{grid-column:1/-1;display:flex;align-items:center;gap:12px;flex-wrap:wrap}.voice-toolbar label{margin:0}.voice-toolbar select{padding:7px;margin-top:4px}.speaking .avatar-mouth{animation:rango-talk .25s infinite alternate;transform-box:fill-box;transform-origin:center}@keyframes rango-talk{from{transform:scaleY(1)}to{transform:scaleY(3)}}@media(prefers-reduced-motion:reduce){.speaking .avatar-mouth{animation:none}}@media(max-width:760px){.voice-classroom{grid-template-columns:1fr}.teacher-avatar{max-width:150px}}';document.head.appendChild(css);
mountVoiceTeacher();
const participantsScript=document.createElement('script');participantsScript.src='participants.js';document.body.appendChild(participantsScript);
