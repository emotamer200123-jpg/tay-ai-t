'use client'
import { useState, useRef, useCallback } from 'react'
import styles from './AIStudy.module.css'

const MODES = [
  { id: 'summary', label: '📝 ملخص' },
  { id: 'quiz',    label: '❓ اختبار MCQ' },
  { id: 'flash',   label: '🃏 بطاقات' },
  { id: 'explain', label: '💡 شرح مبسط' },
]

export default function AIStudy({ onPointsAdd }) {
  const [text, setText]         = useState('')
  const [mode, setMode]         = useState('summary')
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const [quiz, setQuiz]         = useState(null)
  const [flash, setFlash]       = useState(null)
  const [flipped, setFlipped]   = useState({})
  const [answers, setAnswers]   = useState({})
  const [question, setQuestion] = useState('')
  const [uploadInfo, setUploadInfo] = useState('')
  const [toast, setToast]       = useState(null)
  const fileRef = useRef()

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const handleFile = async (file) => {
    if (!file) return
    setUploadInfo('⏳ جاري القراءة...')
    if (file.type === 'application/pdf') {
      if (!window.pdfjsLib) { showToast('مكتبة PDF غير محملة', 'error'); return }
      const reader = new FileReader()
      reader.onload = async (ev) => {
        try {
          const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(ev.target.result) }).promise
          let t = ''
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i)
            const tc = await page.getTextContent()
            t += tc.items.map(it => it.str).join(' ') + '\n'
          }
          setText(t)
          setUploadInfo(`✅ ${file.name} — ${pdf.numPages} صفحة`)
          showToast('تم تحميل PDF!', 'success')
        } catch (e) { showToast('خطأ: ' + e.message, 'error') }
      }
      reader.readAsArrayBuffer(file)
    } else {
      const reader = new FileReader()
      reader.onload = (ev) => {
        setText(ev.target.result)
        setUploadInfo(`✅ ${file.name}`)
        showToast('تم التحميل!', 'success')
      }
      reader.readAsText(file, 'UTF-8')
    }
  }

  const clearAll = () => {
    setText(''); setResult(null); setQuiz(null); setFlash(null)
    setAnswers({}); setFlipped({}); setUploadInfo('')
    showToast('تم المسح', 'info')
  }

  const generate = async () => {
    if (!text.trim() || text.length < 20) { showToast('أضف نصاً أولاً', 'error'); return }
    setLoading(true); setResult(null); setQuiz(null); setFlash(null)
    try {
      const ep = mode === 'flash' ? 'flashcards' : mode
      const body = mode === 'explain' ? { text, question } : { text }
      const res = await fetch(`/api/${ep}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'خطأ في الخادم')
      if (mode === 'summary' || mode === 'explain') setResult(data.summary || data.explanation)
      else if (mode === 'quiz')  setQuiz(data.quiz)
      else if (mode === 'flash') setFlash(data.flashcards)
      showToast('تم التوليد!', 'success')
      onPointsAdd && onPointsAdd(20)
    } catch (e) {
      setResult('❌ ' + e.message)
      showToast(e.message, 'error')
    } finally { setLoading(false) }
  }

  const answer = (qi, oi, correct) => {
    if (answers[qi] !== undefined) return
    setAnswers(prev => ({ ...prev, [qi]: oi }))
  }

  return (
    <div className={styles.wrap}>
      {toast && (
        <div className={`${styles.toast} ${styles[toast.type]}`}>
          {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : 'ℹ️'} {toast.msg}
        </div>
      )}

      <div className={styles.secHeader}>
        <h1 className={styles.title}>محرك الذكاء الاصطناعي <span className={styles.badge}>Gemini 2.5</span></h1>
        <p className={styles.sub}>ارفع PDF أو الصق نصاً — احصل على ملخص، اختبار، أو بطاقات تعليمية</p>
      </div>

      <div className="card">
        {/* Upload */}
        <div
          className={styles.uploadZone}
          onClick={() => fileRef.current.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]) }}
        >
          <div className={styles.uploadIcon}>📄</div>
          <strong>اسحب وأفلت PDF هنا</strong>
          <p>{uploadInfo || 'أو انقر للتصفح — PDF & TXT'}</p>
        </div>
        <input ref={fileRef} type="file" accept=".pdf,.txt" hidden onChange={e => handleFile(e.target.files[0])} />

        <div className={styles.divider}>— أو الصق النص مباشرة —</div>

        <textarea
          className={styles.textarea}
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="الصق ملاحظاتك الدراسية هنا..."
          dir="rtl"
          rows={6}
        />
        <div className={styles.charCount}>{text.length.toLocaleString()} حرف</div>

        {/* Mode Tabs */}
        <div className={styles.modeTabs}>
          {MODES.map(m => (
            <button key={m.id} className={`${styles.modeTab} ${mode === m.id ? styles.modeActive : ''}`}
              onClick={() => setMode(m.id)}>{m.label}</button>
          ))}
        </div>

        {mode === 'explain' && (
          <input className={styles.questionInput} value={question} onChange={e => setQuestion(e.target.value)}
            placeholder="اكتب سؤالك (اختياري)..." dir="rtl" />
        )}

        <div className={styles.btnRow}>
          <button className="btn btn-primary" onClick={generate} disabled={loading}>
            {loading ? <><span className="spinner" /> جاري...</> : '⚡ توليد'}
          </button>
          <button className="btn btn-ghost" onClick={clearAll}>🗑 مسح</button>
        </div>

        {/* Text Result */}
        {result && (
          <div className={`${styles.result} fade-in`} dir="rtl">{result}</div>
        )}

        {/* Quiz */}
        {quiz?.questions && (
          <div className="fade-in">
            {quiz.questions.map((q, qi) => (
              <div key={qi} className={styles.quizQ} dir="rtl">
                <h4>السؤال {qi + 1}: {q.question}</h4>
                <div className={styles.opts}>
                  {q.options.map((opt, oi) => {
                    const answered = answers[qi] !== undefined
                    const isCorrect = oi === q.correct
                    const isChosen  = answers[qi] === oi
                    let cls = styles.opt
                    if (answered && isCorrect) cls += ' ' + styles.correct
                    else if (answered && isChosen) cls += ' ' + styles.wrong
                    return (
                      <div key={oi} className={cls} onClick={() => answer(qi, oi, q.correct)}>{opt}</div>
                    )
                  })}
                </div>
                {answers[qi] !== undefined && q.explanation && (
                  <div className={styles.explanation}>💡 {q.explanation}</div>
                )}
              </div>
            ))}
            {Object.keys(answers).length === quiz.questions.length && (
              <div className={styles.score}>
                🎉 النتيجة: {Object.values(answers).filter((a, i) => a === quiz.questions[i].correct).length}/{quiz.questions.length}
              </div>
            )}
          </div>
        )}

        {/* Flashcards */}
        {flash?.flashcards && (
          <div className={`${styles.flashGrid} fade-in`}>
            {flash.flashcards.map((fc, i) => (
              <div key={i} className={`${styles.flashcard} ${flipped[i] ? styles.flipped : ''}`}
                onClick={() => setFlipped(p => ({ ...p, [i]: !p[i] }))}>
                <div className={styles.fcFront}>
                  <div className={styles.fcLabel}>📌 مصطلح</div>
                  <div className={styles.fcText}>{fc.front}</div>
                </div>
                <div className={styles.fcBack}>
                  <div className={styles.fcLabel}>✅ الإجابة</div>
                  <div className={styles.fcText}>{fc.back}</div>
                </div>
                <span className={styles.fcHint}>انقر للقلب</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
