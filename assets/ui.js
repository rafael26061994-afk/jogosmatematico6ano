/* =========================================================
   LABORATÓRIO DIGITAL PIPA — 6º ANO (v13)
   Acessibilidade (botão ♿ único), Caderno de Rascunho, Áudio,
   Medalhas, Estrelas, Selo de Mestre Lógico, Desafios embaralhados,
   Previsão (1 por jogada), Dica em 3 degraus, Semente da Turma,
   Matriz BNCC, Painel do Professor com habilidades reais & CSV.
   A vitória é registrada por EVENTO do jogo (pipaEndMatch), nunca
   pela leitura do texto da tela.
   ========================================================= */

(function () {
  const FONT_KEY = 'pipa6_font_pct';
  const THEME_KEY = 'pipa6_theme_mode';
  const DYSLEXIA_KEY = 'pipa6_dyslexia_mode';
  const AUTO_TTS_KEY = 'pipa6_auto_tts';
  const SOUND_KEY = 'pipa6_sound_on';
  const PROGRESS_KEY_V5 = 'pipa6_progress_v5';
  const PROGRESS_KEY = 'pipa6_progress_v6';
  const AI_DIFF_KEY = 'pipa6_ai_diff';
  const PLAY_MODE_KEY = 'pipa6_play_mode';
  const SEED_KEY = 'pipa6_class_seed';
  const SCRATCH_KEY = 'pipa6_scratchpad_text';

  let fontPct = parseInt(localStorage.getItem(FONT_KEY) || '100', 10);
  let themeMode = localStorage.getItem(THEME_KEY) || 'default';
  let dyslexiaMode = localStorage.getItem(DYSLEXIA_KEY) === 'true';
  let autoSpeak = localStorage.getItem(AUTO_TTS_KEY) === 'true';
  let soundOn = localStorage.getItem(SOUND_KEY) !== 'false';
  let lastSpokenText = '';
  let audioCtx = null;

  const MEDAL_CATALOG = {
    'lets-go': { title: 'Escalador Probabilístico', icon: '🐒', game: "Let's Go" },
    'decifrando-codigos': { title: 'Detetive dos Intervalos', icon: '🔐', game: 'Decifrando Códigos' },
    'gamao': { title: 'Estrategista dos Dados', icon: '🎲', game: 'Gamão' },
    'equilibrio': { title: 'Arquiteto Hexagonal', icon: '⬡', game: 'Equilíbrio' },
    'formas-e-cores': { title: 'Mestre dos Poliominós', icon: '🧩', game: 'Formas e Cores' },
    'quatro-elementos': { title: 'Guardião Elemental', icon: '🔥', game: 'Quatro Elementos' },
    'mancala': { title: 'Sábio da Divisão', icon: '🌱', game: 'Mancala' }
  };

  window.MEDAL_CATALOG = MEDAL_CATALOG;

  /* ---------------- GERADOR DETERMINÍSTICO (SEMENTE DA TURMA) ---------------- */
  function hashSeedString(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }

  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let activeSeed = '';
  let seededPrng = null;

  function initSeedFromUrlOrStorage() {
    const params = new URLSearchParams(window.location.search);
    const urlSeed = (params.get('seed') || '').trim().toUpperCase();
    const savedSeed = (sessionStorage.getItem(SEED_KEY) || '').trim().toUpperCase();
    const chosen = urlSeed || savedSeed;
    if (chosen) {
      window.applyClassSeed(chosen, false);
    }
  }

  window.getActiveClassSeed = function () {
    return activeSeed;
  };

  window.applyClassSeed = function (seedCode, reloadAfter = true) {
    const clean = (seedCode || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    activeSeed = clean;
    if (clean) {
      sessionStorage.setItem(SEED_KEY, clean);
      const seedGen = hashSeedString(clean);
      seededPrng = mulberry32(seedGen());
    } else {
      sessionStorage.removeItem(SEED_KEY);
      seededPrng = null;
    }
    if (reloadAfter) {
      const url = new URL(window.location.href);
      if (clean) url.searchParams.set('seed', clean);
      else url.searchParams.delete('seed');
      window.location.href = url.toString();
    }
  };

  window.generateRandomClassSeed = function () {
    const code = 'PIPA-' + Math.floor(1000 + Math.random() * 9000);
    window.applyClassSeed(code, true);
  };

  window.gameRand = function () {
    return seededPrng ? seededPrng() : Math.random();
  };

  initSeedFromUrlOrStorage();

  /* ---------------- SISTEMA DE SOM (WEB AUDIO API) ---------------- */
  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  window.playSfx = function (type, stepIndex = 0) {
    if (!soundOn) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      const tone = (freq, dur, wave = 'sine', delay = 0, vol = 0.14) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(vol, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur);
      };

      if (type === 'click') {
        tone(520, 0.06, 'sine', 0, 0.09);
      } else if (type === 'step') {
        const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99];
        tone(scale[stepIndex % scale.length], 0.07, 'sine', 0, 0.09);
      } else if (type === 'dice') {
        [240, 320, 280, 410, 360].forEach((f, idx) => tone(f, 0.05, 'triangle', idx * 0.045, 0.12));
      } else if (type === 'success') {
        tone(523.25, 0.12, 'triangle', 0, 0.14);
        tone(659.25, 0.16, 'triangle', 0.09, 0.14);
      } else if (type === 'bonus') {
        tone(587.33, 0.10, 'sine', 0, 0.14);
        tone(783.99, 0.12, 'sine', 0.08, 0.14);
        tone(1046.5, 0.22, 'sine', 0.16, 0.15);
      } else if (type === 'error') {
        tone(220, 0.14, 'sawtooth', 0, 0.10);
        tone(175, 0.18, 'sawtooth', 0.11, 0.10);
      } else if (type === 'win') {
        tone(523.25, 0.13, 'triangle', 0, 0.16);
        tone(659.25, 0.13, 'triangle', 0.11, 0.16);
        tone(783.99, 0.13, 'triangle', 0.22, 0.16);
        tone(1046.5, 0.35, 'triangle', 0.33, 0.18);
      }
    } catch (e) {}
  };

  window.toggleSoundSfx = function () {
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, String(soundOn));
    updateSoundBtn();
    if (soundOn) window.playSfx('success');
  };

  function updateSoundBtn() {
    const btn = document.getElementById('btnSoundToggle');
    if (!btn) return;
    btn.textContent = soundOn ? '🔔 Sons: ON' : '🔕 Sons: OFF';
    btn.classList.toggle('active', soundOn);
  }

  /* ---------------- CELEBRAÇÃO (CONFETES) ---------------- */
  window.launchConfetti = function () {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    const colors = ['#2563eb', '#0d9488', '#f59e0b', '#ec4899', '#8b5cf6', '#10b981'];
    for (let i = 0; i < 65; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
      p.style.animationDelay = (Math.random() * 0.35) + 's';
      container.appendChild(p);
    }
    document.body.appendChild(container);
    setTimeout(() => container.remove(), 3800);
  };

  /* ---------------- MEDALHAS, PONTOS DE LÓGICA & SELO MESTRE LÓGICO ---------------- */
  let sessionLogicPoints = 0;
  let winRecordedThisMatch = false;

  window.getStudentProgress = function () {
    try {
      let raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || 'null');
      if (!raw) {
        const v5 = JSON.parse(localStorage.getItem(PROGRESS_KEY_V5) || '{}');
        raw = {
          wins: v5.wins || {},
          totalWins: v5.totalWins || 0,
          logicPoints: 0,
          logicSeals: {}
        };
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(raw));
      }
      return {
        wins: raw.wins || {},
        totalWins: raw.totalWins || 0,
        logicPoints: raw.logicPoints || 0,
        logicSeals: raw.logicSeals || {},
        played: raw.played || {},
        stars: raw.stars || {}
      };
    } catch (e) {
      return { wins: {}, totalWins: 0, logicPoints: 0, logicSeals: {}, played: {}, stars: {} };
    }
  };

  window.pipaSaveProgressPatch = function (patch) {
    const prog = window.getStudentProgress();
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(Object.assign(prog, patch)));
    } catch (e) { /* armazenamento cheio ou bloqueado */ }
  };

  window.pipaResetSessionPoints = function () {
    sessionLogicPoints = 0;
    winRecordedThisMatch = false;
    const path = window.location.pathname;
    updateLogicHud(Object.keys(MEDAL_CATALOG).find((s) => path.includes(s)));
  };

  window.addLogicPoints = function (pts, reason = '') {
    sessionLogicPoints += pts;
    const prog = window.getStudentProgress();
    prog.logicPoints = (prog.logicPoints || 0) + pts;

    const path = window.location.pathname;
    const slug = Object.keys(MEDAL_CATALOG).find((s) => path.includes(s));
    if (slug && sessionLogicPoints >= 10 && !prog.logicSeals[slug]) {
      prog.logicSeals[slug] = true;
    }
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog));
    updateLogicHud(slug);
    return sessionLogicPoints;
  };

  function updateLogicHud(slug) {
    const badge = document.getElementById('logicPointsHud');
    const prog = window.getStudentProgress();
    const hasSeal = slug ? !!prog.logicSeals[slug] : false;
    if (badge) {
      badge.innerHTML = `🧠 <strong>${sessionLogicPoints}</strong>${hasSeal ? ' 💎' : ''}`;
      badge.title = `Pontos de lógica nesta partida: ${sessionLogicPoints} (total: ${prog.logicPoints}). ${hasSeal ? 'Selo Mestre Lógico conquistado.' : 'Selo 💎: vencer com 6 pontos na partida (ou chegar a 10).'}`;
    }
  }

  window.updateHudStars = function () {
    const el = document.getElementById('hudStars');
    if (!el) return;
    const path = window.location.pathname;
    const slug = Object.keys(MEDAL_CATALOG).find((s) => path.includes(s));
    const prog = window.getStudentProgress();
    const st = (slug && prog.stars && prog.stars[slug]) || [false, false, false];
    el.textContent = st.map((v) => (v ? '⭐' : '☆')).join('');
  };

  /* Chamado só por pipaEndMatch (evento do jogo). Vale uma vez por partida. */
  window.recordGameWin = function (gameSlug) {
    if (winRecordedThisMatch) return null;
    winRecordedThisMatch = true;
    const prog = window.getStudentProgress();
    const isFirst = !prog.wins[gameSlug];
    prog.wins[gameSlug] = (prog.wins[gameSlug] || 0) + 1;
    prog.totalWins += 1;

    const earnedSealNow =
      !prog.logicSeals[gameSlug] &&
      (sessionLogicPoints >= 6 || window.getAiDifficulty() === 'mestre');
    if (earnedSealNow) {
      prog.logicSeals[gameSlug] = true;
    }

    localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog));
    updateLogicHud(gameSlug);
    window.playSfx('win');
    window.launchConfetti();
    const banner = document.getElementById('statusBanner');
    if (banner) banner.classList.add('win-glow');
    return { isFirst, earnedSealNow, medal: MEDAL_CATALOG[gameSlug] };
  };

  window.resetStudentProgress = function () {
    if (confirm('Deseja zerar todas as medalhas, selos lógicos e vitórias salvas neste navegador?')) {
      localStorage.removeItem(PROGRESS_KEY);
      localStorage.removeItem(PROGRESS_KEY_V5);
      location.reload();
    }
  };

  /* ---------------- RENDERIZADOR DE DADO COM PINTAS ---------------- */
  window.renderPipDie = function (val, rolling = false) {
    const map = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    const active = map[val] || [];
    let cells = '';
    for (let i = 0; i < 9; i++) {
      if (active.includes(i)) {
        const isRed = (val === 1 || val === 4) && i === 4;
        cells += `<span class="pip-dot ${isRed ? 'red' : ''}"></span>`;
      } else {
        cells += '<span></span>';
      }
    }
    return `<div class="pip-die ${rolling ? 'rolling' : ''}" aria-label="Dado face ${val}">${cells}</div>`;
  };

  /* ---------------- ACESSIBILIDADE VISUAL, DISLEXIA, VOZ & RASCUNHO ---------------- */
  function applyFont() {
    fontPct = Math.max(85, Math.min(135, fontPct));
    document.documentElement.style.fontSize = fontPct + '%';
    localStorage.setItem(FONT_KEY, String(fontPct));
  }

  function applyTheme() {
    document.body.classList.remove('theme-white', 'theme-contrast');
    if (themeMode === 'white') document.body.classList.add('theme-white');
    if (themeMode === 'contrast') document.body.classList.add('theme-contrast');
    localStorage.setItem(THEME_KEY, themeMode);

    document.body.classList.toggle('theme-dyslexia', dyslexiaMode);
    localStorage.setItem(DYSLEXIA_KEY, String(dyslexiaMode));

    const btnW = document.getElementById('btnThemeWhite');
    const btnC = document.getElementById('btnThemeContrast');
    const btnD = document.getElementById('btnDyslexiaMode');
    if (btnW) btnW.classList.toggle('active', themeMode === 'white');
    if (btnC) btnC.classList.toggle('active', themeMode === 'contrast');
    if (btnD) {
      btnD.classList.toggle('active', dyslexiaMode);
      btnD.textContent = dyslexiaMode ? '📖 Leitura Focada: ON' : '📖 Leitura Focada';
    }
  }

  window.changeFontSize = function (delta) {
    if (delta === 0) fontPct = 100;
    else fontPct += delta;
    applyFont();
    window.playSfx('click');
  };

  window.toggleThemeMode = function (mode) {
    themeMode = themeMode === mode ? 'default' : mode;
    applyTheme();
    window.playSfx('click');
  };

  window.toggleDyslexiaMode = function () {
    dyslexiaMode = !dyslexiaMode;
    applyTheme();
    window.playSfx('click');
  };

  function cleanTextForSpeech(raw) {
    if (!raw) return '';
    return raw
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
      .replace(/→/g, ' para ')
      .replace(/×/g, ' vezes ')
      .replace(/÷/g, ' dividido por ')
      .replace(/≤/g, ' menor ou igual a ')
      .replace(/≥/g, ' maior ou igual a ')
      .replace(/≠/g, ' diferente de ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  window.speakText = function (text, force = true) {
    if (!('speechSynthesis' in window)) {
      if (force) alert('Seu navegador não suporta leitura em voz alta.');
      return;
    }
    const clean = cleanTextForSpeech(text);
    if (!clean) return;
    if (!force && clean === lastSpokenText) return;
    lastSpokenText = clean;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'pt-BR';
    utter.rate = 1.02;
    utter.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const ptVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes('pt-br')) ||
                    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('pt'));
    if (ptVoice) utter.voice = ptVoice;

    window.speechSynthesis.speak(utter);
  };

  window.stopSpeaking = function () {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  };

  window.speakElement = function (elOrId) {
    const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
    if (!el) return;
    window.speakText(el.innerText || el.textContent, true);
  };

  window.speakWholePage = function () {
    const main = document.querySelector('.container') || document.body;
    window.speakText(main.innerText || main.textContent, true);
  };

  window.toggleAutoSpeak = function () {
    autoSpeak = !autoSpeak;
    localStorage.setItem(AUTO_TTS_KEY, String(autoSpeak));
    updateAutoSpeakBtn();
    if (autoSpeak) {
      window.speakText('Leitura automática ativada.', true);
    } else {
      window.stopSpeaking();
    }
  };

  function updateAutoSpeakBtn() {
    const btn = document.getElementById('btnAutoTts');
    if (!btn) return;
    btn.classList.toggle('active', autoSpeak);
    btn.textContent = autoSpeak ? '🗣️ Voz Auto: ON' : '🗣️ Voz Auto: OFF';
  }

  window.openVLibras = function () {
    const vwBtn = document.querySelector('[vw-access-button]');
    if (vwBtn) {
      vwBtn.click();
    } else {
      alert('O intérprete VLibras aparece no botão azul na lateral direita da tela quando conectado à internet.');
    }
  };

  /* ---------------- CADERNO DE RASCUNHO MATEMÁTICO (FASE 4) ---------------- */
  function injectScratchpad() {
    if (document.getElementById('pipaScratchpad')) return;
    const savedNotes = sessionStorage.getItem(SCRATCH_KEY) || '';
    const pad = document.createElement('aside');
    pad.id = 'pipaScratchpad';
    pad.className = 'pipa-scratchpad';
    pad.setAttribute('aria-label', 'Caderno de Rascunho Matemático');
    pad.style.display = 'none';
    pad.innerHTML = `
      <div class="scratch-header">
        <strong>🧮 Caderno de Rascunho Matemático</strong>
        <button type="button" class="btn-speak-mini" onclick="toggleScratchpad()" title="Fechar rascunho">✕</button>
      </div>
      <div class="scratch-calc-row">
        <input type="text" id="scratchExprInput" placeholder="Ex: 13*1 + 2 ou 121/484" aria-label="Expressão numérica para calcular" onkeydown="if(event.key==='Enter') evalScratchExpr()">
        <button type="button" class="btn btn-primary" style="padding:5px 10px;font-size:0.82rem;" onclick="evalScratchExpr()">=</button>
      </div>
      <div class="scratch-quick-keys">
        <button type="button" onclick="insertScratchToken(' + ')">+</button>
        <button type="button" onclick="insertScratchToken(' - ')">−</button>
        <button type="button" onclick="insertScratchToken(' * ')">×</button>
        <button type="button" onclick="insertScratchToken(' / ')">÷</button>
        <button type="button" onclick="insertScratchToken('13 * ')">13×</button>
        <button type="button" onclick="insertScratchToken('/ 36')">/36</button>
        <button type="button" onclick="insertScratchToken('/ 52')">/52</button>
        <button type="button" onclick="insertScratchToken('/ 484')">/484</button>
      </div>
      <div id="scratchCalcResult" class="scratch-result">Digite uma conta acima ou anote sua hipótese abaixo:</div>
      <textarea id="scratchNotesArea" rows="4" placeholder="Anote aqui seus cálculos, restos por 13, múltiplos ou intervalos...">${savedNotes}</textarea>
      <div style="display:flex;justify-content:space-between;gap:6px;margin-top:6px;">
        <button type="button" class="a11y-btn" style="background:#e2e8f0;color:#0f172a;border-color:#94a3b8;" onclick="clearScratchpad()">🗑️ Limpar</button>
        <button type="button" class="a11y-btn" style="background:#dbeafe;color:#1e3a8a;border-color:#93c5fd;" onclick="sendScratchToFicha()">📥 Enviar p/ Ficha 🟢</button>
      </div>
    `;
    document.body.appendChild(pad);

    const ta = document.getElementById('scratchNotesArea');
    ta.addEventListener('input', () => {
      sessionStorage.setItem(SCRATCH_KEY, ta.value);
    });
  }

  window.toggleScratchpad = function () {
    injectScratchpad();
    const pad = document.getElementById('pipaScratchpad');
    const btn = document.getElementById('btnScratchToggle');
    const open = pad.style.display === 'none';
    pad.style.display = open ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', open);
    window.playSfx('click');
  };

  window.insertScratchToken = function (tok) {
    const inp = document.getElementById('scratchExprInput');
    if (!inp) return;
    inp.value += tok;
    inp.focus();
  };

  window.evalScratchExpr = function () {
    const inp = document.getElementById('scratchExprInput');
    const resBox = document.getElementById('scratchCalcResult');
    if (!inp || !resBox) return;
    const raw = (inp.value || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.').trim();
    if (!raw) return;
    if (!/^[0-9+\-*/().\s]+$/.test(raw)) {
      resBox.textContent = '⚠️ Use apenas números e operadores (+, -, *, /, parênteses).';
      return;
    }
    try {
      const val = Function('"use strict"; return (' + raw + ')')();
      if (typeof val === 'number' && isFinite(val)) {
        const rounded = Number.isInteger(val) ? val : Number(val.toFixed(4));
        const pct = (val > 0 && val <= 1) ? ` (${(val * 100).toFixed(1)}%)` : '';
        resBox.innerHTML = `✅ Resultado: <strong>${raw} = ${rounded}${pct}</strong>`;
        const ta = document.getElementById('scratchNotesArea');
        if (ta) {
          ta.value += (ta.value ? '\n' : '') + `${raw} = ${rounded}${pct}`;
          sessionStorage.setItem(SCRATCH_KEY, ta.value);
        }
        window.playSfx('success');
      } else {
        resBox.textContent = '⚠️ Expressão inválida.';
      }
    } catch (e) {
      resBox.textContent = '⚠️ Verifique os parênteses ou operadores.';
    }
  };

  window.clearScratchpad = function () {
    const inp = document.getElementById('scratchExprInput');
    const ta = document.getElementById('scratchNotesArea');
    const resBox = document.getElementById('scratchCalcResult');
    if (inp) inp.value = '';
    if (ta) ta.value = '';
    if (resBox) resBox.textContent = 'Rascunho limpo.';
    sessionStorage.removeItem(SCRATCH_KEY);
  };

  window.sendScratchToFicha = function () {
    const ta = document.getElementById('scratchNotesArea');
    const ficha = document.getElementById('fichaReflection');
    if (!ta || !ta.value.trim()) {
      alert('Escreva ou calcule algo no rascunho primeiro!');
      return;
    }
    if (ficha) {
      ficha.value += (ficha.value ? '\n' : '') + '[Rascunho]: ' + ta.value.trim();
      window.openGreenEval();
    } else {
      navigator.clipboard?.writeText(ta.value.trim());
      alert('Rascunho copiado! Abra um jogo e cole na Ficha Verde (🟢).');
    }
  };

  function injectA11yBar() {
    if (document.getElementById('pipaA11yBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pipaA11yBtn';
    btn.className = 'a11y-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'pipaA11yBar');
    btn.title = 'Acessibilidade: fonte, contraste, leitura em voz alta, Libras e rascunho';
    btn.innerHTML = '♿<span class="sr-only"> Acessibilidade</span>';
    btn.onclick = () => window.toggleA11yPanel();

    const bar = document.createElement('div');
    bar.id = 'pipaA11yBar';
    bar.className = 'a11y-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Acessibilidade');
    bar.innerHTML = `
      <div class="a11y-head"><strong>♿ Acessibilidade</strong><button type="button" class="a11y-btn" onclick="toggleA11yPanel(false)" aria-label="Fechar">✕</button></div>
      <div class="a11y-grid">
        <button type="button" class="a11y-btn" onclick="changeFontSize(-10)" title="Diminuir fonte">A−</button>
        <button type="button" class="a11y-btn" onclick="changeFontSize(0)" title="Tamanho normal">A</button>
        <button type="button" class="a11y-btn" onclick="changeFontSize(10)" title="Aumentar fonte">A+</button>
        <button type="button" id="btnThemeWhite" class="a11y-btn" onclick="toggleThemeMode('white')">⚪ Fundo branco</button>
        <button type="button" id="btnThemeContrast" class="a11y-btn" onclick="toggleThemeMode('contrast')">🌓 Alto contraste</button>
        <button type="button" id="btnDyslexiaMode" class="a11y-btn" onclick="toggleDyslexiaMode()">📖 Leitura focada</button>
        <button type="button" id="btnScratchToggle" class="a11y-btn" onclick="toggleScratchpad()">🧮 Rascunho</button>
        <button type="button" id="btnSoundToggle" class="a11y-btn" onclick="toggleSoundSfx()">🔔 Sons: ON</button>
        <button type="button" class="a11y-btn tts-btn" onclick="speakWholePage()">🔊 Ouvir página</button>
        <button type="button" id="btnAutoTts" class="a11y-btn" onclick="toggleAutoSpeak()">🗣️ Voz auto: OFF</button>
        <button type="button" class="a11y-btn tts-stop" onclick="stopSpeaking()">⏹ Parar voz</button>
        <button type="button" class="a11y-btn libras-btn" onclick="openVLibras()">🤟 Libras</button>
      </div>
    `;
    const actions = document.querySelector('.game-topbar .topbar-actions');
    if (actions) {
      actions.insertBefore(btn, actions.firstChild);
    } else {
      btn.classList.add('a11y-toggle-floating');
      document.body.appendChild(btn);
    }
    document.body.appendChild(bar);
    updateAutoSpeakBtn();
    updateSoundBtn();
    applyTheme();
  }

  window.toggleA11yPanel = function (force) {
    const bar = document.getElementById('pipaA11yBar');
    const btn = document.getElementById('pipaA11yBtn');
    if (!bar) return;
    const open = typeof force === 'boolean' ? force : !bar.classList.contains('open');
    bar.classList.toggle('open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
  };

  function injectVLibras() {
    if (document.querySelector('[vw]')) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <div vw class="enabled">
        <div vw-access-button class="active"></div>
        <div vw-plugin-wrapper>
          <div class="vw-plugin-top-wrapper"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);

    const script = document.createElement('script');
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.onload = function () {
      if (window.VLibras && window.VLibras.Widget) {
        new window.VLibras.Widget('https://vlibras.gov.br/app');
      }
    };
    document.body.appendChild(script);
  }

  /* A leitura em voz alta acompanha a faixa de status.
     A vitória NÃO é mais detectada pelo texto: cada jogo chama pipaEndMatch(). */
  function observeStatusBanner() {
    const banner = document.getElementById('statusBanner');
    if (!banner) return;
    const obs = new MutationObserver(() => {
      if (!autoSpeak) return;
      const txt = banner.innerText || banner.textContent || '';
      window.speakText(txt, false);
    });
    obs.observe(banner, { childList: true, characterData: true, subtree: true });
  }

  /* =========================================================
     BANCO DE DESAFIOS (5 POR JOGO), PREVISÃO E DICAS EM 3 DEGRAUS
     v11: alternativas curtas e de tamanho parecido, embaralhadas
     na tela; cada erro tem um retorno específico ("why").
     ========================================================= */
  const GAME_META_DB = {
    'lets-go': {
      title: "Let's Go — Escalada Probabilística",
      challenges: [
        {
          skill: 'Probabilidade',
          prompt: 'Antes de rolar: qual soma de 2 dados tem a MAIOR chance de sair?',
          options: [
            { label: 'Soma 7', ok: true },
            { label: 'Soma 2', why: 'A soma 2 só sai com 1 + 1: um jeito em 36.' },
            { label: 'Soma 12', why: 'A soma 12 só sai com 6 + 6: um jeito em 36.' },
            { label: 'Todas têm a mesma chance', why: 'Conte os jeitos: a soma 7 tem 6, a soma 2 tem só 1.' }
          ],
          feedback: 'A soma 7 sai de 6 jeitos em 36: (1,6), (2,5), (3,4), (4,3), (5,2) e (6,1).'
        },
        {
          skill: 'Contagem',
          prompt: 'Quantos resultados diferentes existem ao lançar 2 dados (o 1º dado e o 2º dado)?',
          options: [
            { label: '36 resultados', ok: true },
            { label: '12 resultados', why: 'Você somou 6 + 6. Cada face do 1º dado combina com as 6 do 2º: 6 × 6.' },
            { label: '11 resultados', why: '11 é a quantidade de SOMAS diferentes (2 a 12), não de resultados.' },
            { label: '21 resultados', why: '21 trata (2,5) e (5,2) como iguais; com dois dados, são resultados diferentes.' }
          ],
          feedback: 'Princípio multiplicativo: 6 resultados no 1º dado × 6 no 2º = 36 pares.'
        },
        {
          skill: 'Probabilidade',
          prompt: 'Qual é a probabilidade de sair soma 2 com 2 dados?',
          options: [
            { label: '1/36', ok: true },
            { label: '2/36', why: 'Só existe o par (1,1); trocar a ordem dá o mesmo par.' },
            { label: '1/6', why: '1/6 é a chance de UM dado dar 1, não de os dois darem 1.' },
            { label: '1/11', why: 'As 11 somas não têm a mesma chance; a soma 2 é das mais raras.' }
          ],
          feedback: 'Só o par (1,1) dá soma 2: 1 caso favorável em 36 possíveis.'
        },
        {
          skill: 'Eliminação',
          prompt: 'Você rolou [2, 3, 5, 6]. Qual dupla de somas NÃO pode ser formada?',
          options: [
            { label: '6 e 10', ok: true },
            { label: '5 e 11', why: 'Pode: 2 + 3 = 5 e 5 + 6 = 11.' },
            { label: '7 e 9', why: 'Pode: 2 + 5 = 7 e 3 + 6 = 9.' },
            { label: '8 e 8', why: 'Pode: 2 + 6 = 8 e 3 + 5 = 8.' }
          ],
          feedback: 'Com 4 dados só há 3 agrupamentos: (2+3, 5+6), (2+5, 3+6) e (2+6, 3+5). Nenhum dá 6 e 10.'
        },
        {
          skill: 'Probabilidade',
          prompt: 'Por que a coluna 7 tem 13 degraus e as colunas 2 e 12 têm só 3?',
          options: [
            { label: 'Somas que saem mais têm trilhas mais longas', ok: true },
            { label: 'O tamanho de cada trilha foi sorteado no início', why: 'As trilhas são sempre iguais: 3, 5, 7, 9, 11, 13, 11, 9, 7, 5, 3.' },
            { label: 'Porque o 7 é ímpar e o 2 e o 12 são pares', why: 'As colunas 3 e 11 também são ímpares e são curtas.' },
            { label: 'Cada trilha tem o dobro do número da soma', why: 'O dobro de 7 é 14, não 13; e a coluna 2 teria 4 degraus.' }
          ],
          feedback: 'A soma 7 sai mais vezes, então a trilha dela é mais longa. Mas não é proporcional: 13 : 3 não é igual a 6 : 1.'
        }
      ],
      prediction: {
        skill: 'Probabilidade',
        prompt: '🎯 Na próxima rolagem de 4 dados, que tipo de soma tem mais chance de aparecer em algum agrupamento?',
        options: [
          { label: 'Uma soma do meio: 6, 7 ou 8', ok: true },
          { label: 'Uma soma da ponta (2 ou 12)', why: '2 e 12 têm só 1 jeito cada em 36.' },
          { label: 'Uma soma maior que 12', why: 'Dois dados somam no máximo 6 + 6 = 12.' },
          { label: 'Todas têm a mesma chance', why: 'O centro concentra 16 dos 36 pares (6, 7 e 8).' }
        ],
        feedback: 'As somas 6, 7 e 8 juntam 5 + 6 + 5 = 16 dos 36 pares.'
      },
      hintLadder: [
        'Pergunta: suas colunas ativas são do centro (6, 7, 8) ou das pontas (2, 3, 11, 12)? Quais saem mais?',
        { focus: '#oraclePanel', text: 'Olhe o Oráculo destacado: quantos dos 36 pares ainda fazem seus macaquinhos subirem?' },
        'Exemplo parecido: com macaquinhos nas colunas 2, 3 e 12, só 1 + 2 + 1 = 4 pares em 36 servem. Com 6, 7 e 8, são 5 + 6 + 5 = 16.'
      ],
      yellowHint: 'Combine somas do centro (6, 7, 8) para subir rápido e pare quando suas 3 colunas ativas forem raras.',
      greenQuestion: 'Qual combinação de dados foi mais importante e em que momento você decidiu parar e salvar?'
    },
    'decifrando-codigos': {
      title: 'Decifrando Códigos — Intervalos e Desigualdades',
      challenges: [
        {
          skill: 'Dedução',
          prompt: 'Uma peça oculta está entre a 5 Branca (à esquerda) e a 7 Preta (à direita). Que valores ela pode ter?',
          options: [
            { label: 'Só o 6 (Preta ou Branca)', ok: true },
            { label: '5, 6 ou 7', why: '5 Branca e 7 Preta são as vizinhas; a peça fica estritamente entre elas.' },
            { label: 'Só a 6 Preta', why: 'A 6 Branca também fica entre a 5 Branca e a 7 Preta.' },
            { label: 'Qualquer número de 0 a 11', why: 'A ordem crescente limita: maior que 5 Branca e menor que 7 Preta.' }
          ],
          feedback: 'Entre 5 Branca e 7 Preta cabem só 6 Preta e 6 Branca.'
        },
        {
          skill: 'Ordenação',
          prompt: 'Há duas peças com o número 8, uma Preta e uma Branca. Qual fica mais à esquerda?',
          options: [
            { label: 'A 8 Preta', ok: true },
            { label: 'A 8 Branca', why: 'No empate de número, a Preta sempre vem antes da Branca.' },
            { label: 'Depende do sorteio', why: 'A regra é fixa: Preta antes de Branca.' },
            { label: 'Tanto faz a posição', why: 'A posição importa: ela é uma pista para deduzir.' }
          ],
          feedback: 'Regra de desempate: 8 Preta < 8 Branca.'
        },
        {
          skill: 'Dedução',
          prompt: 'Uma peça oculta Branca está logo depois da 4 Branca. Qual é o MENOR valor possível para ela?',
          options: [
            { label: '5 Branca', ok: true },
            { label: '4 Branca', why: 'Só existe uma 4 Branca, e ela já está à esquerda.' },
            { label: '3 Branca', why: 'Ela vem depois da 4 Branca, então é maior que 4.' },
            { label: '6 Branca', why: 'A 6 Branca é possível, mas a 5 Branca é menor.' }
          ],
          feedback: 'Não há peças repetidas da mesma cor: depois da 4 Branca, a menor Branca é a 5.'
        },
        {
          skill: 'Intervalos',
          prompt: 'Quantos números inteiros x cumprem 3 < x < 7?',
          options: [
            { label: '3 números', ok: true },
            { label: '5 números', why: 'O sinal < exclui o 3 e o 7.' },
            { label: '4 números', why: '7 < 7 é falso: o 7 não entra.' },
            { label: '2 números', why: '6 < 7 é verdadeiro: o 6 entra.' }
          ],
          feedback: 'No intervalo 3 < x < 7 estão o 4, o 5 e o 6.'
        },
        {
          skill: 'Eliminação',
          prompt: 'Entre a 2 Branca e a 5 Preta há uma peça oculta Preta. A 3 Preta está na SUA mão. Que peça é a oculta?',
          options: [
            { label: '4 Preta', ok: true },
            { label: '3 Preta', why: 'A 3 Preta está na sua mão, então não pode estar no código dele.' },
            { label: '5 Preta', why: 'A 5 Preta é a vizinha da direita; não pode ser a oculta.' },
            { label: '2 Preta', why: 'A 2 Preta vem antes da 2 Branca, fica à esquerda dela.' }
          ],
          feedback: 'As Pretas entre 2 Branca e 5 Preta são 3 e 4. Tirando a 3, que está na sua mão, sobra a 4 Preta.'
        }
      ],
      prediction: {
        skill: 'Dedução',
        prompt: '🎯 Antes de dar um palpite, qual peça oculta é a mais segura para atacar?',
        options: [
          { label: 'A que tem menos candidatos', ok: true },
          { label: 'A da ponta, sem olhar os vizinhos', why: 'Sem olhar os vizinhos, você não elimina nada.' },
          { label: 'A que tem mais candidatos', why: 'Mais candidatos = mais chance de errar.' },
          { label: 'Qualquer uma, a chance é igual', why: 'Não é igual: depende de quantos números cabem no intervalo.' }
        ],
        feedback: 'Peças com 1 ou 2 candidatos dão mais chance de acerto e evitam revelar sua Peça-Pista.'
      },
      hintLadder: [
        'Pergunta: qual peça oculta está espremida entre dois vizinhos revelados com números próximos?',
        { focus: '#zebraPanel', text: 'Use a Grade Zebra destacada: marque ✗ nos números da mesma cor que você já vê na sua mão.' },
        'Exemplo parecido: entre 3 Branca e 6 Preta, uma peça Branca só pode ser 4 ou 5. Se a 4 Branca está na sua mão, sobra a 5 Branca.'
      ],
      yellowHint: 'Ataque primeiro a peça com menos candidatos. No empate de número, a Preta vem antes da Branca.',
      greenQuestion: 'Como você usou os vizinhos revelados e as suas peças para eliminar números antes de palpitar?'
    },
    'gamao': {
      title: 'Gamão — Múltiplos, Divisores e Espaço Amostral',
      challenges: [
        {
          skill: 'Múltiplos',
          prompt: 'Você tirou duplo 5 (5 e 5). Quantas casas pode andar ao todo nesta vez?',
          options: [
            { label: '20 casas', ok: true },
            { label: '10 casas', why: 'No duplo você joga o número 4 vezes, não 2.' },
            { label: '25 casas', why: 'São 4 movimentos de 5: 4 × 5.' },
            { label: '15 casas', why: '3 × 5 = 15; no duplo são 4 movimentos.' }
          ],
          feedback: 'Duplo = 4 movimentos iguais: 4 × 5 = 20 casas.'
        },
        {
          skill: 'Divisores',
          prompt: 'Quais são todos os divisores de 24 (o número de casas do tabuleiro)?',
          options: [
            { label: '1, 2, 3, 4, 6, 8, 12 e 24', ok: true },
            { label: '2, 3, 4, 6, 8 e 12', why: '1 e 24 também dividem 24.' },
            { label: '1, 2, 4, 6, 12 e 24', why: 'Faltam 3 e 8: 24 ÷ 3 = 8.' },
            { label: '1, 3, 6, 9, 12 e 24', why: '24 ÷ 9 não dá exato; e faltam 2, 4 e 8.' }
          ],
          feedback: '24 tem 8 divisores: 1, 2, 3, 4, 6, 8, 12 e 24. Por isso o tabuleiro se divide em 4 quadrantes de 6.'
        },
        {
          skill: 'Probabilidade',
          prompt: 'Sua peça sozinha está a 6 casas de uma peça da IA. Em quantos dos 36 resultados a IA consegue acertá-la?',
          options: [
            { label: '17 de 36', ok: true },
            { label: '11 de 36', why: '11 conta só os resultados com um dado 6. Faltam as somas que dão 6 e o duplo 2.' },
            { label: '6 de 36', why: 'Conte os resultados com pelo menos um 6: já são 11.' },
            { label: '5 de 36', why: '5 são só as somas 1+5, 2+4, 3+3, 4+2 e 5+1.' }
          ],
          feedback: 'Um dado 6: 11 resultados. Soma 6: (1,5), (2,4), (3,3), (4,2), (5,1) = 5. Duplo 2 (2+2+2): 1. Total: 17.'
        },
        {
          skill: 'Contagem',
          prompt: 'No Gamão, o que é a contagem de pips?',
          options: [
            { label: 'Casas que faltam para tirar todas as peças', ok: true },
            { label: 'Quantidade de peças que você já capturou', why: 'Capturas aparecem na barra, não nos pips.' },
            { label: 'Número de jogadas feitas desde o início', why: 'Pips medem distância, não tempo.' },
            { label: 'Pontos que você ganha a cada duplo tirado', why: 'Duplo dá 4 movimentos, não pontos.' }
          ],
          feedback: 'Quem tem menos pips está na frente na corrida.'
        },
        {
          skill: 'Múltiplos',
          prompt: 'Com duplo 6, quantas casas você anda? Isso dá quantas voltas no tabuleiro de 24 casas?',
          options: [
            { label: '24 casas, 1 volta', ok: true },
            { label: '12 casas, meia volta', why: 'São 4 movimentos de 6, não 2.' },
            { label: '36 casas, 1 volta e meia', why: '6 × 6 não vale aqui: no duplo são 4 movimentos de 6.' },
            { label: '18 casas, 3/4 de volta', why: '3 × 6 = 18; no duplo são 4 movimentos.' }
          ],
          feedback: '4 × 6 = 24 casas: exatamente o tamanho do tabuleiro.'
        }
      ],
      prediction: {
        skill: 'Probabilidade',
        prompt: '🎯 Qual jogada deixa suas peças mais seguras?',
        options: [
          { label: 'Juntar 2 peças na mesma casa', ok: true },
          { label: 'Deixar peças sozinhas perto da IA', why: 'Peça sozinha pode ser capturada.' },
          { label: 'Espalhar uma peça em cada casa', why: 'Cada peça sozinha é um alvo.' },
          { label: 'Deixar uma peça parada na barra', why: 'Peça na barra precisa voltar antes de todas as outras.' }
        ],
        feedback: 'Casa com 2 ou mais peças suas fica fechada: a IA não pode parar nela.'
      },
      hintLadder: [
        'Pergunta: alguma peça sua está sozinha a 6 casas ou menos de uma peça da IA?',
        { focus: '#primePanel', text: 'Olhe o painel do Muro destacado: quais valores de dado ficam bloqueados para a IA?' },
        'Exemplo parecido: uma peça sozinha a 3 casas da IA é atingida por 11 resultados com um dado 3, mais (1,2), (2,1) e o duplo 1: 14 de 36.'
      ],
      yellowHint: 'Evite deixar peças sozinhas a 6 casas ou menos da IA e tente juntar 2 peças por casa.',
      greenQuestion: 'Qual jogada com duplo ou captura mudou a corrida de pips da sua partida?'
    },
    'equilibrio': {
      title: 'Equilíbrio — Múltiplos e Visão Espacial Hexagonal',
      challenges: [
        {
          skill: 'Multiplicação',
          prompt: 'Uma linha de 5 casas ficou toda com o valor 6. Quantos pontos ela vale?',
          options: [
            { label: '30 pontos', ok: true },
            { label: '11 pontos', why: 'Você somou 5 + 6. A linha vale casas × valor.' },
            { label: '6 pontos', why: 'Cada uma das 5 casas vale 6.' },
            { label: '0 pontos', why: 'A linha só zera quando há números diferentes.' }
          ],
          feedback: 'Parcelas iguais: 6 + 6 + 6 + 6 + 6 = 5 × 6 = 30.'
        },
        {
          skill: 'Contagem',
          prompt: 'Quantas casas tem o tabuleiro hexagonal (3 + 4 + 5 + 4 + 3)?',
          options: [
            { label: '19 casas', ok: true },
            { label: '15 casas', why: 'Some de novo as fileiras: 3 + 4 + 5 + 4 + 3.' },
            { label: '25 casas', why: 'Seria um quadrado 5 × 5; o hexágono perde os cantos.' },
            { label: '17 casas', why: 'Faltou uma fileira de 3? Some: 3 + 4 + 5 + 4 + 3.' }
          ],
          feedback: '3 + 4 + 5 + 4 + 3 = 19 casas.'
        },
        {
          skill: 'Múltiplos',
          prompt: 'Qual é o MENOR múltiplo comum (MMC) de 3, 4 e 5, os tamanhos das linhas?',
          options: [
            { label: '60', ok: true },
            { label: '12', why: '12 é múltiplo de 3 e de 4, mas não de 5.' },
            { label: '20', why: '20 não é múltiplo de 3.' },
            { label: '120', why: '120 é múltiplo comum, mas não é o menor.' }
          ],
          feedback: 'Como 3, 4 e 5 não têm divisor comum além de 1, MMC(3, 4, 5) = 3 × 4 × 5 = 60.'
        },
        {
          skill: 'Comparação',
          prompt: 'Vale mais fechar uma linha de 5 casas com 7 ou uma linha de 3 casas com 9?',
          options: [
            { label: 'A de 5 casas com 7', ok: true },
            { label: 'A de 3 casas com 9', why: '3 × 9 = 27, menor que 5 × 7 = 35.' },
            { label: 'As duas valem igual', why: 'Calcule as duas: 35 e 27.' },
            { label: 'Depende da cor da peça', why: 'Só contam o número de casas e o valor.' }
          ],
          feedback: '5 × 7 = 35 > 3 × 9 = 27. Mais casas pode compensar um valor menor.'
        },
        {
          skill: 'Multiplicação',
          prompt: 'Uma linha de 5 casas tem quatro 8 e um 3. Quanto ela vale?',
          options: [
            { label: '0 pontos', ok: true },
            { label: '32 pontos', why: 'A linha só pontua se TODAS as casas tiverem o mesmo número.' },
            { label: '35 pontos', why: 'Números misturados não pontuam.' },
            { label: '3 pontos', why: 'Não existe ponto parcial: a linha zera.' }
          ],
          feedback: 'Basta um número diferente para a linha valer 0. Use essa linha para descartar peças que não servem.'
        }
      ],
      prediction: {
        skill: 'Visão espacial',
        prompt: '🎯 Onde colocar sua peça para ganhar mais sem estragar linhas?',
        options: [
          { label: 'Onde os 3 números combinam', ok: true },
          { label: 'No centro, mesmo misturando números', why: 'Misturar números zera a linha.' },
          { label: 'Em qualquer casa, sem olhar o Raio-X', why: 'O Raio-X mostra se a casa combina.' },
          { label: 'Sempre numa casa da borda', why: 'A borda só ajuda se os números combinarem.' }
        ],
        feedback: 'Uma casa em que as 3 linhas combinam pode render pontos em até 3 direções.'
      },
      hintLadder: [
        'Pergunta: alguma das 3 linhas que passam por esta casa já tem números iguais aos da sua peça?',
        { focus: '#xrayPanel', text: 'Passe o mouse (ou toque uma vez) numa casa vazia e leia o Raio-X destacado: as 3 linhas combinam com a sua peça?' },
        'Exemplo parecido: se a peça tem 7 na diagonal ↗ e a diagonal do meio (5 casas) já tem dois 7, colocar ali mantém a chance de 5 × 7 = 35 pontos.'
      ],
      yellowHint: 'Toque nas casas para ver o Raio-X das 3 linhas. Evite misturar números na mesma linha.',
      greenQuestion: 'Como você escolheu entre fechar uma linha longa (5 casas) e proteger uma linha curta (3 casas)?'
    },
    'formas-e-cores': {
      title: 'Formas e Cores — Área, Divisores de 484 e Poliominós',
      challenges: [
        {
          skill: 'Frações',
          prompt: 'O tabuleiro tem 22 × 22 = 484 casas. Quem ocupa 121 casas conquistou que fração do tabuleiro?',
          options: [
            { label: '1/4', ok: true },
            { label: '1/2', why: 'Metade seria 242 casas.' },
            { label: '1/10', why: '1/10 de 484 é 48,4 casas.' },
            { label: '1/3', why: '484 não se divide em 3 partes iguais de 121.' }
          ],
          feedback: '484 ÷ 121 = 4, então 121/484 = 1/4 (25%).'
        },
        {
          skill: 'Potências',
          prompt: 'Por que 484 é um número quadrado perfeito?',
          options: [
            { label: 'Porque 22 × 22 = 484', ok: true },
            { label: 'Porque termina em 4', why: '14 termina em 4 e não é quadrado perfeito.' },
            { label: 'Porque é número par', why: 'Muitos pares não são quadrados, como 10 e 12.' },
            { label: 'Porque 4 + 8 + 4 = 16', why: 'Somar os algarismos não decide isso.' }
          ],
          feedback: 'O tabuleiro é um quadrado de lado 22: área 22² = 484.'
        },
        {
          skill: 'Área',
          prompt: 'Cada jogador tem 1 monominó, 1 dominó, 2 triminós, 5 tetraminós e 12 pentaminós. Quantos quadradinhos ao todo?',
          options: [
            { label: '89 quadradinhos', ok: true },
            { label: '21 quadradinhos', why: '21 é o número de PEÇAS, não de quadradinhos.' },
            { label: '100 quadradinhos', why: 'Faça a conta: 1 + 2 + 2×3 + 5×4 + 12×5.' },
            { label: '84 quadradinhos', why: 'Confira os triminós: são 2 × 3 = 6 quadradinhos.' }
          ],
          feedback: '1 + 2 + 6 + 20 + 60 = 89 quadradinhos em 21 peças.'
        },
        {
          skill: 'Geometria',
          prompt: 'Como duas peças da MESMA cor podem se encostar?',
          options: [
            { label: 'Só pelas quinas', ok: true },
            { label: 'Lado com lado', why: 'Lados da mesma cor não podem se tocar.' },
            { label: 'Uma sobre a outra', why: 'Peças nunca se sobrepõem.' },
            { label: 'De qualquer jeito', why: 'Existe uma regra: só quina com quina.' }
          ],
          feedback: 'Quina com quina (diagonal) é obrigatório; lado com lado da mesma cor é proibido.'
        },
        {
          skill: 'Frações',
          prompt: 'Qual é a fração irredutível de 44 casas ocupadas num tabuleiro de 484?',
          options: [
            { label: '1/11', ok: true },
            { label: '1/4', why: '1/4 de 484 é 121, não 44.' },
            { label: '1/22', why: '1/22 de 484 é 22, não 44.' },
            { label: '4/44', why: '4/44 ainda pode ser simplificada por 4.' }
          ],
          feedback: '44/484: dividindo por 44, fica 1/11 (cerca de 9%).'
        }
      ],
      prediction: {
        skill: 'Estratégia espacial',
        prompt: '🎯 Que peças vale a pena jogar primeiro, antes de o centro ficar cheio?',
        options: [
          { label: 'As de 5 quadradinhos', ok: true },
          { label: 'A de 1 quadradinho', why: 'A peça de 1 é ótima para frestas no final.' },
          { label: 'Só as de 2 quadradinhos', why: 'Peças pequenas cabem depois; as grandes não.' },
          { label: 'Tanto faz a ordem', why: 'Peças grandes ficam sem espaço no fim.' }
        ],
        feedback: 'Peças grandes primeiro; guarde as pequenas para as frestas do fim.'
      },
      hintLadder: [
        'Pergunta: se você girar (R) ou espelhar (E) esta peça, ela encosta pela quina e abre mais espaço?',
        { focus: '#btnCorners', text: 'Toque no botão 🔍 Quinas destacado para ver onde suas peças podem encostar.' },
        'Exemplo parecido: começar com uma peça comprida saindo do canto na diagonal abre caminho até o centro; a peça de 1 quadradinho fica para fechar frestas no fim.'
      ],
      yellowHint: 'Jogue primeiro as peças de 5 quadradinhos e use R (girar) e E (espelhar) para encostar pelas quinas.',
      greenQuestion: 'Qual peça de 5 quadradinhos abriu mais quinas para você crescer no tabuleiro?'
    },
    'quatro-elementos': {
      title: 'Quatro Elementos — Fração de Quantidade e Soma',
      challenges: [
        {
          skill: 'Frações',
          prompt: 'O baralho tem 52 cartas divididas igualmente entre 4 elementos. Que fração cada elemento representa?',
          options: [
            { label: '13/52 = 1/4', ok: true },
            { label: '13/52 = 1/2', why: 'Metade de 52 seria 26 cartas.' },
            { label: '10/52 = 1/5', why: 'Cada elemento tem 13 cartas, não 10.' },
            { label: '4/52 = 1/13', why: '4 é o número de elementos, não de cartas de cada um.' }
          ],
          feedback: '52 ÷ 4 = 13 cartas por elemento: 13/52 = 1/4 = 25%.'
        },
        {
          skill: 'Subtração',
          prompt: 'Cada elemento tem 13 cartas: 12 numeradas (1 a 12) e 1 Mago. Se 10 cartas de Fogo já saíram, quantas faltam sair?',
          options: [
            { label: '3 cartas', ok: true },
            { label: '2 cartas', why: 'Você esqueceu o Mago: são 13 cartas, 13 − 10 = 3.' },
            { label: '10 cartas', why: '10 é o que JÁ saiu.' },
            { label: '13 cartas', why: '13 é o total do elemento.' }
          ],
          feedback: '13 − 10 = 3 cartas de Fogo ainda não apareceram.'
        },
        {
          skill: 'Frações',
          prompt: 'Cada um dos 4 jogadores recebe 13 cartas. Que fração do baralho está na sua mão no início?',
          options: [
            { label: '1/4', ok: true },
            { label: '1/2', why: 'Metade seria 26 cartas.' },
            { label: '1/13', why: '1/13 de 52 seriam 4 cartas.' },
            { label: '4/13', why: 'Confira: 13/52 simplifica por 13.' }
          ],
          feedback: '13/52 = 1/4 do baralho.'
        },
        {
          skill: 'Regras',
          prompt: 'Na rodada do Fogo, quem leva os pontos do altar de Fogo?',
          options: [
            { label: 'Quem colocou mais pontos nele', ok: true },
            { label: 'Quem jogou a menor carta', why: 'Ganha quem mais contribuiu, não quem menos.' },
            { label: 'Sempre quem joga primeiro', why: 'A ordem não decide; a contribuição decide.' },
            { label: 'Quem tem mais cartas na mão', why: 'Todos jogam 1 carta por rodada.' }
          ],
          feedback: 'Leva o altar quem tem a maior contribuição nele. Em empate, os pontos são divididos e o resto fica no altar.'
        },
        {
          skill: 'Dedução',
          prompt: 'As cartas de 1 a 12 de um elemento somam 78. Já saíram cartas que somam 50 e você tem 10 na mão. Quanto está com os outros?',
          options: [
            { label: '18', ok: true },
            { label: '28', why: 'Você tirou só o que saiu na mesa (78 − 50). Falta tirar a sua mão.' },
            { label: '60', why: 'Você somou 50 + 10. A pergunta é quanto SOBRA de 78.' },
            { label: '40', why: 'Confira: 78 − 50 − 10.' }
          ],
          feedback: '78 − 50 − 10 = 18 pontos estão com os outros jogadores.'
        }
      ],
      prediction: {
        skill: 'Regras',
        prompt: '🎯 Se você jogar o Mago nesta rodada, quanto ele vai valer?',
        options: [
          { label: 'A maior carta do elemento ativo', ok: true },
          { label: 'Sempre 0 pontos, o Mago não soma', why: 'O Mago copia o maior valor do elemento da rodada.' },
          { label: 'Sempre 12, o maior valor do baralho', why: 'Só vale 12 se alguém jogou o 12 do elemento.' },
          { label: 'Sempre 7 pontos, o valor do meio', why: '7 só vale quando ninguém joga o elemento da rodada.' }
        ],
        feedback: 'O Mago copia a maior carta do elemento ativo (vale 7 se ninguém jogou esse elemento).'
      },
      hintLadder: [
        'Pergunta: quantas cartas do elemento desta rodada ainda não saíram? As mais altas (11, 12) já apareceram?',
        { focus: '#fractionTracker', text: 'Veja o Rastreador de Frações destacado: quanto resta de cada elemento?' },
        'Exemplo parecido: se 9 das 13 cartas de Vento já saíram e o 12 de Vento foi jogado, seu 11 pode ser a maior carta de Vento que sobrou.'
      ],
      yellowHint: 'Acompanhe o Rastreador de Frações para saber quantas cartas de cada elemento ainda faltam.',
      greenQuestion: 'Como você decidiu a hora de usar uma carta alta (11 ou 12) ou o Mago para ganhar um altar?'
    },
    'mancala': {
      title: 'Mancala — Divisão Euclidiana (Quociente e Resto por 13)',
      challenges: [
        {
          skill: 'Divisão',
          prompt: 'Uma cova tem 15 sementes. Em 15 = 13 × q + r, quanto valem q e r?',
          options: [
            { label: 'q = 1 e r = 2', ok: true },
            { label: 'q = 1 e r = 1', why: 'Isso seria dividir por 14, contando o armazém da IA.' },
            { label: 'q = 2 e r = 1', why: '13 × 2 = 26, maior que 15.' },
            { label: 'q = 0 e r = 15', why: 'O resto precisa ser menor que 13.' }
          ],
          feedback: '15 = 13 × 1 + 2: uma volta completa e mais 2 casas.'
        },
        {
          skill: 'Contagem cíclica',
          prompt: 'Por que uma volta completa de semeadura tem 13 casas e não 14?',
          options: [
            { label: 'O armazém da IA é pulado', ok: true },
            { label: 'Só existem 13 sementes', why: 'Começam 48 sementes no tabuleiro.' },
            { label: 'A cova de saída fica de fora', why: 'A cova de saída recebe semente na volta.' },
            { label: 'O seu armazém fica de fora', why: 'Seu armazém recebe semente; só o da IA é pulado.' }
          ],
          feedback: '6 covas suas + seu armazém + 6 covas da IA = 13 casas.'
        },
        {
          skill: 'Antecipação',
          prompt: 'No início, cada cova tem 4 sementes. Qual cova sua dá jogada bônus logo na 1ª jogada?',
          options: [
            { label: 'Cova 2', ok: true },
            { label: 'Cova 0', why: '0 + 4 = 4: a última semente cai na Cova 4.' },
            { label: 'Cova 5', why: 'Da Cova 5, a 1ª semente já vai ao armazém e as outras passam.' },
            { label: 'Cova 4', why: '4 + 4 = 8: passa do armazém.' }
          ],
          feedback: 'Da Cova 2 até o armazém (casa 6) são 4 casas. Com 4 sementes, a última cai no armazém.'
        },
        {
          skill: 'Divisão',
          prompt: 'Uma cova tem exatamente 13 sementes. Onde cai a última?',
          options: [
            { label: 'Na própria cova de saída', ok: true },
            { label: 'No seu armazém, a casa 6', why: '13 = 13 × 1 + 0: resto 0, volta ao ponto de partida.' },
            { label: 'Na cova seguinte à de saída', why: 'Isso aconteceria com 14 sementes (resto 1).' },
            { label: 'No armazém da IA, a casa 13', why: 'O armazém da IA é sempre pulado.' }
          ],
          feedback: 'Resto 0: a semeadura dá uma volta exata e termina na cova de onde saiu.'
        },
        {
          skill: 'Regras',
          prompt: 'Quando acontece uma captura?',
          options: [
            { label: 'A última semente cai numa cova sua vazia', ok: true },
            { label: 'A última semente cai numa cova do lado da IA', why: 'A captura só acontece do SEU lado.' },
            { label: 'A última semente cai bem no seu armazém', why: 'Cair no armazém dá jogada bônus, não captura.' },
            { label: 'A conta da divisão por 13 dá resto zero', why: 'Resto zero só diz onde a semente para.' }
          ],
          feedback: 'Captura: a última semente cai numa cova SUA vazia e a cova da frente tem sementes.'
        }
      ],
      prediction: {
        skill: 'Divisão',
        prompt: '🎯 A Cova 3 está a 3 casas do seu armazém. Quantas sementes nela dão jogada bônus?',
        options: [
          { label: '3 ou 16', ok: true },
          { label: '13 ou 26', why: 'Resto 0 volta para a própria cova.' },
          { label: '4 ou 17', why: 'Com 4 sementes você passa 1 casa do armazém.' },
          { label: '6 ou 19', why: '6 é o número do armazém, não a distância.' }
        ],
        feedback: 'Qualquer número com resto 3 na divisão por 13 (3, 16, 29...) termina no armazém.'
      },
      hintLadder: [
        'Pergunta: quantas casas faltam de cada cova até o seu armazém? Alguma cova tem exatamente esse número de sementes?',
        { focus: '#playerRow', text: 'Olhe as covas destacadas: elas levam a última semente ao armazém ou a uma captura.', hook: 'mancalaHighlight' },
        'Exemplo parecido: a Cova 4 está a 2 casas do armazém. Com 2 sementes, a última cai no armazém. Com 15 (= 13 + 2), também!'
      ],
      yellowHint: 'Procure a cova com o número certo de sementes para cair no armazém (jogada bônus) ou numa cova vazia sua (captura).',
      greenQuestion: 'Em qual jogada você usou o resto da divisão por 13 para planejar uma jogada bônus ou uma captura?'
    }
  };
  /* O modo "2 jogadores" global foi retirado na v11: nenhum jogo além do
     Let's Go (que tem seletor próprio) implementava partidas locais.
     As funções ficam como compatibilidade. */
  window.getPlayMode = function () { return 'cpu'; };
  window.setPlayMode = function () {};

  window.getAiDifficulty = function () {
    return localStorage.getItem(AI_DIFF_KEY) || 'estrategista';
  };

  /* ---------------- REGISTRO DE HABILIDADES (JOGADAS E RESPOSTAS REAIS) ---------------- */
  const SKILL_KEY = 'pipa6_skills_v1';

  function readSkills() {
    try {
      const raw = JSON.parse(localStorage.getItem(SKILL_KEY) || 'null');
      if (raw && raw.bySkill && raw.errors) return raw;
    } catch (e) { /* ignora */ }
    return { bySkill: {}, errors: {}, justified: { none: 0, partial: 0, full: 0 } };
  }

  window.logSkill = function (skill, ok, errorTag) {
    const slug = currentGameSlug() || 'hub';
    const data = readSkills();
    const key = `${slug}|${skill}`;
    if (!data.bySkill[key]) data.bySkill[key] = { ok: 0, total: 0 };
    data.bySkill[key].total += 1;
    if (ok) data.bySkill[key].ok += 1;
    if (!ok && errorTag) {
      const eKey = `${slug}|${errorTag}`;
      data.errors[eKey] = (data.errors[eKey] || 0) + 1;
    }
    try { localStorage.setItem(SKILL_KEY, JSON.stringify(data)); } catch (e) { /* cheio */ }
  };

  window.logJustification = function (level) {
    const data = readSkills();
    if (!data.justified) data.justified = { none: 0, partial: 0, full: 0 };
    if (data.justified[level] === undefined) return;
    data.justified[level] += 1;
    try { localStorage.setItem(SKILL_KEY, JSON.stringify(data)); } catch (e) { /* cheio */ }
  };

  window.getSkillStats = function () {
    const data = readSkills();
    const skills = Object.entries(data.bySkill).map(([key, v]) => {
      const [slug, skill] = key.split('|');
      return { slug, game: (MEDAL_CATALOG[slug] || {}).game || slug, skill, ok: v.ok, total: v.total, pct: v.total ? Math.round((v.ok / v.total) * 100) : 0 };
    }).sort((a, b) => a.game.localeCompare(b.game) || a.skill.localeCompare(b.skill));
    const errors = Object.entries(data.errors).map(([key, n]) => {
      const [slug, tag] = key.split('|');
      return { slug, game: (MEDAL_CATALOG[slug] || {}).game || slug, tag, n };
    }).sort((a, b) => b.n - a.n);
    return { skills, errors, justified: data.justified || { none: 0, partial: 0, full: 0 } };
  };

  window.resetSkillStats = function () {
    localStorage.removeItem(SKILL_KEY);
  };

  function currentGameSlug() {
    const m = window.location.pathname.match(/\/jogos\/([a-z0-9-]+)\.html/i);
    return m ? m[1] : null;
  }
  window.pipaCurrentSlug = currentGameSlug;

  /* ---------------- CONTADOR DE JOGADAS (USADO PARA "UMA PREVISÃO POR JOGADA") ---------------- */
  let pipaMoveCounter = 0;
  window.pipaMoveMade = function () {
    pipaMoveCounter += 1;
    window.dispatchEvent(new CustomEvent('pipa:move', { detail: { n: pipaMoveCounter } }));
  };
  window.pipaGetMoveCount = function () { return pipaMoveCounter; };

  /* ---------------- UTILITÁRIOS ---------------- */
  function shuffleCopy(arr) {
    // Usa Math.random (e não a semente da turma) para não alterar os sorteios do jogo.
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  window.pipaShuffle = shuffleCopy;

  function escAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  let duoModeActive = false;
  let duoPilot = 1;
  let duoSeconds = 600;
  let duoInterval = null;
  let currentRedIndex = 0;
  const redAnswered = new Set();
  const skillsMissedThisMatch = new Set();
  let hintStep = 0;
  let predAnsweredAtMove = -1;
  let predOrder = [];
  let redOrder = [];

  window.isDuoModeActive = function () { return duoModeActive; };
  window.getDuoRoles = function () {
    return { pilot: duoPilot, copilot: duoPilot === 1 ? 2 : 1 };
  };

  /* ---------------- FERRAMENTAS LIBERADAS AOS POUCOS ---------------- */
  const TOOL_UNLOCKS = [
    { id: 'pred', after: 1 },
    { id: 'red', after: 2 },
    { id: 'fallacy', after: 3 },
    { id: 'flash', after: 4 }
  ];
  const UNLOCK_ALL_KEY = 'pipa6_unlock_all_tools';

  window.pipaMatchesPlayed = function (slug) {
    const prog = window.getStudentProgress();
    return (prog.played && prog.played[slug || currentGameSlug()]) || 0;
  };

  function toolUnlocked(id) {
    if (localStorage.getItem(UNLOCK_ALL_KEY) === 'true') return true;
    const rule = TOOL_UNLOCKS.find((t) => t.id === id);
    if (!rule) return true;
    return window.pipaMatchesPlayed() >= rule.after;
  }
  window.pipaToolUnlocked = toolUnlocked;

  window.pipaUnlockAllTools = function () {
    localStorage.setItem(UNLOCK_ALL_KEY, 'true');
    window.playSfx('unlock');
    window.renderPipaDrawerTools();
  };

  window.renderPipaDrawerTools = function () {
    document.querySelectorAll('[data-pipa-tool]').forEach((btn) => {
      const id = btn.getAttribute('data-pipa-tool');
      const rule = TOOL_UNLOCKS.find((t) => t.id === id);
      const open = toolUnlocked(id);
      btn.disabled = !open;
      btn.classList.toggle('locked', !open);
      const lockTag = btn.querySelector('.tool-lock');
      if (lockTag) {
        if (open) {
          lockTag.textContent = '';
        } else {
          const missing = Math.max(0, rule.after - window.pipaMatchesPlayed());
          lockTag.textContent = `🔒 libera em ${missing} partida${missing > 1 ? 's' : ''}`;
        }
      }
    });
    const allBtn = document.getElementById('btnUnlockAllTools');
    if (allBtn) allBtn.style.display = localStorage.getItem(UNLOCK_ALL_KEY) === 'true' ? 'none' : '';
  };

  /* ---------------- GAVETA "AJUDA" + PLACA COMPACTA (TABULEIRO PRIMEIRO) ---------------- */
  window.openPipaDrawer = function (sectionId) {
    window.playSfx('click');
    const d = document.getElementById('pipaDrawer');
    if (!d) return;
    window.renderPipaDrawerTools();
    d.classList.add('open');
    document.body.classList.add('pipa-drawer-open');
    if (sectionId) {
      const sec = document.getElementById(sectionId);
      if (sec) {
        if (sec.tagName === 'DETAILS') sec.open = true;
        setTimeout(() => sec.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
      }
    }
  };

  window.closePipaDrawer = function () {
    const d = document.getElementById('pipaDrawer');
    if (d) d.classList.remove('open');
    document.body.classList.remove('pipa-drawer-open');
  };

  window.pipaAddDrawerSection = function (id, title, html, opts = {}) {
    const body = document.getElementById('pipaDrawerBody');
    if (!body || document.getElementById(id)) return null;
    const det = document.createElement('details');
    det.id = id;
    det.className = 'drawer-sec';
    if (opts.open) det.open = true;
    det.innerHTML = `<summary>${title}</summary><div class="drawer-sec-body">${html}</div>`;
    const anchor = opts.before ? document.getElementById(opts.before) : null;
    if (anchor) body.insertBefore(det, anchor);
    else body.appendChild(det);
    return det;
  };

  function initMetacognitiveLayer() {
    const slug = currentGameSlug();
    if (!slug || !GAME_META_DB[slug]) return;
    const meta = GAME_META_DB[slug];
    const container = document.querySelector('.container');
    if (!container) return;

    const currentSeed = window.getActiveClassSeed();
    const statusWrap = container.querySelector('.status-wrap');

    // 1) Placa compacta acima do status: só o essencial na primeira tela.
    const hud = document.createElement('div');
    hud.className = 'pipa-hud';
    hud.id = 'pipaHud';
    hud.innerHTML = `
      <button type="button" class="hud-btn hud-help" onclick="openPipaDrawer()" aria-haspopup="dialog" aria-controls="pipaDrawer">🧰 Ajuda</button>
      <button type="button" class="hud-btn hud-hint" onclick="cycleSocraticHint()" title="Dica em 3 degraus: pergunta, destaque e exemplo">🧭 Dica</button>
      <span id="logicPointsHud" class="hud-logic" title="Pontos de lógica desta partida"></span>
      <span id="hudStars" class="hud-stars" title="Estrelas deste jogo: vencer, meta matemática e explicar a estratégia"></span>
    `;
    container.insertBefore(hud, container.firstChild);

    const helperBoxes = document.createElement('div');
    helperBoxes.className = 'pipa-helper-boxes';
    helperBoxes.innerHTML = `
      <div id="duoStatusBanner" class="duo-banner" style="display:none;"></div>
      <div id="yellowPlanBox" class="yellow-plan-box" style="display:none;">
        <strong>🟡 Plano:</strong> ${meta.yellowHint}
      </div>
      <div id="socraticHintBox" class="socratic-box" style="display:none;" aria-live="polite"></div>
    `;
    if (statusWrap && statusWrap.nextSibling) container.insertBefore(helperBoxes, statusWrap.nextSibling);
    else container.appendChild(helperBoxes);

    // 2) Gaveta "Ajuda": regras, ferramentas de estudo e configurações saem da frente do tabuleiro.
    const drawer = document.createElement('aside');
    drawer.className = 'pipa-drawer';
    drawer.id = 'pipaDrawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Ajuda e ferramentas');
    drawer.innerHTML = `
      <div class="drawer-head">
        <strong>🧰 Ajuda — ${escAttr(meta.title.split('—')[0].trim())}</strong>
        <button type="button" class="drawer-close" onclick="closePipaDrawer()" aria-label="Fechar ajuda">✕</button>
      </div>
      <div class="drawer-body" id="pipaDrawerBody">
        <details class="drawer-sec" id="drawerSecRules" open>
          <summary>❓ Como jogar</summary>
          <div class="drawer-sec-body" id="drawerRulesBody">
            <button type="button" class="drawer-tool" onclick="closePipaDrawer();startPipaTutorial(true)">▶ Tutorial de 3 passos</button>
          </div>
        </details>
        <details class="drawer-sec" id="drawerSecThink" open>
          <summary>🧠 Pensar melhor</summary>
          <div class="drawer-sec-body">
            <button type="button" class="drawer-tool" onclick="closePipaDrawer();cycleSocraticHint()">🧭 Dica em 3 degraus <small>pergunta → destaque → exemplo</small></button>
            <button type="button" class="drawer-tool" onclick="closePipaDrawer();toggleYellowPlan()">🟡 Plano tático</button>
            <button type="button" class="drawer-tool" data-pipa-tool="pred" onclick="closePipaDrawer();openPredictionModal()">🎯 Prever antes de jogar <small>vale 1 vez por jogada</small><span class="tool-lock"></span></button>
            <button type="button" class="drawer-tool" data-pipa-tool="red" onclick="closePipaDrawer();openRedChallenge()">🔴 Desafios do jogo <small>5 perguntas</small><span class="tool-lock"></span></button>
            <button type="button" class="drawer-tool" data-pipa-tool="fallacy" onclick="closePipaDrawer();openFallacyPicker()">🕵️ Detetive de falácias <small>ache o contraexemplo no tabuleiro</small><span class="tool-lock"></span></button>
            <button type="button" class="drawer-tool" data-pipa-tool="flash" onclick="closePipaDrawer();openFlashPuzzle()">⚡ Puzzle relâmpago <small>45 segundos</small><span class="tool-lock"></span></button>
            <button type="button" class="drawer-link" id="btnUnlockAllTools" onclick="pipaUnlockAllTools()">🔓 Mostrar todas as ferramentas (professor)</button>
          </div>
        </details>
        <details class="drawer-sec" id="drawerSecMatch">
          <summary>⚙️ Partida</summary>
          <div class="drawer-sec-body">
            <label class="drawer-row" for="aiDiffSelect">🎚️ Nível da IA
              <select id="aiDiffSelect" class="meta-select" aria-label="Nível de dificuldade da IA">
                <option value="aprendiz">🌱 Aprendiz</option>
                <option value="estrategista">🧠 Estrategista</option>
                <option value="mestre">👑 Mestre</option>
              </select>
            </label>
            <button type="button" id="btnDuoMode" class="drawer-tool" onclick="toggleDuoMode()">👥 Modo dupla (piloto e co-piloto, 10 min)</button>
            <button type="button" class="drawer-tool" onclick="closePipaDrawer();openSeedModal()">🌱 Semente da turma: <strong>${currentSeed || 'Livre'}</strong></button>
          </div>
        </details>
        <details class="drawer-sec" id="drawerSecRecord">
          <summary>🟢 Registrar</summary>
          <div class="drawer-sec-body">
            <button type="button" class="drawer-tool" onclick="closePipaDrawer();openGreenEval()">✍️ Explicar minha estratégia <small>vale a 3ª estrela</small></button>
          </div>
        </details>
      </div>
    `;
    document.body.appendChild(drawer);
    const scrim = document.createElement('div');
    scrim.className = 'pipa-drawer-scrim';
    scrim.onclick = () => window.closePipaDrawer();
    document.body.appendChild(scrim);

    // Regras e caixas explicativas vão para a gaveta.
    const rulesBody = document.getElementById('drawerRulesBody');
    container.querySelectorAll('.howto-inline-box, .math-box').forEach((el) => {
      if (el.closest('.modal-card')) return;
      rulesBody.appendChild(el);
    });

    updateLogicHud(slug);
    window.updateHudStars();

    const sel = document.getElementById('aiDiffSelect');
    sel.value = window.getAiDifficulty();
    sel.addEventListener('change', () => {
      localStorage.setItem(AI_DIFF_KEY, sel.value);
      window.playSfx('click');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.closePipaDrawer();
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => {
          if (m.id !== 'rulesModal') m.classList.remove('open');
        });
      }
    });

    const modalWrap = document.createElement('div');
    modalWrap.innerHTML = `
      <div class="modal-backdrop" id="redModal" role="dialog" aria-modal="true" aria-labelledby="redModalTitle">
        <div class="modal-card" id="redModalCard">
          <div class="modal-head">
            <h2 id="redModalTitle">🔴 Desafios do jogo</h2>
            <button type="button" class="btn-speak-mini" onclick="speakElement('redModalCard')">🔊 Ouvir</button>
          </div>
          <div id="redCounterBadge" class="modal-sub"></div>
          <p id="redPromptText" class="modal-prompt"></p>
          <div id="redOptionsList" class="opt-list"></div>
          <div id="redFeedbackBox" class="hint-box" style="display:none;" aria-live="polite"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline" onclick="nextRedChallenge()">Próxima pergunta ›</button>
            <button type="button" class="btn btn-primary" onclick="document.getElementById('redModal').classList.remove('open')">Voltar ao tabuleiro ▶</button>
          </div>
        </div>
      </div>

      <div class="modal-backdrop" id="predModal" role="dialog" aria-modal="true" aria-labelledby="predModalTitle">
        <div class="modal-card" id="predModalCard">
          <div class="modal-head">
            <h2 id="predModalTitle">🎯 Prever antes de jogar</h2>
            <button type="button" class="btn-speak-mini" onclick="speakElement('predModalCard')">🔊 Ouvir</button>
          </div>
          <p class="modal-prompt">${meta.prediction.prompt}</p>
          <div id="predOptionsList" class="opt-list"></div>
          <div id="predFeedbackBox" class="hint-box" style="display:none;" aria-live="polite"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-primary" onclick="document.getElementById('predModal').classList.remove('open')">Testar no tabuleiro ▶</button>
          </div>
        </div>
      </div>

      <div class="modal-backdrop" id="seedModal" role="dialog" aria-modal="true" aria-labelledby="seedModalTitle">
        <div class="modal-card" id="seedModalCard">
          <h2 id="seedModalTitle" style="border:none;margin:0;">🌱 Semente da turma</h2>
          <p style="margin:8px 0;font-size:0.9rem;color:#334155;">
            Com o <strong>mesmo código</strong> (ex.: <code>PIPA-6A</code>), todos recebem os mesmos dados, cartas e peças.
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;">
            <input type="text" id="classSeedInput" value="${currentSeed}" placeholder="Ex.: PIPA-6A" style="flex:1;min-width:160px;text-transform:uppercase;">
            <button type="button" class="btn btn-primary" onclick="applyClassSeed(document.getElementById('classSeedInput').value, true)">✅ Aplicar</button>
            <button type="button" class="btn btn-secondary" onclick="generateRandomClassSeed()">🎲 Gerar</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;margin-top:12px;">
            <button type="button" class="btn btn-outline" onclick="applyClassSeed('', true)">🔓 Modo livre</button>
            <button type="button" class="btn btn-outline" onclick="copyClassSeedLink()">📋 Copiar link da turma</button>
            <button type="button" class="btn btn-outline" onclick="document.getElementById('seedModal').classList.remove('open')">Fechar</button>
          </div>
        </div>
      </div>

      <div class="modal-backdrop" id="greenModal" role="dialog" aria-modal="true" aria-labelledby="greenModalTitle">
        <div class="modal-card" id="greenModalCard">
          <div class="modal-head">
            <h2 id="greenModalTitle">🟢 Explicar minha estratégia</h2>
            <button type="button" class="btn-speak-mini" onclick="speakElement('greenModalCard')">🔊 Ouvir</button>
          </div>
          <p style="margin:8px 0;font-size:0.92rem;color:#334155;"><strong>Pergunta:</strong> ${meta.greenQuestion}</p>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
            <input type="text" id="fichaStudents" placeholder="Nome(s) do(s) estudante(s) / dupla">
            <textarea id="fichaReflection" rows="3" class="ficha-text" placeholder="Escreva o que você decidiu e POR QUÊ (use números do jogo)..."></textarea>
          </div>
          <div id="fichaFeedback" class="hint-box" style="display:none;" aria-live="polite"></div>
          <div class="modal-actions">
            <button type="button" class="btn btn-primary" onclick="saveMatchExplanation()">💾 Registrar explicação</button>
            <button type="button" class="btn btn-secondary" onclick="copyMatchRecord('${meta.title.replace(/'/g, "\\'")}')">📋 Copiar ficha</button>
            <button type="button" class="btn btn-outline" onclick="document.getElementById('greenModal').classList.remove('open')">Fechar</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalWrap);

    redOrder = shuffleCopy(meta.challenges.map((_, i) => i));

    function renderOptions(listEl, options, handlerName, ctxIdx, lockedAll) {
      const order = shuffleCopy(options.map((_, i) => i));
      listEl.innerHTML = order.map((oIdx, pos) => {
        const opt = options[oIdx];
        return `<button type="button" class="btn btn-outline opt-btn" data-opt="${oIdx}" ${lockedAll ? 'disabled' : ''}
          onclick="${handlerName}(${ctxIdx}, ${oIdx})">${String.fromCharCode(65 + pos)}) ${opt.label}</button>`;
      }).join('');
      return order;
    }

    function markOptions(listEl, options, chosenIdx) {
      listEl.querySelectorAll('.opt-btn').forEach((b) => {
        const oIdx = Number(b.getAttribute('data-opt'));
        b.disabled = true;
        if (options[oIdx].ok) b.classList.add('opt-correct');
        else if (oIdx === chosenIdx) b.classList.add('opt-wrong');
      });
    }

    function renderRedQuestion() {
      const qIdx = redOrder[currentRedIndex % redOrder.length];
      const ch = meta.challenges[qIdx];
      const done = redAnswered.has(qIdx);
      document.getElementById('redCounterBadge').textContent =
        `Pergunta ${(currentRedIndex % redOrder.length) + 1} de ${redOrder.length} • habilidade: ${ch.skill} • 1ª tentativa certa vale +1 🧠`;
      document.getElementById('redPromptText').textContent = ch.prompt;
      const box = document.getElementById('redFeedbackBox');
      box.style.display = 'none';
      const list = document.getElementById('redOptionsList');
      renderOptions(list, ch.options, 'submitRedAnswer', qIdx, false);
      if (done) {
        markOptions(list, ch.options, -1);
        box.style.display = 'block';
        box.innerHTML = `<strong>Já respondida nesta partida.</strong> ${ch.feedback}`;
      }
    }

    window.nextRedChallenge = function () {
      window.playSfx('click');
      currentRedIndex = (currentRedIndex + 1) % redOrder.length;
      renderRedQuestion();
    };

    window.submitRedAnswer = function (qIdx, oIdx) {
      if (redAnswered.has(qIdx)) return;
      redAnswered.add(qIdx);
      const ch = meta.challenges[qIdx];
      const opt = ch.options[oIdx];
      const box = document.getElementById('redFeedbackBox');
      markOptions(document.getElementById('redOptionsList'), ch.options, oIdx);
      box.style.display = 'block';
      window.logSkill(ch.skill, !!opt.ok, opt.ok ? null : `Desafio: ${opt.label}`);
      if (opt.ok) {
        let tag = ' (+1 🧠)';
        window.addLogicPoints(1, 'Desafio do jogo');
        if (skillsMissedThisMatch.has(ch.skill)) {
          skillsMissedThisMatch.delete(ch.skill);
          window.addLogicPoints(1, 'Melhorou depois do erro');
          tag = ' (+1 🧠 e +1 por melhorar depois do erro!)';
        }
        window.playSfx('bonus');
        box.innerHTML = `<strong>✅ Isso!${tag}</strong> ${ch.feedback}`;
      } else {
        skillsMissedThisMatch.add(ch.skill);
        window.playSfx('error');
        box.innerHTML = `<strong>💡 Ainda não:</strong> ${opt.why || ''}<br><span style="opacity:0.85;">${ch.feedback}</span>`;
      }
      if (autoSpeak) window.speakElement(box);
    };

    function renderPrediction() {
      const list = document.getElementById('predOptionsList');
      const box = document.getElementById('predFeedbackBox');
      const locked = predAnsweredAtMove === pipaMoveCounter;
      predOrder = renderOptions(list, meta.prediction.options, 'submitPredictionAnswer', 0, locked);
      if (locked) {
        box.style.display = 'block';
        box.innerHTML = '<strong>⏳ Previsão já registrada para esta jogada.</strong> Faça a jogada no tabuleiro para liberar uma nova previsão.';
      } else {
        box.style.display = 'none';
      }
    }
    window.renderPredictionOptions = renderPrediction;

    window.submitPredictionAnswer = function (_ctx, oIdx) {
      if (predAnsweredAtMove === pipaMoveCounter) return;
      predAnsweredAtMove = pipaMoveCounter;
      const opt = meta.prediction.options[oIdx];
      const box = document.getElementById('predFeedbackBox');
      markOptions(document.getElementById('predOptionsList'), meta.prediction.options, oIdx);
      box.style.display = 'block';
      window.logSkill(meta.prediction.skill, !!opt.ok, opt.ok ? null : `Previsão: ${opt.label}`);
      if (opt.ok) {
        window.addLogicPoints(2, 'Previsão');
        window.playSfx('bonus');
        box.innerHTML = `<strong>🎯 Previsão certa (+2 🧠).</strong> ${meta.prediction.feedback} Agora teste no tabuleiro.`;
      } else {
        window.playSfx('error');
        box.innerHTML = `<strong>💡 Reveja:</strong> ${opt.why || ''} ${meta.prediction.feedback}`;
      }
      if (autoSpeak) window.speakElement(box);
    };

    window.addEventListener('pipa:move', () => {
      const m = document.getElementById('predModal');
      if (m && m.classList.contains('open')) renderPrediction();
    });

    window.cycleSocraticHint = function () {
      window.playSfx('click');
      const box = document.getElementById('socraticHintBox');
      if (!box) return;
      const ladder = meta.hintLadder || [meta.yellowHint];
      const step = hintStep % ladder.length;
      const item = ladder[step];
      hintStep++;
      const labels = ['1º degrau • pergunta', '2º degrau • destaque', '3º degrau • exemplo parecido'];
      const text = typeof item === 'string' ? item : item.text;
      box.style.display = 'block';
      box.innerHTML = `<span class="hint-step">${labels[step] || 'dica'}</span> ${text}
        <button type="button" class="btn-speak-mini" style="margin-left:6px;" onclick="cycleSocraticHint()">${step < ladder.length - 1 ? 'Próximo degrau ›' : 'Recomeçar ↻'}</button>
        <button type="button" class="btn-speak-mini" onclick="document.getElementById('socraticHintBox').style.display='none'">✕</button>`;
      if (typeof item === 'object') {
        if (item.hook && typeof window[item.hook] === 'function') window[item.hook](true);
        if (item.focus) window.pipaFocusElement(item.focus);
      }
      if (autoSpeak) window.speakElement(box);
    };
  }

  window.pipaFocusElement = function (selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.remove('pipa-focus-pulse');
    void el.offsetWidth;
    el.classList.add('pipa-focus-pulse');
    setTimeout(() => el.classList.remove('pipa-focus-pulse'), 3200);
  };

  window.openRedChallenge = function () {
    if (!toolUnlocked('red')) return;
    window.playSfx('click');
    const m = document.getElementById('redModal');
    if (!m) return;
    const list = document.getElementById('redOptionsList');
    if (list && !list.children.length) window.nextRedChallenge();
    m.classList.add('open');
  };

  window.openPredictionModal = function () {
    if (!toolUnlocked('pred')) return;
    window.playSfx('click');
    if (typeof window.renderPredictionOptions === 'function') window.renderPredictionOptions();
    const m = document.getElementById('predModal');
    if (m) m.classList.add('open');
  };

  window.openSeedModal = function () {
    window.playSfx('click');
    const m = document.getElementById('seedModal');
    if (m) m.classList.add('open');
  };

  window.copyClassSeedLink = function () {
    const code = (document.getElementById('classSeedInput')?.value || window.getActiveClassSeed() || 'PIPA-42').trim().toUpperCase();
    const url = new URL(window.location.href);
    url.searchParams.set('seed', code);
    navigator.clipboard?.writeText(url.toString()).then(() => {
      window.playSfx('success');
      alert(`Link da turma com a semente ${code} copiado!`);
    }).catch(() => prompt('Copie o link da turma:', url.toString()));
  };

  window.toggleYellowPlan = function () {
    window.playSfx('click');
    const b = document.getElementById('yellowPlanBox');
    if (!b) return;
    b.style.display = b.style.display === 'none' ? 'block' : 'none';
  };

  window.openGreenEval = function () {
    window.playSfx('click');
    const m = document.getElementById('greenModal');
    if (m) m.classList.add('open');
  };

  /* Qualidade da justificativa: sem motivo, motivo parcial, motivo completo. */
  function classifyExplanation(text) {
    const t = (text || '').trim();
    if (t.length < 12) return 'none';
    const hasNumber = /\d/.test(t);
    const hasReason = /(porque|pois|então|entao|como |já que|ja que|→|logo)/i.test(t);
    if (hasNumber && hasReason) return 'full';
    if (hasNumber || hasReason) return 'partial';
    return 'none';
  }

  window.saveMatchExplanation = function () {
    const ta = document.getElementById('fichaReflection');
    const fb = document.getElementById('fichaFeedback');
    const level = classifyExplanation(ta ? ta.value : '');
    window.logJustification(level);
    if (fb) fb.style.display = 'block';
    if (level === 'full') {
      window.playSfx('success');
      if (typeof window.pipaAwardExplainStar === 'function') window.pipaAwardExplainStar();
      if (fb) fb.innerHTML = '<strong>⭐ Explicação completa!</strong> Você disse o que fez, com números, e por quê. 3ª estrela conquistada.';
    } else if (level === 'partial') {
      window.playSfx('click');
      if (fb) fb.innerHTML = '<strong>Quase lá:</strong> inclua um número do jogo <em>e</em> o motivo ("porque..."). Ex.: "Joguei a Cova 2 porque 4 sementes chegam ao armazém (2 + 4 = 6)."';
    } else {
      window.playSfx('error');
      if (fb) fb.innerHTML = '<strong>Escreva um pouco mais:</strong> o que você decidiu, com qual número, e por quê.';
    }
  };

  window.copyMatchRecord = function (gameTitle) {
    const names = (document.getElementById('fichaStudents')?.value || 'Estudante / Dupla').trim();
    const refl = (document.getElementById('fichaReflection')?.value || '').trim() || '(sem explicação)';
    const statusTxt = (document.getElementById('statusBanner')?.innerText || '').trim();
    const seedInfo = window.getActiveClassSeed() || 'Modo Livre';
    const record = `📘 FICHA DA PARTIDA — PIPA 6º ANO (v13)\nJogo: ${gameTitle}\nEstudante(s): ${names}\nNível IA: ${window.getAiDifficulty().toUpperCase()} | Semente: ${seedInfo}\nPontos de lógica na partida: ${sessionLogicPoints} 🧠\nResultado: ${statusTxt}\nEstratégia: ${refl}`;
    navigator.clipboard?.writeText(record).then(() => {
      window.playSfx('success');
      alert('Ficha da partida copiada!');
    }).catch(() => prompt('Copie sua ficha:', record));
  };

  function updateDuoBanner() {
    const b = document.getElementById('duoStatusBanner');
    if (!b) return;
    const min = String(Math.floor(duoSeconds / 60)).padStart(2, '0');
    const sec = String(duoSeconds % 60).padStart(2, '0');
    b.innerHTML = `
      <span>👥 <strong>Dupla (${min}:${sec}):</strong>
      Estudante ${duoPilot} = <strong>piloto (joga)</strong> •
      Estudante ${duoPilot === 1 ? 2 : 1} = <strong>co-piloto (prevê antes da jogada)</strong></span>
      <button type="button" class="meta-btn" onclick="swapDuoRoles()">🔄 Trocar</button>
    `;
  }

  window.swapDuoRoles = function () {
    duoPilot = duoPilot === 1 ? 2 : 1;
    window.playSfx('bonus');
    updateDuoBanner();
  };

  window.toggleDuoMode = function () {
    duoModeActive = !duoModeActive;
    const btn = document.getElementById('btnDuoMode');
    const banner = document.getElementById('duoStatusBanner');
    if (btn) btn.classList.toggle('active', duoModeActive);
    if (!banner) return;
    if (duoModeActive) {
      duoSeconds = 600;
      banner.style.display = 'flex';
      updateDuoBanner();
      clearInterval(duoInterval);
      duoInterval = setInterval(() => {
        duoSeconds--;
        if (duoSeconds <= 0) {
          duoSeconds = 600;
          window.swapDuoRoles();
        } else {
          updateDuoBanner();
        }
      }, 1000);
    } else {
      clearInterval(duoInterval);
      banner.style.display = 'none';
    }
  };

  window.pipaResetMatchHelpers = function () {
    redAnswered.clear();
    skillsMissedThisMatch.clear();
    hintStep = 0;
    predAnsweredAtMove = -1;
    redOrder = shuffleCopy(redOrder.length ? redOrder : [0, 1, 2, 3, 4]);
    currentRedIndex = 0;
    const list = document.getElementById('redOptionsList');
    if (list) list.innerHTML = '';
    const hintBox = document.getElementById('socraticHintBox');
    if (hintBox) hintBox.style.display = 'none';
  };
  /* =========================================================
     FASE 3 & 4: MATRIZ BNCC, PORTFÓLIO IMPRIMÍVEL, PAINEL DO
     PROFESSOR, ERROS COMUNS DO 6º ANO & EXPORTAÇÃO CSV DA TURMA
     ========================================================= */
  const BNCC_MAP = {
    'lets-go': {
      axis: 'Probabilidade e Estatística',
      code: 'EF06MA30',
      desc: 'Calcular a probabilidade de um evento aleatório (soma de 2 dados, espaço amostral de 36 pares).'
    },
    'decifrando-codigos': {
      axis: 'Números',
      code: 'EF06MA01',
      desc: 'Comparar, ordenar e localizar números naturais em intervalos e desigualdades.'
    },
    'gamao': {
      axis: 'Números & Probabilidade',
      code: 'EF06MA06',
      desc: 'Resolver problemas envolvendo múltiplos (duplos 4×) e divisores de 24.'
    },
    'equilibrio': {
      axis: 'Números & Geometria',
      code: 'EF06MA03',
      desc: 'Aplicar multiplicação por parcelas iguais e visão espacial em malha hexagonal.'
    },
    'formas-e-cores': {
      axis: 'Geometria & Grandezas',
      code: 'EF06MA24',
      desc: 'Determinar área de poliominós, divisores de 484 e frações irredutíveis.'
    },
    'quatro-elementos': {
      axis: 'Números (Frações)',
      code: 'EF06MA09',
      desc: 'Calcular fração de quantidade (13/52 = 1/4 = 25%) sem reposição.'
    },
    'mancala': {
      axis: 'Números (Divisão Euclidiana)',
      code: 'EF06MA03',
      desc: 'Utilizar quociente e resto da divisão por 13 (S = 13q + r) na contagem cíclica.'
    }
  };

  window.BNCC_MAP = BNCC_MAP;

  const COMMON_ERRORS_DB = [
    {
      game: "🐒 Let's Go (EF06MA30)",
      misconception: 'Achar que todas as somas de 2 a 12 têm a mesma probabilidade (1/11) de sair.',
      mediation: 'Peça à dupla para listar quantos pares formam soma 2 (apenas 1+1) versus soma 7 (6 pares em 36) usando o Termômetro Probabilístico.'
    },
    {
      game: '🔐 Decifrando Códigos (EF06MA01)',
      misconception: 'Ignorar a regra de desempate (Preta < Branca) ou incluir os extremos em intervalos abertos.',
      mediation: 'Destaque o sinal estrito (<) no Investigador de Intervalos e pergunte: "Se 5 Branco já apareceu à esquerda, o 5 ainda cabe aqui?"'
    },
    {
      game: '🎲 Gamão (EF06MA06)',
      misconception: 'Deixar peças isoladas (blots) no quadrante inicial sem perceber o alcance de 6 casas do oponente.',
      mediation: 'Use o Radar de Exposição e pergunte quantas combinações de 2 dados atingem distância 6 (17 de 36).'
    },
    {
      game: '⬡ Equilíbrio (EF06MA03)',
      misconception: 'Misturar um número diferente na 5ª casa de uma linha pronta, zerando toda a pontuação.',
      mediation: 'Mostre o Raio-X das 3 linhas e oriente o descarte estratégico de peças incompatíveis em linhas já comprometidas.'
    },
    {
      game: '🧩 Formas e Cores (EF06MA24)',
      misconception: 'Tentar encostar arestas (lados) de peças da mesma cor ou deixar os pentaminós para o final.',
      mediation: 'Reforce a regra vértice-com-vértice (diagonal) e incentive calcular a fração irredutível da área ocupada sobre 484.'
    },
    {
      game: '🔥 Quatro Elementos (EF06MA09)',
      misconception: 'Jogar uma carta alta (11 ou 12) de outro elemento achando que ela ajuda a ganhar o altar da rodada.',
      mediation: 'Uma carta de outro elemento vai para o altar DELE. Pergunte: "Quantas cartas do elemento da rodada ainda faltam sair? Quem pode ter a maior?" (Rastreador: 13/52 = 1/4).'
    },
    {
      game: '🌱 Mancala (EF06MA03)',
      misconception: 'Dividir as sementes por 14 em vez de 13 (esquecendo que o Armazém adversário é pulado).',
      mediation: 'Use o Inspetor Euclidiano S = 13q + r e pergunte: "Qual resto faz a última semente cair exatamente no seu Armazém?"'
    }
  ];

  const TEACHER_PLANS = {
    '1': {
      title: '1º Bimestre — Probabilidade Básica, Composição Aditiva e Ordenação Numérica',
      stations: [
        { name: "Estação 1 (Digital • 10 min): Let's Go", focus: 'Agrupamento de 4 dados em pares e frequência das somas 2 a 12 (36 combinações).', question: 'Por que a coluna 7 é mais longa que as colunas 2 e 12? O tamanho é proporcional à chance (13 : 3 = 6 : 1)?' },
        { name: 'Estação 2 (Digital • 10 min): Decifrando Códigos', focus: 'Ordenação crescente (0 a 11), intervalos e regra de desempate Preta < Branca.', question: 'Se uma peça oculta está entre 6 Branco e 8 Preto, quais peças ainda são possíveis?' },
        { name: 'Estação 3 (Sistematização • 10 min): Ficha Semáforo', focus: 'Registro escrito da estratégia vencedora usando o botão Sinal Verde (🟢).', question: 'Em qual momento valeu mais a pena parar e salvar do que arriscar outra rolagem?' }
      ]
    },
    '2': {
      title: '2º Bimestre — Múltiplos, Divisores de 24 e Visão Espacial Hexagonal',
      stations: [
        { name: 'Estação 1 (Digital • 10 min): Gamão', focus: 'Divisores de 24 (4 quadrantes de 6 casas), múltiplos 4× nos duplos e contagem de pips.', question: 'Quantas casas ao todo você avança ao tirar duplo 6? E quais são todos os divisores de 24?' },
        { name: 'Estação 2 (Digital • 10 min): Equilíbrio', focus: 'Multiplicação por parcelas iguais (nº de casas × valor) nas linhas do hexágono e reação em cadeia (2× e 3×).', question: 'Por que vale mais fechar uma diagonal de 5 casas com 7 do que uma linha de 3 casas com 9?' },
        { name: 'Estação 3 (Sistematização • 10 min): Ficha Semáforo', focus: 'Comparação entre multiplicação garantida e risco de zerar uma linha por mistura.', question: 'Como você decidiu onde descartar uma peça que não combinava com suas linhas principais?' }
      ]
    },
    '3': {
      title: '3º Bimestre — Área, Divisores de 484, Poliominós e Frações (1/4)',
      stations: [
        { name: 'Estação 1 (Digital • 10 min): Formas e Cores', focus: 'Tabuleiro 22×22 = 484 casas, divisores de 484 e fração irredutível da área ocupada.', question: 'Se você ocupou 121 quadradinhos de 484, que fração e porcentagem do tabuleiro conquistou?' },
        { name: 'Estação 2 (Digital • 10 min): Quatro Elementos', focus: 'Fração de quantidade (13/52 = 1/4 = 25%), soma 1 + 2 + … + 12 = 78 e divisão com resto no empate dos altares.', question: 'Se 9 das 13 cartas de Vento já saíram e o 12 de Vento foi jogado, qual é a maior carta de Vento que ainda pode aparecer?' },
        { name: 'Estação 3 (Sistematização • 10 min): Ficha Semáforo', focus: 'Relação entre área, perímetro/vértices livres e probabilidade sem reposição.', question: 'Por que jogar os pentaminós (5 quadradinhos) nas primeiras rodadas amplia suas opções?' }
      ]
    },
    '4': {
      title: '4º Bimestre — Divisão Euclidiana (Quociente e Resto por 13) e Cultura Africana',
      stations: [
        { name: 'Estação 1 (Digital • 10 min): Mancala (4 sementes/cova)', focus: 'Contagem cíclica anti-horária e cálculo exato de queda no Armazém (Jogada Bônus).', question: 'Na primeira jogada com 4 sementes por cova, qual cova garante uma Jogada Bônus imediata?' },
        { name: 'Estação 2 (Digital • 10 min): Mancala (6 sementes/cova)', focus: 'Divisão Euclidiana S = 13q + r para prever voltas completas e capturas.', question: 'Se uma cova acumula 15 sementes (15 = 13 × 1 + 2), quantas casas após a origem cai a última semente?' },
        { name: 'Estação 3 (Sistematização • 10 min): Ficha Semáforo', focus: 'Registro da equação S = 13q + r aplicada em uma captura real da partida.', question: 'Como o resto da divisão por 13 ajudou você a planejar uma captura sem contar de 1 em 1?' }
      ]
    }
  };

  let classTimerInterval = null;
  let classTimerSeconds = 0;

  window.openTeacherPanel = function () {
    window.playSfx('click');
    window.renderTeacherStations();
    window.renderTeacherErrors();
    const m = document.getElementById('teacherModal');
    if (m) m.classList.add('open');
  };

  window.switchTeacherTab = function (tabName) {
    window.playSfx('click');
    ['stations', 'errors', 'skills', 'export'].forEach((t) => {
      const sec = document.getElementById('teacherTab_' + t);
      const btn = document.getElementById('btnTeacherTab_' + t);
      if (sec) sec.style.display = t === tabName ? 'block' : 'none';
      if (btn) btn.classList.toggle('active', t === tabName);
    });
    if (tabName === 'errors') window.renderTeacherErrors();
    if (tabName === 'skills') window.renderTeacherSkills();
  };

  window.renderTeacherStations = function () {
    const sel = document.getElementById('teacherBimSelect');
    const body = document.getElementById('teacherStationsBody');
    if (!sel || !body) return;
    const plan = TEACHER_PLANS[sel.value];
    body.innerHTML = `
      <div style="background:#eff6ff;padding:10px 12px;border-radius:10px;border-left:4px solid #2563eb;margin-bottom:10px;font-weight:700;color:#1e3a8a;">
        ${plan.title}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div style="border:1.5px dashed #0d9488;border-radius:10px;padding:10px 12px;background:#f0fdfa;font-size:0.86rem;color:#134e4a;">
          <strong>🗣️ Fechamento (5 min):</strong> a turma escolhe UMA jogada real e conversa: <em>O que você previu? O que aconteceu? O que foi diferente do que pensou? Por quê?</em>
        </div>
        ${plan.stations.map(st => `
          <div style="border:1.5px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#ffffff;">
            <strong style="color:#0f172a;display:block;margin-bottom:3px;">${st.name}</strong>
            <div style="font-size:0.86rem;color:#334155;margin-bottom:4px;"><strong>Foco Matemático:</strong> ${st.focus}</div>
            <div style="font-size:0.84rem;color:#0f766e;font-weight:600;">💬 Pergunta Disparadora: "${st.question}"</div>
          </div>
        `).join('')}
      </div>
    `;
  };

  window.renderTeacherErrors = function () {
    const box = document.getElementById('teacherErrorsBody');
    if (!box) return;
    box.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:8px;max-height:340px;overflow-y:auto;padding-right:4px;">
        ${COMMON_ERRORS_DB.map(item => `
          <div style="border:1.5px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#ffffff;">
            <strong style="color:#1e3a8a;display:block;margin-bottom:3px;">${item.game}</strong>
            <div style="font-size:0.85rem;color:#b91c1c;margin-bottom:4px;"><strong>⚠️ Erro Comum:</strong> ${item.misconception}</div>
            <div style="font-size:0.85rem;color:#065f46;"><strong>🧭 Mediação Docente:</strong> ${item.mediation}</div>
          </div>
        `).join('')}
      </div>
    `;
  };

  window.renderTeacherSkills = function () {
    const box = document.getElementById('teacherSkillsBody');
    if (!box) return;
    const st = window.getSkillStats();
    const j = st.justified;
    const jTotal = j.none + j.partial + j.full;
    const skillRows = st.skills.length
      ? st.skills.map((r) => `<tr><td>${r.game}</td><td>${r.skill}</td><td style="text-align:center;">${r.ok}/${r.total}</td><td><div class="skill-bar"><span style="width:${r.pct}%"></span></div> ${r.pct}%</td></tr>`).join('')
      : '<tr><td colspan="4" style="color:#64748b;">Ainda não há jogadas ou respostas registradas neste navegador.</td></tr>';
    const errRows = st.errors.slice(0, 8).map((e) => `<li><strong>${e.game}:</strong> ${e.tag} <span class="badge badge-both">${e.n}×</span></li>`).join('');
    box.innerHTML = `
      <p style="font-size:0.84rem;color:#334155;margin-bottom:8px;">Dados das <strong>jogadas e respostas reais</strong> feitas neste navegador (previsões no tabuleiro, desafios, falácias e puzzles). Para a turma toda, peça o 📋 Boletim de cada dupla e cole na aba de exportação.</p>
      <div style="overflow-x:auto;"><table class="skills-table">
        <thead><tr><th>Jogo</th><th>Habilidade</th><th>Acertos</th><th>Domínio</th></tr></thead>
        <tbody>${skillRows}</tbody>
      </table></div>
      <h3 style="font-size:0.95rem;margin:12px 0 6px;color:#991b1b;">⚠️ Erros mais frequentes</h3>
      <ul style="font-size:0.85rem;padding-left:18px;">${errRows || '<li style="color:#64748b;">Nenhum erro registrado ainda.</li>'}</ul>
      <h3 style="font-size:0.95rem;margin:12px 0 6px;color:#14532d;">✍️ Qualidade das justificativas (${jTotal})</h3>
      <div style="font-size:0.85rem;">Sem motivo: <strong>${j.none}</strong> • Motivo parcial: <strong>${j.partial}</strong> • Motivo completo: <strong>${j.full}</strong></div>
      <button type="button" class="btn btn-outline" style="margin-top:10px;padding:5px 10px;font-size:0.8rem;" onclick="if(confirm('Apagar os registros de habilidades deste navegador?')){resetSkillStats();renderTeacherSkills();}">🧹 Limpar registros</button>
    `;
  };

  window.exportClassCsv = function () {
    const prog = window.getStudentProgress();
    const rows = window.getBnccAnalytics();
    const seed = window.getActiveClassSeed() || 'Livre';
    const dateStr = new Date().toLocaleDateString('pt-BR');

    const header = ['Data', 'Semente_Turma', 'Jogo', 'Habilidade_BNCC', 'Eixo_Tematico', 'Vitorias', 'Selo_Mestre_Logico', 'Status_Dominio', 'Pontos_Logica_Total'];
    const csvLines = [header.join(';')];

    rows.forEach((r) => {
      csvLines.push([
        dateStr,
        seed,
        `"${r.game}"`,
        r.code,
        `"${r.axis}"`,
        r.wins,
        r.seal ? 'Sim' : 'Nao',
        `"${r.status}"`,
        prog.logicPoints || 0
      ].join(';'));
    });

    csvLines.push('');
    csvLines.push('EIXO_RADAR_LOGICO;HABILIDADES_BNCC;DOMINIO_PCT;NIVEL');
    window.getLogicRadarAnalytics().forEach((ax) => {
      csvLines.push(`"${ax.title}";"${ax.bncc}";${ax.pct}%;"${ax.level}"`);
    });

    const sk = window.getSkillStats();
    csvLines.push('');
    csvLines.push('JOGO;HABILIDADE;ACERTOS;TENTATIVAS;DOMINIO_PCT');
    sk.skills.forEach((r) => csvLines.push(`"${r.game}";"${r.skill}";${r.ok};${r.total};${r.pct}%`));
    csvLines.push('');
    csvLines.push('JOGO;ERRO_FREQUENTE;VEZES');
    sk.errors.forEach((e) => csvLines.push(`"${e.game}";"${e.tag.replace(/"/g, '""')}";${e.n}`));
    csvLines.push('');
    csvLines.push(`JUSTIFICATIVAS;SEM_MOTIVO;${sk.justified.none};PARCIAL;${sk.justified.partial};COMPLETO;${sk.justified.full}`);

    const pasted = (document.getElementById('teacherPasteBulletins')?.value || '').trim();
    if (pasted) {
      csvLines.push('');
      csvLines.push('BOLETINS_COLADOS_DA_TURMA');
      pasted.split('\n').forEach((line) => {
        if (line.trim()) csvLines.push(`"${line.replace(/"/g, '""')}"`);
      });
    }

    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_pipa_6ano_${seed.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    window.playSfx('success');
  };

  window.toggleClassTimer = function (minutes) {
    clearInterval(classTimerInterval);
    classTimerSeconds = minutes * 60;
    const disp = document.getElementById('teacherClockDisplay');
    if (!disp) return;
    const tick = () => {
      const m = String(Math.floor(classTimerSeconds / 60)).padStart(2, '0');
      const s = String(classTimerSeconds % 60).padStart(2, '0');
      disp.textContent = `${m}:${s}`;
      if (classTimerSeconds <= 0) {
        clearInterval(classTimerInterval);
        window.playSfx('bonus');
        disp.textContent = '00:00 (Trocar!)';
      }
      classTimerSeconds--;
    };
    tick();
    classTimerInterval = setInterval(tick, 1000);
  };

  const LOGIC_RADAR_AXES = [
    {
      id: 'prob',
      icon: '🎲',
      title: 'Probabilidade & Combinatória',
      bncc: 'EF06MA30 • EF06MA06',
      color: '#38bdf8',
      games: ['lets-go', 'gamao']
    },
    {
      id: 'deduc',
      icon: '🔐',
      title: 'Dedução & Intervalos',
      bncc: 'EF06MA01',
      color: '#a78bfa',
      games: ['decifrando-codigos']
    },
    {
      id: 'mult',
      icon: '⬡',
      title: 'Múltiplos & Visão Espacial',
      bncc: 'EF06MA03',
      color: '#fbbf24',
      games: ['equilibrio']
    },
    {
      id: 'geom',
      icon: '🧩',
      title: 'Geometria, Área & Perímetro',
      bncc: 'EF06MA24',
      color: '#34d399',
      games: ['formas-e-cores']
    },
    {
      id: 'frac',
      icon: '🌱',
      title: 'Frações & Divisão Euclidiana',
      bncc: 'EF06MA09 • EF06MA03',
      color: '#f472b6',
      games: ['quatro-elementos', 'mancala']
    }
  ];

  window.getLogicRadarAnalytics = function () {
    const prog = window.getStudentProgress();
    const totalLogic = prog.logicPoints || 0;
    const logicBonus = Math.min(20, Math.round(totalLogic * 0.5));
    return LOGIC_RADAR_AXES.map((ax) => {
      const n = ax.games.length;
      let rawPts = 0;
      ax.games.forEach((slug) => {
        if ((prog.wins[slug] || 0) > 0) rawPts += 50;
        if (prog.logicSeals && prog.logicSeals[slug]) rawPts += 35;
      });
      const basePct = Math.round(rawPts / n);
      const pct = Math.min(100, basePct + (basePct > 0 ? logicBonus : Math.min(15, logicBonus)));
      let level = 'Explorador';
      if (pct >= 85) level = 'Mestre Lógico 💎';
      else if (pct >= 60) level = 'Consolidado 🏅';
      else if (pct >= 25) level = 'Em Evolução 📈';
      return { ...ax, pct, level };
    });
  };

  window.getBnccAnalytics = function () {
    const prog = window.getStudentProgress();
    return Object.entries(BNCC_MAP).map(([slug, info]) => {
      const meta = MEDAL_CATALOG[slug];
      const wins = prog.wins[slug] || 0;
      const seal = !!(prog.logicSeals && prog.logicSeals[slug]);
      let status = 'Em exploração';
      let pct = 15;
      if (wins > 0 && seal) {
        status = 'Dominado (Medalha + Selo Lógico)';
        pct = 100;
      } else if (wins > 0 || seal) {
        status = 'Consolidado';
        pct = 70;
      }
      return { slug, game: meta.game, icon: meta.icon, ...info, wins, seal, status, pct };
    });
  };

  window.openStudentPortfolio = function () {
    window.playSfx('click');
    const prog = window.getStudentProgress();
    const rows = window.getBnccAnalytics();
    const unlocked = rows.filter(r => r.wins > 0).length;
    const seals = rows.filter(r => r.seal).length;
    const seed = window.getActiveClassSeed() || 'Modo Livre';
    const studentName = prompt('Digite seu nome completo (ou nome da dupla) para o Portfólio:', '') || 'Estudante — 6º Ano';

    const win = window.open('', '_blank', 'width=880,height=720');
    if (!win) {
      alert('Permita pop-ups no navegador para abrir o Portfólio Imprimível.');
      return;
    }

    win.document.write(`
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>Portfólio Matemático PIPA — ${studentName}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 28px; line-height: 1.45; }
          .header { border-bottom: 3px solid #2563eb; padding-bottom: 14px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; }
          .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
          .kpi { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 10px; text-align: center; background: #f8fafc; }
          .kpi strong { display: block; font-size: 1.35rem; color: #1d4ed8; }
          table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
          th { background: #eff6ff; color: #1e3a8a; }
          .footer { margin-top: 24px; display: flex; justify-content: space-between; font-size: 0.85rem; color: #475569; }
          @media print { .no-print { display: none; } body { margin: 12px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 style="margin:0;font-size:1.4rem;">🎓 Portfólio de Aprendizagem Matemática — PIPA (6º Ano)</h1>
            <p style="margin:4px 0 0;">Estudante(s): <strong>${studentName}</strong> • Turma/Semente: <strong>${seed}</strong> • Data: ${new Date().toLocaleDateString('pt-BR')}</p>
          </div>
          <button class="no-print" onclick="window.print()" style="padding:10px 16px;background:#2563eb;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">🖨️ Imprimir / Salvar PDF</button>
        </div>

        <div class="kpis">
          <div class="kpi"><span>Medalhas</span><strong>${unlocked} / 7</strong></div>
          <div class="kpi"><span>Selos Lógicos 💎</span><strong>${seals} / 7</strong></div>
          <div class="kpi"><span>Pontos de Lógica 🧠</span><strong>${prog.logicPoints || 0}</strong></div>
          <div class="kpi"><span>Vitórias Totais</span><strong>${prog.totalWins || 0}</strong></div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Jogo</th>
              <th>Habilidade BNCC</th>
              <th>Eixo Temático</th>
              <th>Conquistas</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td>${r.icon} <strong>${r.game}</strong></td>
                <td><code>${r.code}</code> — ${r.desc}</td>
                <td>${r.axis}</td>
                <td>${r.wins > 0 ? `🏅 ${r.wins} vitória(s)` : '—'} ${r.seal ? '• 💎 Mestre Lógico' : ''}</td>
                <td><strong>${r.status}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h3 style="margin:18px 0 8px;color:#1e3a8a;font-size:1.05rem;">🧭 Radar de Raciocínio Lógico — 5 Eixos BNCC</h3>
        <table style="margin-bottom:14px;">
          <thead>
            <tr>
              <th>Eixo Cognitivo</th>
              <th>Habilidades BNCC</th>
              <th>Domínio (%)</th>
              <th>Nível Alcançado</th>
            </tr>
          </thead>
          <tbody>
            ${window.getLogicRadarAnalytics().map(ax => `
              <tr>
                <td>${ax.icon} <strong>${ax.title}</strong></td>
                <td><code>${ax.bncc}</code></td>
                <td><strong>${ax.pct}%</strong></td>
                <td>${ax.level}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <span>Componente Curricular AFMAT02 — Jogos Matemáticos (6º Ano)</span>
          <span>Assinatura do(a) Professor(a): ___________________________</span>
        </div>
      </body>
      </html>
    `);
    win.document.close();
  };

  window.copyStudentReport = function () {
    const prog = window.getStudentProgress();
    const entries = Object.entries(MEDAL_CATALOG);
    let unlocked = 0;
    let sealsCount = 0;
    const lines = entries.map(([id, meta]) => {
      const w = prog.wins[id] || 0;
      const hasSeal = !!prog.logicSeals[id];
      if (w > 0) unlocked++;
      if (hasSeal) sealsCount++;
      const stars = (prog.stars && prog.stars[id]) || [false, false, false];
      return `${w > 0 ? '🏅' : '🔒'} ${meta.game} — ${meta.title}: ${w} vitória(s) ${stars.map(v => (v ? '⭐' : '☆')).join('')} ${hasSeal ? '| 💎 Selo Mestre Lógico' : ''}`;
    });
    const sk = window.getSkillStats();
    if (sk.skills.length) {
      lines.push('--- Habilidades (acertos/tentativas) ---');
      sk.skills.forEach((r) => lines.push(`${r.game} • ${r.skill}: ${r.ok}/${r.total}`));
    }
    if (sk.errors.length) {
      lines.push('--- Erros mais frequentes ---');
      sk.errors.slice(0, 5).forEach((e) => lines.push(`${e.game} • ${e.tag} (${e.n}×)`));
    }
    const header = `🎓 BOLETIM DE CONQUISTAS — JOGOS MATEMÁTICOS PIPA (6º ANO)\nData: ${new Date().toLocaleDateString('pt-BR')} | Medalhas: ${unlocked}/7 | Selos Lógicos: ${sealsCount}/7 | Pontos de Lógica: ${prog.logicPoints || 0} 🧠\n--------------------------------------------------`;
    const text = `${header}\n${lines.join('\n')}`;
    navigator.clipboard?.writeText(text).then(() => {
      window.playSfx('success');
      alert('Boletim de Conquistas copiado! Cole no caderno digital ou envie ao professor.');
    }).catch(() => prompt('Copie seu Boletim:', text));
  };

  window.openRules = function () {
    window.playSfx('click');
    const m = document.getElementById('rulesModal');
    if (m) m.classList.add('open');
  };

  window.closeRules = function () {
    window.playSfx('click');
    const m = document.getElementById('rulesModal');
    if (m) m.classList.remove('open');
  };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const swPath = window.location.pathname.includes('/jogos/') ? '../sw.js' : './sw.js';
    navigator.serviceWorker.register(swPath).catch(() => {});
  }

  function boot() {
    applyFont();
    applyTheme();
    injectA11yBar();
    injectVLibras();
    initMetacognitiveLayer();
    observeStatusBanner();

    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* =========================================================
   MÓDULO v11: FIM DE PARTIDA, ESTRELAS, TUTORIAL JOGÁVEL,
   DETETIVE DE FALÁCIAS LIGADO AO TABULEIRO E PUZZLES RELÂMPAGO
   ========================================================= */
(function () {
  const SLUG_MATCH = window.location.pathname.match(/\/jogos\/([a-z0-9-]+)\.html/i);
  const CURRENT_SLUG = SLUG_MATCH ? SLUG_MATCH[1] : 'hub';

  // Som extra 'unlock'
  const origPlaySfx = window.playSfx;
  window.playSfx = function (type, stepIndex = 0) {
    if (type === 'unlock' && typeof origPlaySfx === 'function') {
      origPlaySfx('bonus', stepIndex);
      setTimeout(() => origPlaySfx('success', stepIndex + 1), 90);
      return;
    }
    if (typeof origPlaySfx === 'function') origPlaySfx(type, stepIndex);
  };

  // ---------------------------------------------------------
  // 1. PARTIDA: INÍCIO, FIM (REGISTRO ÚNICO POR EVENTO) E ESTRELAS
  // ---------------------------------------------------------
  const match = { id: 0, ended: false, explained: false, mathGoal: false, result: null };

  window.pipaNewMatch = function () {
    match.id += 1;
    match.ended = false;
    match.explained = false;
    match.mathGoal = false;
    match.result = null;
    if (typeof window.pipaResetSessionPoints === 'function') window.pipaResetSessionPoints();
    if (typeof window.pipaResetMatchHelpers === 'function') window.pipaResetMatchHelpers();
    const banner = document.getElementById('statusBanner');
    if (banner) banner.classList.remove('win-glow');
    const end = document.getElementById('pipaEndModal');
    if (end) end.classList.remove('open');
    window.cancelFallacyDetective && window.cancelFallacyDetective(true);
    window.updateHudStars && window.updateHudStars();
  };

  // O jogo avisa quando o estudante cumpre a meta matemática da partida (2ª estrela).
  window.pipaMarkMathGoal = function (label) {
    if (match.mathGoal) return;
    match.mathGoal = label || true;
    window.playSfx('unlock');
    showToast(`⭐ Meta matemática cumprida${typeof label === 'string' ? ': ' + label : ''}!`);
  };

  function saveStars(slug, stars) {
    const prog = window.getStudentProgress();
    const prev = (prog.stars && prog.stars[slug]) || [false, false, false];
    const merged = prev.map((v, i) => v || !!stars[i]);
    window.pipaSaveProgressPatch({ stars: { ...(prog.stars || {}), [slug]: merged } });
    window.updateHudStars();
    return merged;
  }

  window.pipaAwardExplainStar = function () {
    match.explained = true;
    if (CURRENT_SLUG === 'hub') return;
    saveStars(CURRENT_SLUG, [false, false, true]);
    renderEndStars();
  };

  /**
   * Chamado pelos jogos ao fim de cada partida.
   * result: 'win' | 'loss' | 'draw'
   * vsAI: false em partidas de 2 jogadores locais (não contam medalha).
   */
  window.pipaEndMatch = function (opts) {
    if (match.ended) return false;
    match.ended = true;
    const o = Object.assign({ result: 'draw', vsAI: true, title: '', detail: '', best: '', rematch: null }, opts || {});
    match.result = o.result;
    const slug = CURRENT_SLUG;
    const prog = window.getStudentProgress();
    const played = { ...(prog.played || {}) };
    played[slug] = (played[slug] || 0) + 1;
    window.pipaSaveProgressPatch({ played });

    if (o.result === 'win' && o.vsAI) {
      window.recordGameWin(slug);
    } else if (o.result === 'win') {
      window.playSfx('win');
      window.launchConfetti();
    } else if (o.result === 'loss') {
      window.playSfx('error');
    } else {
      window.playSfx('success');
    }

    const stars = saveStars(slug, [o.result === 'win' && o.vsAI, !!match.mathGoal, match.explained]);
    window.renderPipaDrawerTools && window.renderPipaDrawerTools();
    showEndModal(o, stars);
    return true;
  };

  function ensureEndModal() {
    let m = document.getElementById('pipaEndModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'pipaEndModal';
    m.className = 'modal-backdrop';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'pipaEndTitle');
    document.body.appendChild(m);
    return m;
  }

  let lastEndOpts = null;

  function renderEndStars() {
    const box = document.getElementById('pipaEndStars');
    if (!box || !lastEndOpts) return;
    const now = [lastEndOpts.result === 'win' && lastEndOpts.vsAI, !!match.mathGoal, match.explained];
    const labels = ['Vencer a partida', typeof match.mathGoal === 'string' ? `Meta: ${match.mathGoal}` : 'Cumprir a meta matemática', 'Explicar a estratégia'];
    box.innerHTML = now.map((ok, i) => `
      <div class="end-star ${ok ? 'on' : ''}"><span>${ok ? '⭐' : '☆'}</span><small>${labels[i]}</small></div>
    `).join('');
  }

  function showEndModal(o, stars) {
    lastEndOpts = o;
    const m = ensureEndModal();
    const heads = {
      win: o.vsAI ? '🏆 Vitória!' : '🏆 Fim de partida!',
      loss: '🤖 Desta vez a IA venceu',
      draw: '🤝 Empate!'
    };
    m.innerHTML = `
      <div class="modal-card end-card" id="pipaEndCard">
        <h2 id="pipaEndTitle">${o.title || heads[o.result] || 'Fim de partida'}</h2>
        ${o.detail ? `<p class="end-detail">${o.detail}</p>` : ''}
        ${o.best ? `<div class="end-best"><strong>🌟 Sua melhor jogada:</strong> ${o.best}</div>` : ''}
        <div class="end-stars" id="pipaEndStars"></div>
        <p class="end-note">Estrelas guardadas neste jogo: ${stars.map(s => (s ? '⭐' : '☆')).join('')}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" id="pipaRematchBtn">🔁 Revanche</button>
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('pipaEndModal').classList.remove('open');openGreenEval()">✍️ Explicar estratégia</button>
          <button type="button" class="btn btn-outline" onclick="document.getElementById('pipaEndModal').classList.remove('open')">Ver tabuleiro</button>
        </div>
      </div>
    `;
    renderEndStars();
    const rb = document.getElementById('pipaRematchBtn');
    rb.onclick = () => {
      m.classList.remove('open');
      if (typeof o.rematch === 'function') o.rematch();
    };
    if (typeof o.rematch !== 'function') rb.style.display = 'none';
    setTimeout(() => m.classList.add('open'), o.result === 'win' ? 900 : 500);
  }

  // ---------------------------------------------------------
  // 2. AVISOS RÁPIDOS E "COMBO" SOBRE O TABULEIRO
  // ---------------------------------------------------------
  function showToast(msg, ms = 2600) {
    let t = document.getElementById('pipaToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'pipaToast';
      t.className = 'pipa-toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('open');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('open'), ms);
  }
  window.pipaToast = showToast;

  window.pipaComboPop = function (text, anchorSelector) {
    const anchor = anchorSelector ? document.querySelector(anchorSelector) : null;
    const pop = document.createElement('div');
    pop.className = 'pipa-combo-pop';
    pop.textContent = text;
    document.body.appendChild(pop);
    const r = anchor ? anchor.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    pop.style.left = `${Math.max(8, r.left + r.width / 2)}px`;
    pop.style.top = `${Math.max(70, r.top + r.height / 2)}px`;
    setTimeout(() => pop.remove(), 2300);
  };

  // ---------------------------------------------------------
  // 3. TUTORIAL JOGÁVEL DE 3 PASSOS (1ª VISITA DE CADA JOGO)
  // ---------------------------------------------------------
  const TUTORIALS = {
    'lets-go': [
      '🎯 Objetivo: chegar ao topo de 3 palmeiras antes da IA. Cada palmeira é uma soma de 2 dados (2 a 12).',
      '🎲 Sua vez: toque em "Rolar 4 Dados" e escolha um jeito de juntar os dados em 2 somas.',
      '🛑 Depois decida: rolar de novo (risco) ou "Parar e Salvar". A 🧰 Ajuda guarda o Oráculo, dicas e desafios.'
    ],
    'decifrando-codigos': [
      '🎯 Objetivo: descobrir todas as peças "?" do código da IA. As peças ficam em ordem crescente; no empate, a Preta vem antes.',
      '🔍 Sua vez: toque numa peça "?" da IA e escolha um número. Comece pela peça com menos possibilidades!',
      '🦓 Use a Grade Zebra para eliminar números. Acertou? Pode tentar de novo ou encerrar o turno.'
    ],
    'gamao': [
      '🎯 Objetivo: levar suas 15 peças brancas até as casas 1 a 6 e tirá-las do tabuleiro antes da IA.',
      '🎲 Sua vez: toque em "Rolar 2 Dados", depois toque numa casa com peça sua e no destino em verde.',
      '🛡️ Peça sozinha pode ser capturada; 2 peças juntas fecham a casa. Dicas e desafios ficam na 🧰 Ajuda.'
    ],
    'equilibrio': [
      '🎯 Objetivo: fazer mais pontos que a IA fechando linhas com o mesmo número (casas × valor).',
      '⬡ Sua vez: toque numa casa vazia do hexágono para encaixar a peça da rodada.',
      '⚡ Fechar 2 linhas de uma vez dobra os pontos; 3 linhas, triplica. O Raio-X mostra se a casa combina.'
    ],
    'formas-e-cores': [
      '🎯 Objetivo: cobrir mais casas do tabuleiro que a IA com as suas peças.',
      '🧩 Sua vez: escolha uma peça, gire (R) ou espelhe (E) e toque na grade. A 1ª peça cobre o seu canto.',
      '📐 Peças da mesma cor só encostam pelas quinas, nunca pelos lados. As grandes primeiro!'
    ],
    'quatro-elementos': [
      '🎯 Objetivo: somar mais pontos em 13 rodadas ganhando os altares dos elementos.',
      '🃏 Sua vez: toque numa carta. Se tiver carta do elemento da rodada (destacado), precisa jogá-la (ou o Mago).',
      '🧙 O Mago copia a maior carta do elemento da rodada. Empate divide os pontos do altar.'
    ],
    'mancala': [
      '🎯 Objetivo: juntar mais sementes no seu armazém (à direita) do que a IA.',
      '🌱 Sua vez: toque numa das 6 covas de baixo. As sementes são semeadas uma a uma, no sentido anti-horário.',
      '⭐ Última semente no seu armazém = joga de novo. Em cova sua vazia = captura a cova da frente!'
    ]
  };

  let tutStep = 0;
  let tutWaitingMove = false;

  window.startPipaTutorial = function (force) {
    const steps = TUTORIALS[CURRENT_SLUG];
    if (!steps) return;
    const key = `pipa6_tut_done_${CURRENT_SLUG}`;
    if (!force && localStorage.getItem(key) === 'true') return;
    tutStep = 0;
    renderTutorial();
  };

  function renderTutorial() {
    const steps = TUTORIALS[CURRENT_SLUG];
    let card = document.getElementById('pipaTutorial');
    if (!card) {
      card = document.createElement('div');
      card.id = 'pipaTutorial';
      card.className = 'pipa-tutorial';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-label', 'Tutorial de 3 passos');
      document.body.appendChild(card);
    }
    const isPlayStep = tutStep === 1;
    tutWaitingMove = isPlayStep;
    card.innerHTML = `
      <div class="tut-dots">${steps.map((_, i) => `<span class="${i === tutStep ? 'on' : ''}"></span>`).join('')}</div>
      <p>${steps[tutStep]}</p>
      <div class="tut-actions">
        <button type="button" class="btn btn-outline" onclick="endPipaTutorial()">Pular</button>
        ${isPlayStep
          ? '<span class="tut-wait">👆 Faça sua jogada no tabuleiro</span>'
          : `<button type="button" class="btn btn-primary" onclick="nextPipaTutorial()">${tutStep === steps.length - 1 ? 'Jogar! ▶' : 'Próximo ›'}</button>`}
      </div>
    `;
    card.classList.add('open');
    if (isPlayStep) {
      const target = document.querySelector('.panel, .bg-board, .hex-board, .mancala-board');
      if (target) target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  window.nextPipaTutorial = function () {
    const steps = TUTORIALS[CURRENT_SLUG];
    window.playSfx('click');
    if (tutStep >= steps.length - 1) {
      window.endPipaTutorial();
      return;
    }
    tutStep += 1;
    renderTutorial();
  };

  window.endPipaTutorial = function () {
    localStorage.setItem(`pipa6_tut_done_${CURRENT_SLUG}`, 'true');
    tutWaitingMove = false;
    const card = document.getElementById('pipaTutorial');
    if (card) card.classList.remove('open');
  };

  window.addEventListener('pipa:move', () => {
    if (tutWaitingMove) {
      tutWaitingMove = false;
      window.playSfx('success');
      setTimeout(() => window.nextPipaTutorial(), 700);
    }
  });

  // ---------------------------------------------------------
  // 4. DETETIVE DE FALÁCIAS — O CLIQUE NO TABULEIRO É VALIDADO
  // ---------------------------------------------------------
  const FALLACIES_DB = {
    'lets-go': [
      { id: 'lg1', claim: '“As somas 2 e 12 têm a mesma chance de sair que a soma 7.”', hint: 'Toque na palmeira 7 ou numa das pontas (2 ou 12) e compare as frequências no rodapé.', validTargets: ['col-7', 'col-2', 'col-12'], explanation: 'A soma 7 tem 6 jeitos em 36 (16,7%); as somas 2 e 12 têm 1 jeito cada (2,8%).' },
      { id: 'lg2', claim: '“Se estou subindo as colunas 6, 7 e 8, nunca vou ficar sem jogada.”', hint: 'Toque numa palmeira de soma pequena (2, 3 ou 4): ela mostra uma rolagem que não serve.', validTargets: ['col-2', 'col-3', 'col-4'], explanation: 'Com os dados 1, 1, 2 e 2, as somas possíveis são só 2, 3 e 4. Nenhuma é 6, 7 ou 8.' },
      { id: 'lg3', claim: '“Com macaquinhos nas colunas 2, 3 e 12, mais da metade dos pares de dados me ajuda.”', hint: 'Toque nas palmeiras 2, 3 ou 12 e some as frequências delas.', validTargets: ['col-2', 'col-3', 'col-12'], explanation: '1 + 2 + 1 = 4 pares em 36 (11%), bem menos que a metade.' }
    ],
    'decifrando-codigos': [
      { id: 'dc1', claim: '“A primeira peça do código da IA pode ser o 11.”', hint: 'Toque na peça #1 do código da IA: quantas peças maiores precisam caber à direita dela?', validTargets: ['tile-0'], explanation: 'Com pelo menos 3 peças à direita, a #1 é no máximo a 10 Preta (seguida de 10 Branca, 11 Preta e 11 Branca).' },
      { id: 'dc2', claim: '“Toda peça PRETA guarda um número ímpar.”', hint: 'Toque numa peça preta com número par (no seu código ou revelada no da IA).', validTargets: ['any-tile'], check: (el) => { const raw = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(''); const v = parseInt(raw, 10); return el.classList.contains('black') && !Number.isNaN(v) && v % 2 === 0; }, explanation: 'Há peças pretas e brancas para todos os números de 0 a 11, pares e ímpares.' },
      { id: 'dc3', claim: '“Se a peça #2 vale 4 e a #4 vale 6, a peça #3 pode valer 7.”', hint: 'Toque na peça do meio (#3) do código da IA.', validTargets: ['tile-2'], explanation: 'Na ordem crescente, a #3 fica entre 4 e 6: só pode ser 4 Branca, 5 ou 6 Preta.' }
    ],
    'gamao': [
      { id: 'gm1', claim: '“Tirar um duplo qualquer é tão raro quanto tirar (3, 5) nessa ordem: 1/36.”', hint: 'Toque em qualquer casa do tabuleiro para registrar: quantos duplos existem de (1,1) a (6,6)?', validTargets: ['any-point'], explanation: 'Há 6 duplos em 36 resultados: 6/36 = 1/6. Um resultado específico como (3, 5) é 1/36.' },
      { id: 'gm2', claim: '“Um muro de 3 casas seguidas bloqueia todos os lançamentos.”', hint: 'Toque numa casa logo depois de um muro: os dados 4, 5 e 6 pulam 3 casas.', validTargets: ['any-point'], explanation: 'Um muro de 3 casas só bloqueia passos de 1, 2 e 3. Só 6 casas seguidas bloqueiam tudo.' },
      { id: 'gm3', claim: '“Uma peça sozinha é tão segura quanto 2 peças juntas.”', hint: 'Toque numa casa com uma peça sozinha.', validTargets: ['any-point'], explanation: 'Peça sozinha pode ser capturada; 2 ou mais peças da mesma cor fecham a casa.' }
    ],
    'equilibrio': [
      { id: 'eq1', claim: '“Toda casa do hexágono fica em 3 linhas de 5 casas.”', hint: 'Toque numa casa da borda e conte o tamanho das linhas que passam por ela.', validTargets: ['any-hex'], explanation: 'Nenhuma casa fica em 3 linhas de 5. A do centro está em duas diagonais de 5 casas e numa vertical de 3; nas bordas as linhas são ainda menores.' },
      { id: 'eq2', claim: '“Fechar 2 linhas na mesma jogada dá só a soma das duas, sem bônus.”', hint: 'Toque numa casa em que duas linhas se cruzam.', validTargets: ['any-hex'], explanation: 'Fechar 2 linhas juntas dobra a soma (2×); fechar 3 linhas, triplica (3×).' },
      { id: 'eq3', claim: '“Uma linha de 4 casas com 8, 8, 8 e 3 ainda vale 3 × 8 = 24 pontos.”', hint: 'Toque em qualquer casa: lembre a regra de pontuação das linhas.', validTargets: ['any-hex'], explanation: 'A linha só pontua se todas as casas tiverem o mesmo número. Com um 3 no meio, vale 0.' }
    ],
    'formas-e-cores': [
      { id: 'fc1', claim: '“Duas peças de 4 quadradinhos têm sempre o mesmo perímetro.”', hint: 'Toque na grade: compare o quadrado 2×2 (P = 8) com a barra 1×4 (P = 10).', validTargets: ['any-grid'], explanation: 'Mesma área, perímetros diferentes: o 2×2 tem P = 8 e a barra 1×4 tem P = 10.' },
      { id: 'fc2', claim: '“Girar ou espelhar uma peça muda a área dela.”', hint: 'Toque na grade depois de girar a peça e conte os quadradinhos.', validTargets: ['any-grid'], explanation: 'Girar e espelhar não mudam área nem perímetro: só a posição.' },
      { id: 'fc3', claim: '“Posso encostar minha peça lado a lado com outra peça minha.”', hint: 'Toque na grade junto a uma peça sua e veja a pré-visualização ficar vermelha.', validTargets: ['any-grid'], explanation: 'Peças da mesma cor só se tocam pelas quinas, nunca pelos lados.' }
    ],
    'quatro-elementos': [
      { id: 'qe1', claim: '“No início, cada elemento é 1/5 do baralho.”', hint: 'Toque numa faixa do Rastreador de Frações.', validTargets: ['any-tracker'], explanation: 'São 13 cartas de cada um dos 4 elementos: 13/52 = 1/4, não 1/5.' },
      { id: 'qe2', claim: '“Se 9 das 13 cartas de Fogo já saíram, faltam sair 9/13 delas.”', hint: 'Toque no Rastreador: quantas cartas de Fogo SOBRAM?', validTargets: ['any-tracker'], explanation: 'Sobram 13 − 9 = 4 cartas: 4/13 do elemento.' },
      { id: 'qe3', claim: '“As cartas de 1 a 12 de um elemento somam 60.”', hint: 'Toque no Rastreador e faça 1 + 2 + ... + 12.', validTargets: ['any-tracker'], explanation: '1 + 2 + ... + 12 = (12 × 13) ÷ 2 = 78.' }
    ],
    'mancala': [
      { id: 'mc1', claim: '“Uma cova com 13 sementes termina no meu armazém.”', hint: 'Toque numa cova sua: com 13 sementes, onde a volta termina?', validTargets: ['any-pit'], explanation: '13 = 13 × 1 + 0: a volta é exata e a última semente cai na própria cova de saída.' },
      { id: 'mc2', claim: '“Na conta S = 13 × q + r, o resto r pode ser 13.”', hint: 'Toque numa cova sua e lembre: o resto é sempre menor que o divisor.', validTargets: ['any-pit'], explanation: 'Na divisão por 13, o resto vai de 0 a 12. Se sobrasse 13, caberia mais uma volta.' },
      { id: 'mc3', claim: '“Toda cova com 4 sementes leva a última semente ao meu armazém.”', hint: 'Toque numa cova em que 4 sementes NÃO chegam ao armazém.', validTargets: ['pit-0', 'pit-1', 'pit-3', 'pit-4', 'pit-5'], explanation: 'Só da Cova 2 (2 + 4 = 6) dá certo. Da Cova 0, por exemplo, 4 sementes param na Cova 4.' }
    ]
  };

  const BOARD_TARGETS = {
    'lets-go': (el) => {
      const col = el.closest('.tree-col');
      if (!col || !col.parentElement) return null;
      const idx = Array.from(col.parentElement.children).indexOf(col);
      return { el: col, codes: [`col-${idx + 2}`, 'any-col'] };
    },
    'decifrando-codigos': (el) => {
      const tile = el.closest('.code-tile');
      if (!tile) return null;
      const row = tile.parentElement;
      const idx = Array.from(row.children).indexOf(tile);
      const codes = ['any-tile'];
      if (row.id === 'cpuRow') codes.push(`tile-${idx}`);
      return { el: tile, codes };
    },
    'gamao': (el) => {
      const pt = el.closest('.point');
      return pt ? { el: pt, codes: ['any-point'] } : null;
    },
    'equilibrio': (el) => {
      const hex = el.closest('#hexBoard .hex-cell');
      return hex ? { el: hex, codes: ['any-hex'] } : null;
    },
    'formas-e-cores': (el) => {
      const cell = el.closest('#boardGrid .cell-22');
      return cell ? { el: cell, codes: ['any-grid'] } : null;
    },
    'quatro-elementos': (el) => {
      const pill = el.closest('.tracker-pill');
      return pill ? { el: pill, codes: ['any-tracker'] } : null;
    },
    'mancala': (el) => {
      const pit = el.closest('#playerRow .pit');
      if (!pit) return null;
      const idx = Array.from(pit.parentElement.children).indexOf(pit);
      return { el: pit, codes: [`pit-${idx}`, 'any-pit'] };
    }
  };

  let activeFallacy = null;
  const solvedFallacies = new Set();

  function ensureFallacyBanner() {
    let banner = document.getElementById('fallacyHudBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'fallacyHudBanner';
      banner.className = 'fallacy-hud-banner';
      banner.setAttribute('aria-live', 'polite');
      document.body.appendChild(banner);
    }
    return banner;
  }

  window.openFallacyPicker = function () {
    if (window.pipaToolUnlocked && !window.pipaToolUnlocked('fallacy')) return;
    const list = FALLACIES_DB[CURRENT_SLUG];
    if (!list) return;
    window.playSfx('click');
    let m = document.getElementById('fallacyPickerModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'fallacyPickerModal';
      m.className = 'modal-backdrop';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      document.body.appendChild(m);
    }
    m.innerHTML = `
      <div class="modal-card">
        <div class="modal-head"><h2>🕵️ Detetive de falácias</h2></div>
        <p class="modal-sub">Escolha uma afirmação FALSA e depois toque no tabuleiro no lugar que prova que ela está errada (+2 🧠).</p>
        <div class="opt-list">
          ${list.map((f, i) => `
            <button type="button" class="btn btn-outline opt-btn" onclick="startFallacyDetective(${i})">
              ${solvedFallacies.has(f.id) ? '✅ ' : ''}${f.claim}
            </button>`).join('')}
        </div>
        <div class="modal-actions"><button type="button" class="btn btn-outline" onclick="document.getElementById('fallacyPickerModal').classList.remove('open')">Fechar</button></div>
      </div>`;
    m.classList.add('open');
  };

  window.startFallacyDetective = function (idx) {
    const list = FALLACIES_DB[CURRENT_SLUG];
    if (!list) return;
    activeFallacy = list[idx % list.length];
    document.getElementById('fallacyPickerModal')?.classList.remove('open');
    document.getElementById('redModal')?.classList.remove('open');
    document.body.classList.add('fallacy-inspect-active');
    const banner = ensureFallacyBanner();
    banner.innerHTML = `
      <div style="flex:1;min-width:220px;">
        <div class="fal-label">🕵️ Toque no tabuleiro no contraexemplo</div>
        <div class="fal-claim">${activeFallacy.claim}</div>
        <div class="fal-hint" id="fallacyHintLine">💡 ${activeFallacy.hint}</div>
      </div>
      <button type="button" class="btn btn-outline fal-cancel" onclick="cancelFallacyDetective()">✕ Sair</button>
    `;
    banner.classList.add('open');
    window.playSfx('click');
  };

  window.cancelFallacyDetective = function (silent) {
    activeFallacy = null;
    document.body.classList.remove('fallacy-inspect-active');
    const banner = document.getElementById('fallacyHudBanner');
    if (banner) banner.classList.remove('open');
    if (!silent) window.playSfx('click');
  };

  window.validateFallacyTarget = function (codes, el) {
    if (!activeFallacy) return false;
    const list = Array.isArray(codes) ? codes : [codes];
    let ok = list.some((c) => activeFallacy.validTargets.includes(c));
    if (ok && typeof activeFallacy.check === 'function' && el) ok = activeFallacy.check(el);
    const hintLine = document.getElementById('fallacyHintLine');
    window.logSkill('Contraexemplo', ok, ok ? null : `Falácia ${activeFallacy.id}: clique que não refuta`);
    if (ok) {
      window.playSfx('bonus');
      let pts = '';
      if (!solvedFallacies.has(activeFallacy.id)) {
        solvedFallacies.add(activeFallacy.id);
        window.addLogicPoints(2, `Falácia refutada (${activeFallacy.id})`);
        pts = ' (+2 🧠)';
      }
      if (el) {
        el.classList.add('fallacy-hit');
        setTimeout(() => el.classList.remove('fallacy-hit'), 1400);
      }
      const banner = ensureFallacyBanner();
      banner.innerHTML = `
        <div style="flex:1;min-width:220px;">
          <div class="fal-label">✅ Contraexemplo encontrado${pts}</div>
          <div class="fal-claim">${activeFallacy.explanation}</div>
        </div>
        <button type="button" class="btn btn-outline fal-cancel" onclick="cancelFallacyDetective()">Continuar jogando</button>`;
      activeFallacy = null;
      document.body.classList.remove('fallacy-inspect-active');
    } else {
      window.playSfx('error');
      if (hintLine) hintLine.innerHTML = `❌ Esse ponto não prova que a frase é falsa. 💡 ${activeFallacy.hint}`;
    }
    return true;
  };

  // Captura o toque ANTES do jogo: no modo detetive, o toque não vira jogada.
  document.addEventListener('click', (ev) => {
    if (!activeFallacy) return;
    const mapper = BOARD_TARGETS[CURRENT_SLUG];
    if (!mapper) return;
    const hit = mapper(ev.target);
    if (!hit) return;
    ev.stopPropagation();
    ev.preventDefault();
    window.validateFallacyTarget(hit.codes, hit.el);
  }, true);

  // ---------------------------------------------------------
  // 5. PUZZLES RELÂMPAGO (45 s) — 1 POR JOGO, ALTERNATIVAS EMBARALHADAS
  // ---------------------------------------------------------
  const FLASH_PUZZLES = {
    'mancala': {
      title: '⚡ Onde cai a última semente?',
      skill: 'Divisão',
      prompt: 'A Cova 2 tem 17 sementes. Seu armazém é a casa 6 e o da IA é pulado. Onde cai a última semente?',
      options: [
        { text: 'No seu armazém', correct: true },
        { text: 'Na Cova 5', why: 'Isso seria resto 3. Calcule 17 ÷ 13.' },
        { text: 'Na própria Cova 2', why: 'Só cairia ali com resto 0 (13 ou 26 sementes).' },
        { text: 'No armazém da IA', why: 'O armazém da IA é sempre pulado.' }
      ],
      explain: '17 = 13 × 1 + 4: uma volta completa e mais 4 casas. Cova 2 + 4 = casa 6, o seu armazém.'
    },
    'formas-e-cores': {
      title: '⚡ Fração de área',
      skill: 'Frações',
      prompt: 'Num quadrado 4 × 4 (16 casas) você encaixou um quadrado 2 × 2 e uma barra 1 × 4. Que fração do quadrado ficou coberta?',
      options: [
        { text: '1/2', correct: true },
        { text: '1/4', why: 'São duas peças de 4 casas: 8 casas cobertas.' },
        { text: '3/4', why: '3/4 de 16 seriam 12 casas.' },
        { text: '8/32', why: 'O quadrado tem 16 casas, não 32.' }
      ],
      explain: '4 + 4 = 8 casas de 16: 8/16 = 1/2.'
    },
    'gamao': {
      title: '⚡ Pular o muro',
      skill: 'Contagem',
      prompt: 'Sua peça está na casa 10. A IA fechou as casas 9, 8, 7, 6 e 5. Com qual dado você passa por cima do muro todo?',
      options: [
        { text: 'Dado 6', correct: true },
        { text: 'Dado 5', why: '10 − 5 = 5: a casa 5 está fechada.' },
        { text: 'Dado 4', why: '10 − 4 = 6: a casa 6 está fechada.' },
        { text: 'Nenhum dado', why: 'Confira o 6: 10 − 6 = 4, e a casa 4 está livre.' }
      ],
      explain: 'O muro vai da casa 9 até a 5. Só o 6 leva da casa 10 até a 4, depois do muro.'
    },
    'decifrando-codigos': {
      title: '⚡ Dedução por intervalo',
      skill: 'Dedução',
      prompt: 'Os números das peças #1, #2 e #3 da IA são crescentes e diferentes. #1 = 4, #3 = 7 e #2 é ímpar. Quanto vale #2?',
      options: [
        { text: '5', correct: true },
        { text: '6', why: '6 está entre 4 e 7, mas não é ímpar.' },
        { text: '7', why: 'O 7 já é a peça #3, e os números são diferentes.' },
        { text: '3', why: '3 é menor que 4: não pode vir depois da #1.' }
      ],
      explain: 'Entre 4 e 7 só cabem 5 e 6. O único ímpar é o 5.'
    },
    'lets-go': {
      title: '⚡ Agrupar 4 dados',
      skill: 'Composição',
      prompt: 'Você rolou [1, 2, 5, 6] e já sobe a coluna 7. Qual agrupamento faz você subir 2 degraus na coluna 7?',
      options: [
        { text: '(1 + 6) e (2 + 5)', correct: true },
        { text: '(1 + 2) e (5 + 6)', why: 'Isso dá 3 e 11, nenhuma é 7.' },
        { text: '(1 + 5) e (2 + 6)', why: 'Isso dá 6 e 8, nenhuma é 7.' },
        { text: 'Nenhum agrupamento', why: 'Confira: 1 + 6 = 7 e 2 + 5 = 7.' }
      ],
      explain: '1 + 6 = 7 e 2 + 5 = 7: duas somas 7, dois degraus de uma vez.'
    },
    'equilibrio': {
      title: '⚡ Reação dupla',
      skill: 'Multiplicação',
      prompt: 'Uma casa vazia fecha a diagonal ↗ de 5 casas (as outras 4 têm 7) e a diagonal ↖ de 3 casas (as outras 2 têm 4). Sua peça tem 7 na ↗ e 4 na ↖. Quantos pontos?',
      options: [
        { text: '94 pontos', correct: true },
        { text: '47 pontos', why: '47 é a soma das duas linhas; fechar 2 linhas juntas dobra (2×).' },
        { text: '11 pontos', why: 'Você somou 7 + 4. Cada linha vale casas × valor: 5 × 7 e 3 × 4.' },
        { text: '140 pontos', why: '5 × 7 × 4 mistura as duas linhas; calcule cada uma separada.' }
      ],
      explain: 'Diagonal ↗: 5 × 7 = 35. Diagonal ↖: 3 × 4 = 12. Duas linhas juntas: 2 × (35 + 12) = 94.'
    },
    'quatro-elementos': {
      title: '⚡ Fração do que falta',
      skill: 'Frações',
      prompt: '12 cartas já foram jogadas (faltam 40). Das 40, 10 são de Gelo. Que fração das cartas que faltam é de Gelo?',
      options: [
        { text: '1/4', correct: true },
        { text: '10/52', why: 'Só contam as cartas que FALTAM: 40, não 52.' },
        { text: '1/3', why: '1/3 de 40 não é 10.' },
        { text: '3/4', why: '3/4 é a parte que NÃO é Gelo.' }
      ],
      explain: '10/40 = 1/4 (25%). As outras 30 cartas, 3/4, são de outros elementos.'
    }
  };

  let flashTimerId = null;
  let flashSeconds = 45;
  const flashSolvedSet = new Set();

  window.openFlashPuzzle = function () {
    if (window.pipaToolUnlocked && !window.pipaToolUnlocked('flash')) return;
    window.playSfx('click');
    const puz = FLASH_PUZZLES[CURRENT_SLUG];
    if (!puz) return;
    let modal = document.getElementById('flashPuzzleModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'flashPuzzleModal';
      modal.className = 'modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    clearInterval(flashTimerId);
    flashSeconds = 45;
    const order = window.pipaShuffle(puz.options.map((_, i) => i));
    modal.innerHTML = `
      <div class="modal-card" style="max-width:560px;">
        <div class="modal-head">
          <h2 style="color:#92400e;">${puz.title}</h2>
          <span class="flash-timer-badge" id="flashTimerDisplay">⏱️ 00:45</span>
        </div>
        <p class="modal-prompt">${puz.prompt}</p>
        <div id="flashOptionsWrap" class="opt-list">
          ${order.map((oIdx, pos) => `<button type="button" class="btn btn-outline opt-btn" data-opt="${oIdx}" onclick="answerFlashPuzzle(${oIdx})">${String.fromCharCode(65 + pos)}) ${puz.options[oIdx].text}</button>`).join('')}
        </div>
        <div id="flashFeedbackBox" class="hint-box" style="display:none;" aria-live="polite"></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" onclick="closeFlashPuzzle()">Fechar</button>
        </div>
      </div>
    `;
    modal.classList.add('open');

    flashTimerId = setInterval(() => {
      flashSeconds--;
      const disp = document.getElementById('flashTimerDisplay');
      if (disp) disp.textContent = `⏱️ 00:${String(Math.max(0, flashSeconds)).padStart(2, '0')}`;
      if (flashSeconds <= 0) {
        clearInterval(flashTimerId);
        const fb = document.getElementById('flashFeedbackBox');
        if (fb && !fb.dataset.answered) {
          fb.dataset.answered = '1';
          document.querySelectorAll('#flashOptionsWrap .opt-btn').forEach((b) => { b.disabled = true; });
          window.playSfx('error');
          fb.style.display = 'block';
          fb.innerHTML = `<strong>⏰ Tempo esgotado.</strong> ${puz.explain}`;
        }
      }
    }, 1000);
  };

  window.answerFlashPuzzle = function (oIdx) {
    const puz = FLASH_PUZZLES[CURRENT_SLUG];
    const fb = document.getElementById('flashFeedbackBox');
    if (!fb || fb.dataset.answered) return;
    fb.dataset.answered = '1';
    clearInterval(flashTimerId);
    const chosen = puz.options[oIdx];
    document.querySelectorAll('#flashOptionsWrap .opt-btn').forEach((b) => {
      const i = Number(b.getAttribute('data-opt'));
      b.disabled = true;
      if (puz.options[i].correct) b.classList.add('opt-correct');
      else if (i === oIdx) b.classList.add('opt-wrong');
    });
    fb.style.display = 'block';
    window.logSkill(puz.skill, !!chosen.correct, chosen.correct ? null : `Puzzle: ${chosen.text}`);
    if (chosen.correct) {
      window.playSfx('bonus');
      let pts = '';
      if (!flashSolvedSet.has(CURRENT_SLUG)) {
        flashSolvedSet.add(CURRENT_SLUG);
        window.addLogicPoints(3, `Puzzle relâmpago (${CURRENT_SLUG})`);
        pts = ' (+3 🧠)';
      }
      fb.innerHTML = `<strong>🎉 Certo${pts}!</strong> ${puz.explain}`;
    } else {
      window.playSfx('error');
      fb.innerHTML = `<strong>❌ Não foi dessa vez.</strong> ${chosen.why || ''} ${puz.explain}`;
    }
  };

  window.closeFlashPuzzle = function () {
    clearInterval(flashTimerId);
    document.getElementById('flashPuzzleModal')?.classList.remove('open');
  };

  // ---------------------------------------------------------
  // 6. FICHA VERDE: ARGUMENTO EM BLOCOS (SE → ENTÃO → PORQUE)
  // ---------------------------------------------------------
  const LOGIC_PREMISES = {
    'lets-go': ['as minhas colunas eram do centro e saíam mais', 'as minhas colunas eram das pontas e saíam pouco'],
    'decifrando-codigos': ['a peça estava entre dois vizinhos próximos', 'o número candidato estava na minha mão'],
    'gamao': ['uma peça minha estava sozinha perto da IA', 'eu tinha duas peças para fechar uma casa'],
    'equilibrio': ['os números da peça combinavam com a linha', 'a linha já estava misturada (valia 0)'],
    'formas-e-cores': ['a peça encostava só pela quina', 'a peça grande ainda cabia no centro'],
    'quatro-elementos': ['as cartas altas do elemento já tinham saído', 'eu tinha o Mago e o altar valia muito'],
    'mancala': ['o número de sementes era igual à distância até o armazém', 'a última semente cairia numa cova minha vazia']
  };

  function enhanceGreenModal() {
    const greenCard = document.getElementById('greenModalCard');
    if (!greenCard || document.getElementById('logicBlocksBuilder')) return;
    const premises = LOGIC_PREMISES[CURRENT_SLUG] || [];
    const box = document.createElement('div');
    box.id = 'logicBlocksBuilder';
    box.className = 'logic-blocks-box';
    box.innerHTML = `
      <div style="font-weight:800;color:#14532d;margin-bottom:6px;font-size:0.95rem;">🧩 Monte seu argumento</div>
      <div class="logic-block-row">
        <label for="lbPremise">1. Eu percebi que...</label>
        <select id="lbPremise">
          ${premises.map(p => `<option value="${p}">${p}</option>`).join('')}
          <option value="">(escrevo com minhas palavras)</option>
        </select>
      </div>
      <div class="logic-block-row">
        <label for="lbNumber">2. O número que usei foi...</label>
        <input type="text" id="lbNumber" placeholder="ex.: 4 sementes, 16/36, 5 × 7 = 35">
      </div>
      <div class="logic-block-row">
        <label for="lbAction">3. Então eu decidi...</label>
        <input type="text" id="lbAction" placeholder="ex.: jogar a Cova 2, parar e salvar">
      </div>
      <button type="button" class="btn btn-secondary" style="padding:6px 12px;font-size:0.82rem;" onclick="applyLogicBlocksToSheet()">✨ Juntar na explicação</button>
    `;
    const ta = greenCard.querySelector('textarea');
    if (ta && ta.parentNode) ta.parentNode.insertBefore(box, ta);
    else greenCard.appendChild(box);
  }

  window.applyLogicBlocksToSheet = function () {
    const p = document.getElementById('lbPremise')?.value || '';
    const n = (document.getElementById('lbNumber')?.value || '').trim();
    const a = (document.getElementById('lbAction')?.value || '').trim();
    if (!n || !a) {
      window.playSfx('error');
      window.pipaToast('Preencha o número e a decisão.');
      return;
    }
    const sentence = p
      ? `Como ${p} (${n}), então decidi ${a}.`
      : `Usei ${n}, então decidi ${a}, porque `;
    const ta = document.getElementById('fichaReflection');
    if (ta) ta.value = ta.value ? `${sentence}\n${ta.value}` : sentence;
    window.playSfx('success');
  };

  function boot2() {
    enhanceGreenModal();
    if (TUTORIALS[CURRENT_SLUG]) setTimeout(() => window.startPipaTutorial(false), 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(boot2, 60));
  } else {
    setTimeout(boot2, 60);
  }
})();
