// ── STATE ─────────────────────────────────────────────────────────────────────
const STATE = {
  extractedText: '',
  currentMode: 'summary',
  quizAnswers: [],
  quizData: null,
  flashcardsData: null,
  history: JSON.parse(localStorage.getItem('tay_history') || '[]'),
  points: parseInt(localStorage.getItem('tay_points') || '0'),
  level: parseInt(localStorage.getItem('tay_level') || '1'),
  sessionCount: parseInt(localStorage.getItem('tay_sessions') || '0'),
};

// ── DOM REFS ──────────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const userText    = $('user-text');
const resultBox   = $('result-box');
const charCount   = $('char-count');
const uploadLabel = $('upload-label');
const uploadZone  = $('upload-zone');
const quizCont    = $('quiz-container');
const flashCont   = $('flashcards-container');
const generateBtn = $('generate-btn');

// ── PDF.JS SETUP ──────────────────────────────────────────────────────────────
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// ── NAV ───────────────────────────────────────────────────────────────────────
function showSec(id, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  el.classList.add('active');
  if (id === 'dashboard') renderDashboard();
}

function setMode(mode, el) {
  STATE.currentMode = mode;
  document.querySelectorAll('.ai-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  resultBox.style.display = 'none';
  if (quizCont) quizCont.style.display = 'none';
  if (flashCont) flashCont.style.display = 'none';
}

// ── TOAST ─────────────────────────────────────────────────────────────────────
function toast(msg, type = 'info') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const tc = document.querySelector('.toast-container') || (() => {
    const d = document.createElement('div');
    d.className = 'toast-container';
    document.body.appendChild(d);
    return d;
  })();
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  tc.appendChild(t);
  setTimeout(() => { t.classList.add('hide'); setTimeout(() => t.remove(), 300); }, 3500);
}

// ── FILE UPLOAD ───────────────────────────────────────────────────────────────
function triggerUpload() { $('file-input').click(); }
function dragOver(e)  { e.preventDefault(); uploadZone.classList.add('drag'); }
function dragLeave()  { uploadZone.classList.remove('drag'); }
function dropFile(e)  { e.preventDefault(); uploadZone.classList.remove('drag'); handleFile(e.dataTransfer.files[0]); }

async function handleFile(file) {
  if (!file) return;
  uploadLabel.textContent = '⏳ جاري قراءة ' + file.name + '...';

  if (file.type === 'application/pdf') {
    if (!window.pdfjsLib) { toast('مكتبة PDF غير محملة. أعد تحميل الصفحة.', 'error'); return; }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const pdf  = await pdfjsLib.getDocument({ data: new Uint8Array(ev.target.result) }).promise;
        let text   = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const tc   = await page.getTextContent();
          text += tc.items.map(it => it.str).join(' ') + '\n';
        }
        STATE.extractedText = text;
        userText.value = text;
        charCount.textContent = text.length.toLocaleString() + ' حرف';
        uploadLabel.innerHTML = `✅ <strong>${file.name}</strong> — ${pdf.numPages} صفحة`;
        uploadZone.classList.add('success');
        toast('تم تحميل الملف بنجاح!', 'success');
      } catch(e) {
        uploadLabel.textContent = '❌ خطأ: ' + e.message;
        toast('فشل قراءة PDF: ' + e.message, 'error');
      }
    };
    reader.readAsArrayBuffer(file);
  } else {
    const reader = new FileReader();
    reader.onload = (ev) => {
      STATE.extractedText = ev.target.result;
      userText.value = STATE.extractedText;
      charCount.textContent = STATE.extractedText.length.toLocaleString() + ' حرف';
      uploadLabel.innerHTML = `✅ <strong>${file.name}</strong> تم التحميل`;
      uploadZone.classList.add('success');
      toast('تم تحميل الملف!', 'success');
    };
    reader.readAsText(file, 'UTF-8');
  }
}

userText.addEventListener('input', () => {
  STATE.extractedText = userText.value;
  charCount.textContent = userText.value.length.toLocaleString() + ' حرف';
});

// ── API CALLS ─────────────────────────────────────────────────────────────────
async function callAPI(endpoint, body) {
  const res = await fetch(`/api/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || data.details || 'خطأ في الخادم');
  return data;
}

// ── SET LOADING ───────────────────────────────────────────────────────────────
function setLoading(loading) {
  if (!generateBtn) return;
  if (loading) {
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<span class="spinner"></span> جاري المعالجة...';
  } else {
    generateBtn.disabled = false;
    generateBtn.innerHTML = '⚡ توليد';
  }
}

// ── MAIN GENERATE ─────────────────────────────────────────────────────────────
async function runAI() {
  const text = (STATE.extractedText || userText.value).trim();
  if (!text) { toast('الرجاء رفع ملف أو لصق نص أولاً', 'error'); return; }
  if (text.length < 20) { toast('النص قصير جداً، أضف المزيد', 'error'); return; }

  setLoading(true);
  resultBox.style.display = 'none';
  if (quizCont) quizCont.style.display = 'none';
  if (flashCont) flashCont.style.display = 'none';

  try {
    if (STATE.currentMode === 'summary')    await doSummary(text);
    else if (STATE.currentMode === 'quiz')  await doQuiz(text);
    else if (STATE.currentMode === 'flash') await doFlash(text);
    else if (STATE.currentMode === 'explain') await doExplain(text);

    addPoints(20);
    addToHistory(STATE.currentMode, text.substring(0, 60) + '...');
    STATE.sessionCount++;
    localStorage.setItem('tay_sessions', STATE.sessionCount);
  } catch(err) {
    toast('❌ ' + err.message, 'error');
    showError(err.message);
  } finally {
    setLoading(false);
  }
}

async function doSummary(text) {
  const data = await callAPI('summary', { text });
  showResult(data.summary);
  toast('تم إنشاء الملخص!', 'success');
}

async function doQuiz(text) {
  const data = await callAPI('quiz', { text, count: 5 });
  STATE.quizData = data.quiz;
  STATE.quizAnswers = [];
  renderQuiz(data.quiz);
  toast('تم إنشاء الاختبار!', 'success');
}

async function doFlash(text) {
  const data = await callAPI('flashcards', { text, count: 8 });
  STATE.flashcardsData = data.flashcards;
  renderFlashcards(data.flashcards);
  toast('تم إنشاء البطاقات!', 'success');
}

async function doExplain(text) {
  const question = $('explain-question') ? $('explain-question').value.trim() : '';
  const data = await callAPI('explain', { text, question });
  showResult(data.explanation);
  toast('تم الشرح!', 'success');
}

// ── DISPLAY HELPERS ───────────────────────────────────────────────────────────
function showResult(text) {
  resultBox.style.display = 'block';
  resultBox.style.background = 'rgba(0,0,0,.3)';
  resultBox.style.borderColor = 'var(--border)';
  resultBox.style.color = 'var(--text)';
  resultBox.innerText = text;
}

function showError(msg) {
  resultBox.style.display = 'block';
  resultBox.style.background = 'rgba(239,68,68,.1)';
  resultBox.style.borderColor = 'rgba(239,68,68,.3)';
  resultBox.style.color = '#fca5a5';
  resultBox.innerHTML = `⚠️ <strong>حدث خطأ:</strong><br>${msg}<br><small style="color:var(--muted)">تأكد من إعداد GEMINI_API_KEY في ملف .env</small>`;
}

function clearAll() {
  userText.value = '';
  charCount.textContent = '0 حرف';
  resultBox.style.display = 'none';
  resultBox.innerHTML = '';
  if (quizCont) quizCont.style.display = 'none';
  if (flashCont) flashCont.style.display = 'none';
  STATE.extractedText = '';
  uploadLabel.innerHTML = 'اسحب وأفلت PDF هنا، أو <strong>انقر للتصفح</strong>';
  uploadZone.classList.remove('success', 'drag');
  uploadZone.style.borderColor = '';
  toast('تم مسح كل شيء', 'info');
}

// ── QUIZ RENDERER ─────────────────────────────────────────────────────────────
function renderQuiz(quiz) {
  if (!quizCont || !quiz || !quiz.questions) return;
  quizCont.style.display = 'block';
  let score = 0;
  quizCont.innerHTML = quiz.questions.map((q, qi) => `
    <div class="quiz-question" id="qq-${qi}">
      <h4>السؤال ${qi + 1}: ${q.question}</h4>
      <div class="quiz-options">
        ${q.options.map((opt, oi) =>
          `<div class="quiz-opt" id="opt-${qi}-${oi}" onclick="answerQuiz(${qi},${oi},${q.correct})">${opt}</div>`
        ).join('')}
      </div>
      <div class="quiz-explanation" id="exp-${qi}" style="display:none;font-size:.82rem;color:var(--muted2);margin-top:10px;padding:10px;background:rgba(0,0,0,.2);border-radius:8px;direction:rtl"></div>
    </div>`).join('') + `<div id="quiz-score" class="quiz-score" style="display:none"></div>`;
}

function answerQuiz(qi, oi, correct) {
  const opts = document.querySelectorAll(`#qq-${qi} .quiz-opt`);
  opts.forEach(o => o.classList.add('answered'));
  opts[correct].classList.add('correct');
  if (oi !== correct) opts[oi].classList.add('wrong');
  const exp = $(`exp-${qi}`);
  if (exp && STATE.quizData?.questions?.[qi]?.explanation) {
    exp.style.display = 'block';
    exp.textContent = '💡 ' + STATE.quizData.questions[qi].explanation;
  }
  STATE.quizAnswers[qi] = oi === correct;
  const answered = STATE.quizAnswers.filter(a => a !== undefined).length;
  const total = STATE.quizData?.questions?.length || 0;
  if (answered === total) {
    const correct_count = STATE.quizAnswers.filter(Boolean).length;
    const scoreEl = $('quiz-score');
    if (scoreEl) {
      scoreEl.style.display = 'block';
      scoreEl.innerHTML = `🎉 النتيجة: ${correct_count}/${total} — ${Math.round(correct_count/total*100)}%`;
      addPoints(correct_count * 10);
    }
  }
}

// ── FLASHCARDS RENDERER ───────────────────────────────────────────────────────
function renderFlashcards(data) {
  if (!flashCont || !data || !data.flashcards) return;
  flashCont.style.display = 'block';
  flashCont.innerHTML = `<div class="flashcard-grid">${data.flashcards.map((fc, i) => `
    <div class="flashcard" id="fc-${i}" onclick="flipCard(${i})">
      <div class="fc-front">
        <div class="fc-label">📌 مصطلح</div>
        <div class="fc-text">${fc.front}</div>
      </div>
      <div class="fc-back">
        <div class="fc-label">✅ الإجابة</div>
        <div class="fc-text">${fc.back}</div>
      </div>
      <span class="fc-hint">انقر للقلب</span>
    </div>`).join('')}</div>`;
}

function flipCard(i) {
  const card = $(`fc-${i}`);
  if (card) card.classList.toggle('flipped');
}

// ── POINTS & HISTORY ──────────────────────────────────────────────────────────
function addPoints(pts) {
  STATE.points += pts;
  STATE.level = Math.floor(STATE.points / 100) + 1;
  localStorage.setItem('tay_points', STATE.points);
  localStorage.setItem('tay_level', STATE.level);
}

function addToHistory(type, preview) {
  const icons = { summary: '📝', quiz: '❓', flash: '🃏', explain: '💡' };
  const names = { summary: 'ملخص', quiz: 'اختبار', flash: 'بطاقات', explain: 'شرح' };
  STATE.history.unshift({
    type, preview, icon: icons[type] || '📄',
    name: names[type] || type,
    date: new Date().toLocaleDateString('ar-EG'),
    id: Date.now()
  });
  if (STATE.history.length > 20) STATE.history.pop();
  localStorage.setItem('tay_history', JSON.stringify(STATE.history));
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function renderDashboard() {
  const xp = STATE.points % 100;
  const el = id => document.getElementById(id);
  if (el('dash-points'))  el('dash-points').textContent  = STATE.points;
  if (el('dash-level'))   el('dash-level').textContent   = STATE.level;
  if (el('dash-sessions'))el('dash-sessions').textContent= STATE.sessionCount;
  if (el('dash-cards'))   el('dash-cards').textContent   = STATE.history.length;
  const pf = el('xp-fill');
  if (pf) setTimeout(() => pf.style.width = xp + '%', 100);
  const hl = el('history-list');
  if (!hl) return;
  if (!STATE.history.length) {
    hl.innerHTML = `<div style="text-align:center;color:var(--muted);padding:30px">لا يوجد سجل بعد — ابدأ بتوليد ملخص!</div>`;
    return;
  }
  hl.innerHTML = STATE.history.map(h => `
    <div class="history-item">
      <div class="hist-icon">${h.icon}</div>
      <div class="hist-info">
        <div class="hist-title" dir="rtl">${h.preview}</div>
        <div class="hist-meta">${h.date}</div>
      </div>
      <span class="hist-badge">${h.name}</span>
    </div>`).join('');
}

// ── AUDIO ─────────────────────────────────────────────────────────────────────
let playing = false;
function toggleAudio() {
  const audio = $('bg-audio');
  const btn   = $('pbtn');
  if (!audio) return;
  playing ? audio.pause() : audio.play().catch(() => toast('تعذر تشغيل الصوت', 'error'));
  playing = !playing;
  btn.innerText = playing ? '⏸' : '▶';
}

window.addEventListener('load', () => {
  renderDashboard();
});
