// ── SNAKE GAME ────────────────────────────────────────────────────────────────
(function initSnake() {
  const canvas  = document.getElementById('snake-canvas');
  if (!canvas) return;
  const ctx     = canvas.getContext('2d');
  const overlay = document.getElementById('cvs-ov');
  const ovMsg   = document.getElementById('ov-msg');
  const scoreEl = document.getElementById('snake-score');
  const GRID = 20, COLS = canvas.width / GRID, ROWS = canvas.height / GRID;
  let snake, dir, nextDir, food, score, loop, running = false;

  window.startGame = function() {
    snake = [{x:10,y:10}]; dir = nextDir = {x:1,y:0};
    score = 0; scoreEl.textContent = 0;
    overlay.style.display = 'none'; running = true;
    placeFood(); clearInterval(loop); loop = setInterval(tick, 110);
  };

  function placeFood() {
    do { food = {x:Math.floor(Math.random()*COLS), y:Math.floor(Math.random()*ROWS)}; }
    while (snake.some(s => s.x===food.x && s.y===food.y));
  }

  function tick() {
    dir = nextDir;
    const h = {x: snake[0].x+dir.x, y: snake[0].y+dir.y};
    if (h.x<0||h.x>=COLS||h.y<0||h.y>=ROWS||snake.some(s=>s.x===h.x&&s.y===h.y)) {
      clearInterval(loop); running = false;
      overlay.style.display = 'flex';
      ovMsg.innerHTML = `<h2>💀 انتهت اللعبة!</h2><p>النتيجة: ${score}</p>`;
      return;
    }
    snake.unshift(h);
    if (h.x===food.x && h.y===food.y) { score+=10; scoreEl.textContent=score; placeFood(); }
    else snake.pop();
    draw();
  }

  function draw() {
    ctx.fillStyle='#080c16'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='rgba(255,255,255,.025)';
    for(let x=0;x<COLS;x++) for(let y=0;y<ROWS;y++) ctx.fillRect(x*GRID+9,y*GRID+9,2,2);
    // Food
    ctx.fillStyle='#ef4444';
    ctx.beginPath(); ctx.arc(food.x*GRID+GRID/2,food.y*GRID+GRID/2,GRID/2-2,0,Math.PI*2); ctx.fill();
    // Snake
    snake.forEach((s,i) => {
      ctx.fillStyle = i===0 ? '#34d399' : i<3 ? '#10b981' : '#059669';
      if (ctx.roundRect) {
        ctx.beginPath(); ctx.roundRect(s.x*GRID+1,s.y*GRID+1,GRID-2,GRID-2,4); ctx.fill();
      } else {
        ctx.fillRect(s.x*GRID+1,s.y*GRID+1,GRID-2,GRID-2);
      }
    });
  }

  document.addEventListener('keydown', e => {
    if (!running) return;
    const m = {ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0}};
    if (m[e.key]) { e.preventDefault(); const nd=m[e.key]; if(nd.x!==-dir.x||nd.y!==-dir.y) nextDir=nd; }
  });

  // Safe init - always set state before draw
  food  = { x: 5, y: 5 };
  snake = [{ x: 10, y: 10 }];
  dir   = { x: 1, y: 0 };
  draw();
})();

// ── TIC TAC TOE ───────────────────────────────────────────────────────────────
(function() {
  let board = Array(9).fill('');
  let xTurn = true, gameOver = false;
  const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

  function checkWinner() {
    for (const [a,b,c] of WINS) {
      if (board[a] && board[a]===board[b] && board[a]===board[c]) return board[a];
    }
    return board.every(Boolean) ? 'draw' : null;
  }

  window.tttClick = function(i) {
    if (board[i] || gameOver) return;
    board[i] = xTurn ? 'X' : 'O';
    xTurn = !xTurn;
    renderTTT();
    const w = checkWinner();
    const status = document.getElementById('ttt-status');
    if (w) {
      gameOver = true;
      if (status) status.innerHTML = w==='draw' ? '<strong>تعادل! 🤝</strong>' : `<strong>${w} يفوز! 🎉</strong>`;
    } else if (status) {
      status.innerHTML = `دور: <strong>${xTurn?'X':'O'}</strong>`;
    }
  };

  window.tttReset = function() {
    board = Array(9).fill(''); xTurn = true; gameOver = false;
    renderTTT();
    const status = document.getElementById('ttt-status');
    if (status) status.innerHTML = `دور: <strong>X</strong>`;
  };

  function renderTTT() {
    document.querySelectorAll('.ttt-cell').forEach((cell, i) => {
      cell.textContent = board[i];
      cell.className = 'ttt-cell' + (board[i] ? ' taken ' + board[i].toLowerCase() : '');
    });
  }

  window.tttReset();
})();

// ── POMODORO TIMER ────────────────────────────────────────────────────────────
(function() {
  const MODES = { focus: 25*60, short: 5*60, long: 15*60 };
  let mode = 'focus', timeLeft = MODES.focus, timerInterval = null, running = false;
  const circumference = 2 * Math.PI * 54;

  function getEls() {
    return {
      display: document.getElementById('pomo-display'),
      label:   document.getElementById('pomo-mode-label'),
      circle:  document.getElementById('pomo-circle'),
      startBtn:document.getElementById('pomo-start'),
    };
  }

  function updateDisplay() {
    const {display, label, circle} = getEls();
    const m = Math.floor(timeLeft/60).toString().padStart(2,'0');
    const s = (timeLeft%60).toString().padStart(2,'0');
    if (display) display.textContent = `${m}:${s}`;
    if (label) label.textContent = mode === 'focus' ? '🎯 وقت التركيز' : mode==='short'?'☕ استراحة قصيرة':'🌴 استراحة طويلة';
    if (circle) {
      const pct = timeLeft / MODES[mode];
      circle.style.strokeDashoffset = circumference * (1 - pct);
    }
  }

  window.pomoSetMode = function(m) {
    mode = m; timeLeft = MODES[m];
    clearInterval(timerInterval); running = false;
    const {startBtn} = getEls();
    if (startBtn) startBtn.textContent = '▶ ابدأ';
    document.querySelectorAll('.pomo-mode-btn').forEach(b => b.classList.remove('active'));
    const btn = document.getElementById('pomo-' + m);
    if (btn) btn.classList.add('active');
    updateDisplay();
  };

  window.pomoToggle = function() {
    const {startBtn} = getEls();
    if (running) {
      clearInterval(timerInterval); running = false;
      if (startBtn) startBtn.textContent = '▶ استمر';
    } else {
      running = true;
      if (startBtn) startBtn.textContent = '⏸ إيقاف';
      timerInterval = setInterval(() => {
        timeLeft--;
        updateDisplay();
        if (timeLeft <= 0) {
          clearInterval(timerInterval); running = false;
          if (startBtn) startBtn.textContent = '▶ ابدأ';
          if (typeof toast === 'function') toast('انتهى الوقت! 🎉', 'success');
          window.addPoints && window.addPoints(15);
        }
      }, 1000);
    }
  };

  window.pomoReset = function() {
    clearInterval(timerInterval); running = false; timeLeft = MODES[mode];
    const {startBtn} = getEls();
    if (startBtn) startBtn.textContent = '▶ ابدأ';
    updateDisplay();
  };

  // Init circle
  const initCircle = () => {
    const c = document.getElementById('pomo-circle');
    if (c) { c.style.strokeDasharray = circumference; c.style.strokeDashoffset = 0; }
    updateDisplay();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCircle);
  else initCircle();
})();
