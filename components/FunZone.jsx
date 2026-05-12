'use client'
import { useState, useEffect, useRef } from 'react'
import styles from './FunZone.module.css'

/* ── SNAKE ── */
function SnakeGame() {
  const canvasRef = useRef()
  const [score, setScore] = useState(0)
  const [running, setRunning] = useState(false)
  const [msg, setMsg] = useState('اضغط ابدأ للعب!')
  const stateRef = useRef({ snake: [], dir: {x:1,y:0}, food: {x:5,y:5}, loop: null })

  const GRID = 20, W = 420, H = 420, COLS = W/GRID, ROWS = H/GRID

  const draw = (snake, food) => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#080c16'; ctx.fillRect(0,0,W,H)
    ctx.fillStyle = 'rgba(255,255,255,.025)'
    for(let x=0;x<COLS;x++) for(let y=0;y<ROWS;y++) ctx.fillRect(x*GRID+9,y*GRID+9,2,2)
    ctx.fillStyle = '#ef4444'
    ctx.beginPath(); ctx.arc(food.x*GRID+GRID/2,food.y*GRID+GRID/2,GRID/2-2,0,Math.PI*2); ctx.fill()
    snake.forEach((s,i) => {
      ctx.fillStyle = i===0 ? '#34d399' : '#10b981'
      ctx.fillRect(s.x*GRID+1,s.y*GRID+1,GRID-2,GRID-2)
    })
  }

  const placeFood = (snake) => {
    let f
    do { f = {x:Math.floor(Math.random()*COLS),y:Math.floor(Math.random()*ROWS)} }
    while (snake.some(s=>s.x===f.x&&s.y===f.y))
    return f
  }

  const startGame = () => {
    const s = stateRef.current
    s.snake = [{x:10,y:10}]; s.dir = {x:1,y:0}; s.food = placeFood([{x:10,y:10}])
    setScore(0); setMsg(''); setRunning(true)
    clearInterval(s.loop)
    s.loop = setInterval(() => {
      const {snake,dir,food} = stateRef.current
      const h = {x:snake[0].x+dir.x, y:snake[0].y+dir.y}
      if (h.x<0||h.x>=COLS||h.y<0||h.y>=ROWS||snake.some(s=>s.x===h.x&&s.y===h.y)) {
        clearInterval(s.loop); setRunning(false)
        setMsg(`💀 Game Over! Score: ${stateRef.current.score||0}`)
        return
      }
      const newSnake = [h, ...snake]
      let newFood = food
      if (h.x===food.x&&h.y===food.y) {
        const sc = (stateRef.current.score||0)+10
        stateRef.current.score = sc; setScore(sc); newFood = placeFood(newSnake)
      } else { newSnake.pop() }
      stateRef.current.snake = newSnake; stateRef.current.food = newFood
      draw(newSnake, newFood)
    }, 110)
  }

  useEffect(() => {
    stateRef.current.score = 0
    draw([{x:10,y:10}], {x:5,y:5})
    const onKey = (e) => {
      if (!stateRef.current.loop) return
      const m = {ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0}}
      if (m[e.key]) { e.preventDefault(); const nd=m[e.key]; const d=stateRef.current.dir; if(nd.x!==-d.x||nd.y!==-d.y) stateRef.current.dir=nd }
    }
    window.addEventListener('keydown', onKey)
    return () => { clearInterval(stateRef.current.loop); window.removeEventListener('keydown', onKey) }
  }, [])

  return (
    <div className={styles.gameWrap}>
      <div className={styles.gameHdr}>
        <div className={styles.scoreLbl}>النتيجة: <span>{score}</span></div>
        <button className="btn btn-green" onClick={startGame}>▶ ابدأ</button>
      </div>
      <div className={styles.cvsWrap}>
        <canvas ref={canvasRef} width={420} height={420} />
        {(!running && msg) && <div className={styles.cvsOv}><h2>🐍 سنيك</h2><p>{msg}</p><small>استخدم أسهم لوحة المفاتيح</small></div>}
      </div>
    </div>
  )
}

/* ── TIC TAC TOE ── */
function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(''))
  const [xTurn, setXTurn] = useState(true)
  const [status, setStatus] = useState('دور: X')
  const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]

  const click = (i) => {
    if (board[i] || status.includes('يفوز') || status.includes('تعادل')) return
    const nb = [...board]; nb[i] = xTurn ? 'X' : 'O'
    setBoard(nb)
    const win = WINS.find(([a,b,c]) => nb[a]&&nb[a]===nb[b]&&nb[a]===nb[c])
    if (win) { setStatus(`${nb[win[0]]} يفوز! 🎉`); return }
    if (nb.every(Boolean)) { setStatus('تعادل! 🤝'); return }
    setXTurn(!xTurn); setStatus(`دور: ${xTurn ? 'O' : 'X'}`)
  }

  const reset = () => { setBoard(Array(9).fill('')); setXTurn(true); setStatus('دور: X') }

  return (
    <div className={styles.tttWrap}>
      <h3>⭕ إكس أو</h3>
      <p className={styles.tttStatus} dangerouslySetInnerHTML={{__html: `<strong>${status}</strong>`}} />
      <div className={styles.tttBoard}>
        {board.map((v,i) => (
          <div key={i} className={`${styles.tttCell} ${v===('X')?styles.x:v===('O')?styles.o:''}`} onClick={()=>click(i)}>{v}</div>
        ))}
      </div>
      <button className="btn btn-ghost" onClick={reset}>🔄 إعادة</button>
    </div>
  )
}

/* ── POMODORO ── */
function Pomodoro() {
  const MODES = { focus:25*60, short:5*60, long:15*60 }
  const [mode, setMode]     = useState('focus')
  const [time, setTime]     = useState(MODES.focus)
  const [running, setRun]   = useState(false)
  const intervalRef = useRef()
  const C = 2*Math.PI*54

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTime(t => { if(t<=1){ clearInterval(intervalRef.current); setRun(false); return 0; } return t-1; })
      }, 1000)
    } else { clearInterval(intervalRef.current) }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const switchMode = (m) => { clearInterval(intervalRef.current); setRun(false); setMode(m); setTime(MODES[m]) }
  const mm = String(Math.floor(time/60)).padStart(2,'0')
  const ss = String(time%60).padStart(2,'0')
  const pct = time / MODES[mode]
  const labels = { focus:'🎯 وقت التركيز', short:'☕ استراحة قصيرة', long:'🌴 استراحة طويلة' }

  return (
    <div className={styles.pomoWrap}>
      <h3>⏱ مؤقت بومودورو</h3>
      <div className={styles.pomoModes}>
        {Object.keys(MODES).map(m => (
          <button key={m} className={`${styles.pomoBtn} ${mode===m?styles.pomoActive:''}`} onClick={()=>switchMode(m)}>
            {m==='focus'?'🎯 تركيز':m==='short'?'☕ قصيرة':'🌴 طويلة'}
          </button>
        ))}
      </div>
      <div className={styles.pomoRing}>
        <svg viewBox="0 0 120 120" className={styles.pomoSvg}>
          <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="4"/>
          <circle cx="60" cy="60" r="54" fill="none" stroke="var(--accent)" strokeWidth="4"
            strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C*(1-pct)}
            style={{transform:'rotate(-90deg)',transformOrigin:'center',transition:'stroke-dashoffset .5s'}}/>
        </svg>
        <div className={styles.pomoTime}>{mm}:{ss}</div>
      </div>
      <p className={styles.pomoLabel}>{labels[mode]}</p>
      <div className={styles.pomoBtns}>
        <button className="btn btn-primary" onClick={()=>setRun(r=>!r)}>{running?'⏸ إيقاف':'▶ ابدأ'}</button>
        <button className="btn btn-ghost" onClick={()=>{setRun(false);setTime(MODES[mode])}}>⏹ إعادة</button>
      </div>
    </div>
  )
}

/* ── MAIN ── */
const FUN_TABS = [
  { id:'snake',    label:'🐍 سنيك'   },
  { id:'ttt',      label:'⭕ إكس أو' },
  { id:'pomodoro', label:'⏱ بومودورو'},
]

export default function FunZone() {
  const [tab, setTab] = useState('snake')
  return (
    <div className={styles.wrap}>
      <div className={styles.secHeader}>
        <h1 className={styles.title}>منطقة المرح 🎮</h1>
        <p className={styles.sub}>استرح قليلاً بين جلسات الدراسة</p>
      </div>
      <div className={styles.funTabs}>
        {FUN_TABS.map(t=>(
          <button key={t.id} className={`${styles.funTab} ${tab===t.id?styles.funActive:''}`} onClick={()=>setTab(t.id)}>{t.label}</button>
        ))}
      </div>
      <div className="card">
        {tab==='snake'    && <SnakeGame/>}
        {tab==='ttt'      && <TicTacToe/>}
        {tab==='pomodoro' && <Pomodoro/>}
      </div>
    </div>
  )
}
