/* Navegação pedagógica comum aos sete jogos PIPA. Não altera nem substitui as regras dos jogos. */
(function () {
  const CONTENT = window.PIPA_LEARNING_CONTENT || {};
  const slug = (location.pathname.split('/').pop() || '').replace('.html', '');
  let gameStart = null;
  let screen = 'home';
  let step = 0;
  let quizAnswers = [];
  let practiceAnswers = [];
  let speech = null;

  const getContent = () => CONTENT[slug] || null;
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fullName = (n) => n === 1 ? (window.PIPA_PLAYER_NAMES?.[0] || 'Jogador 1') : (window.PIPA_PLAYER_NAMES?.[1] || 'Jogador 2');

  function ensureShell() {
    let shell = document.getElementById('pipaLearningShell');
    if (shell) return shell;
    shell = document.createElement('div');
    shell.id = 'pipaLearningShell';
    shell.className = 'pipa-learning-shade';
    shell.setAttribute('role', 'dialog');
    shell.setAttribute('aria-modal', 'true');
    shell.setAttribute('aria-label', 'Área de aprendizagem do jogo');
    document.body.appendChild(shell);
    return shell;
  }

  function render(title, subtitle, body, actions = '') {
    const c = getContent();
    const shell = ensureShell();
    shell.innerHTML = `
      <section class="pipa-learning-card">
        <header class="pipa-learning-head">
          <div><h2>${c ? `${c.icon} ${esc(c.name)}` : 'Laboratório Digital PIPA'} — ${title}</h2><p>${subtitle || 'Aprender, praticar e jogar.'}</p></div>
          <button type="button" class="pipa-learning-close" onclick="window.pipaLearningHome()" aria-label="Voltar ao menu">✕</button>
        </header>
        <div class="pipa-learning-content">${body}</div>
        ${actions ? `<div class="pipa-learning-actions">${actions}</div>` : ''}
      </section>`;
    shell.style.display = 'flex';
    screen = title;
  }

  function home() {
    stopSpeech();
    const c = getContent();
    if (!c) return;
    render('Bem-vindo ao jogo', 'Escolha como quer aprender. Você pode começar a partida sem assistir ao vídeo.', `
      <div class="pipa-learning-grid">
        <button class="pipa-learning-option" onclick="window.pipaLearningTutorial()"><strong>📘 APRENDA A JOGAR</strong><span>Objetivo, tabuleiro, peças, regras, pontuação, exemplos e estratégias.</span></button>
        <button class="pipa-learning-option" onclick="window.pipaLearningVideo()"><strong>🎬 ASSISTA AO VÍDEO EXPLICATIVO</strong><span>Roteiro narrado por cenas, com legendas SRT. O vídeo final ainda não foi produzido.</span></button>
        <button class="pipa-learning-option" onclick="window.pipaLearningPractice()"><strong>🧩 APRENDER JOGANDO</strong><span>Treine situações práticas sem alterar a pontuação da partida oficial.</span></button>
        <button class="pipa-learning-option" onclick="window.pipaLearningQuiz()"><strong>✅ DESAFIO DE COMPREENSÃO</strong><span>Três perguntas sobre regras e duas situações práticas, com feedback imediato.</span></button>
      </div>
      <div style="margin-top:15px;padding:12px;border-radius:12px;background:#eff6ff;color:#1e3a8a"><strong>Importante:</strong> você pode pular as atividades e começar a jogar agora. Os tutoriais e treinos não mudam os resultados das partidas.</div>`,
      `<button class="pipa-learning-btn" onclick="window.pipaLearningChooseMode()">▶ COMEÇAR A JOGAR</button><button class="pipa-learning-btn secondary" onclick="location.href='../index.html'">← Voltar ao laboratório</button>`);
  }

  function tutorial() {
    const c = getContent();
    const sections = [
      ['Objetivo', c.objective], ['Como é o tabuleiro', c.board], ['Peças e elementos', c.pieces], ['Como iniciar', c.start], ['Como realizar as jogadas', c.moves],
      ['Regras principais', `<ul>${c.rules.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`], ['Pontuação', c.scoring], ['Como vencer', c.win],
      ['Exemplos práticos', `<ul>${c.examples.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`], ['Dicas de estratégia', `<ul>${c.strategies.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`]
    ];
    render('Aprenda a jogar', 'Guia baseado nas regras desta versão do jogo.', sections.map(([h,t])=>`<h3>${h}</h3><div>${t.startsWith('<ul>')?t:`<p>${esc(t)}</p>`}</div>`).join(''),
      `<button class="pipa-learning-btn" onclick="window.pipaLearningQuiz()">Fazer o desafio</button><button class="pipa-learning-btn secondary" onclick="window.pipaLearningHome()">Voltar</button><button class="pipa-learning-btn orange" onclick="window.pipaLearningChooseMode()">Começar a jogar</button>`);
  }

  function video() {
    const c = getContent();
    step = 0;
    renderVideoScene();
  }
  function renderVideoScene() {
    const c = getContent();
    const scene = c.scenes[step];
    const body = `<p style="margin-bottom:10px;color:#92400e"><strong>Transparência:</strong> o arquivo de vídeo renderizado não está incluído. Esta tela apresenta o roteiro completo em cenas e pode narrar o texto usando a voz disponível no navegador.</p>
      <div class="pipa-learning-progress"><span style="width:${((step+1)/c.scenes.length)*100}%"></span></div>
      <div class="pipa-learning-scene"><small>CENA ${step+1} DE ${c.scenes.length}</small><h3>${esc(scene[0])}</h3><p>${esc(scene[1])}</p></div>
      <div class="pipa-learning-visual"><strong>Orientação visual:</strong> ${esc(scene[2])}</div>`;
    const actions = `<button class="pipa-learning-btn secondary" ${step===0?'disabled':''} onclick="window.pipaLearningVideoStep(-1)">← Cena anterior</button>
      <button class="pipa-learning-btn" onclick="window.pipaLearningSpeakScene()">🔊 Ouvir narração desta cena</button>
      <button class="pipa-learning-btn secondary" onclick="window.pipaLearningPauseSpeech()">⏸ Pausar narração</button>
      <button class="pipa-learning-btn secondary" onclick="window.pipaLearningResumeSpeech()">▶ Continuar narração</button>
      <button class="pipa-learning-btn secondary" ${step===c.scenes.length-1?'disabled':''} onclick="window.pipaLearningVideoStep(1)">Próxima cena →</button>
      <button class="pipa-learning-btn orange" onclick="window.pipaLearningDownloadSrt()">Baixar legenda SRT</button>
      <button class="pipa-learning-btn secondary" onclick="window.pipaLearningHome()">Voltar</button>`;
    render('Roteiro narrado do vídeo', 'Sequência de cenas, narração em português brasileiro e indicação de imagens/ animações.', body, actions);
  }
  function stopSpeech() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speech = null;
  }
  function speakScene() {
    const c=getContent(); if (!('speechSynthesis' in window)) { alert('A narração automática não está disponível neste navegador. Leia o texto da cena e use o SRT.'); return; }
    stopSpeech(); speech = new SpeechSynthesisUtterance(c.scenes[step][1]); speech.lang='pt-BR'; speech.rate=.94; window.speechSynthesis.speak(speech);
  }
  function pauseSpeech() { if ('speechSynthesis' in window && window.speechSynthesis.speaking) window.speechSynthesis.pause(); }
  function resumeSpeech() { if ('speechSynthesis' in window && window.speechSynthesis.paused) window.speechSynthesis.resume(); }
  function practice() { stopSpeech(); step=0; practiceAnswers=[]; renderPractice(); }
  function renderPractice() {
    const c=getContent();
    const q=c.practice.slice(3,5)[step];
    const selected=practiceAnswers[step];
    const body=`<p>Este treino não vale pontos na partida oficial. Escolha uma resposta e leia a explicação.</p><div class="pipa-learning-progress"><span style="width:${((step+1)/2)*100}%"></span></div>
      <div class="pipa-learning-question"><small>SITUAÇÃO PRÁTICA ${step+1} DE 2</small><h3>${esc(q.q)}</h3>${q.options.map((v,i)=>`<button class="pipa-learning-answer" ${selected!==undefined?'disabled':''} onclick="window.pipaLearningPracticeAnswer(${i})">${String.fromCharCode(65+i)}. ${esc(v)}</button>`).join('')}
      ${selected!==undefined?`<div class="pipa-learning-feedback ${selected===q.a?'good':'bad'}">${selected===q.a?'✅ Muito bem!':'💡 Vamos aprender:'} ${esc(q.why)}</div>`:''}</div>`;
    const actions=`<button class="pipa-learning-btn secondary" onclick="window.pipaLearningHome()">Voltar</button>${selected!==undefined?`<button class="pipa-learning-btn" onclick="window.pipaLearningPracticeNext()">${step===1?'Concluir treino':'Próxima situação →'}</button>`:''}`;
    render('Aprender jogando', 'Resolva duas situações do próprio jogo, com orientação imediata.', body, actions);
  }
  function practiceAnswer(i) { const q=getContent().practice.slice(3,5)[step]; if(practiceAnswers[step]!==undefined)return; practiceAnswers[step]=i; renderPractice(); }
  function practiceNext() { if(step===0){step=1;renderPractice();} else {render('Treino concluído','Você praticou duas situações sem alterar o placar oficial.','<h3>🌟 Muito bem!</h3><p>Agora você pode responder ao desafio de compreensão ou iniciar a partida.</p>',`<button class="pipa-learning-btn" onclick="window.pipaLearningQuiz()">Desafio de compreensão</button><button class="pipa-learning-btn orange" onclick="window.pipaLearningChooseMode()">Começar a jogar</button>`); } }

  function quiz() { step=0; quizAnswers=[]; renderQuiz(); }
  function renderQuiz() {
    const c=getContent(); const q=c.practice[step]; const selected=quizAnswers[step];
    const body=`<p>São cinco questões: três sobre regras e duas situações práticas. Você recebe explicação assim que responde.</p><div class="pipa-learning-progress"><span style="width:${((step+1)/5)*100}%"></span></div>
      <div class="pipa-learning-question"><small>${step<3?'REGRAS':'SITUAÇÃO PRÁTICA'} • QUESTÃO ${step+1} DE 5</small><h3>${esc(q.q)}</h3>${q.options.map((v,i)=>`<button class="pipa-learning-answer" ${selected!==undefined?'disabled':''} onclick="window.pipaLearningQuizAnswer(${i})">${String.fromCharCode(65+i)}. ${esc(v)}</button>`).join('')}
      ${selected!==undefined?`<div class="pipa-learning-feedback ${selected===q.a?'good':'bad'}">${selected===q.a?'✅ Correto!':'💡 A resposta correta é: '+esc(q.options[q.a])+'.'} ${esc(q.why)}</div>`:''}</div>`;
    const actions=`<button class="pipa-learning-btn secondary" onclick="window.pipaLearningHome()">Voltar</button>${selected!==undefined?`<button class="pipa-learning-btn" onclick="window.pipaLearningQuizNext()">${step===4?'Finalizar desafio':'Próxima questão →'}</button>`:''}<button class="pipa-learning-btn orange" onclick="window.pipaLearningChooseMode()">Pular desafio e jogar</button>`;
    render('Desafio de compreensão', 'Cinco questões específicas das regras e situações deste jogo.', body, actions);
  }
  function quizAnswer(i) { if(quizAnswers[step]!==undefined)return; quizAnswers[step]=i; renderQuiz(); }
  function quizNext() {
    if(step<4){step++;renderQuiz();return;}
    const hits=quizAnswers.reduce((n,a,i)=>n+(a===getContent().practice[i].a?1:0),0);
    render('Desafio concluído', 'Confira seu resultado e siga para a partida quando estiver preparado.', `<h3>🌟 Você concluiu as cinco questões!</h3><p>Acertos: <strong>${hits}/5</strong>.</p><p>${hits===5?'Excelente! Você demonstrou que compreendeu as regras.':hits>=3?'Bom trabalho! Revise as explicações das questões e continue praticando.':'Cada tentativa ensina algo novo. Releia o tutorial e tente novamente.'}</p>`, `<button class="pipa-learning-btn" onclick="window.pipaLearningQuiz()">Refazer desafio</button><button class="pipa-learning-btn orange" onclick="window.pipaLearningChooseMode()">Começar a jogar</button>`);
  }

  function chooseMode() {
    const body=`<p>Escolha uma modalidade. No modo de dois alunos, os participantes usam o mesmo dispositivo e a IA não faz as jogadas por eles.</p>
      <div class="pipa-learning-grid"><button class="pipa-learning-option" onclick="window.pipaLearningSetMode('ai')"><strong>🤖 JOGAR CONTRA O COMPUTADOR</strong><span>Use a inteligência artificial e os recursos originais do jogo.</span></button><button class="pipa-learning-option" onclick="window.pipaLearningSetMode('local')"><strong>👥 JOGAR CONTRA OUTRO ALUNO</strong><span>Dois participantes no mesmo dispositivo, com alternância de turnos.</span></button></div>`;
    render('Escolha a modalidade', 'Você pode trocar de modalidade ao iniciar uma nova partida.', body, `<button class="pipa-learning-btn secondary" onclick="window.pipaLearningHome()">Voltar</button>`);
  }
  function setMode(mode) {
    if(mode==='ai') { startGame('ai'); return; }
    const body=`<p>Informe os nomes dos participantes. Os campos são opcionais; se ficarem vazios, serão usados Jogador 1 e Jogador 2.</p>
      <div class="pipa-mode-form"><label>🔵 Jogador 1<input id="pipaName1" maxlength="28" placeholder="Jogador 1"></label><label>🟠 Jogador 2<input id="pipaName2" maxlength="28" placeholder="Jogador 2"></label></div>`;
    render('Nomes dos participantes', 'O nome é usado somente nesta sessão no dispositivo.', body, `<button class="pipa-learning-btn secondary" onclick="window.pipaLearningChooseMode()">Voltar</button><button class="pipa-learning-btn" onclick="window.pipaLearningConfirmLocal()">INICIAR PARTIDA</button>`);
  }
  function startGame(mode, names) {
    window.PIPA_MODE = { type:mode, local:mode==='local', ai:mode==='ai' };
    window.PIPA_PLAYER_NAMES = names || ['Jogador 1','Jogador 2'];
    window.PIPA_CURRENT_PLAYER = 1;
    stopSpeech();
    const shell=document.getElementById('pipaLearningShell'); if(shell)shell.style.display='none';
    document.body.classList.add('pipa-game-started');
    updateTurn(1);
    if(typeof gameStart==='function') gameStart();
    // O modo será lembrado apenas para facilitar uma revanche neste mesmo separador.
  }
  function updateTurn(player) {
    window.PIPA_CURRENT_PLAYER=player;
    if(!window.PIPA_MODE?.local)return;
    let badge=document.getElementById('pipaTurnIndicator');
    if(!badge){badge=document.createElement('div');badge.id='pipaTurnIndicator';badge.className='pipa-turn-indicator';badge.setAttribute('aria-live','polite');document.body.appendChild(badge);}
    const name=fullName(player); badge.style.borderColor=player===1?'#2563eb':'#ea580c'; badge.style.background=player===1?'#dbeafe':'#ffedd5'; badge.style.color=player===1?'#1e40af':'#9a3412'; badge.textContent=`${player===1?'🔵':'🟠'} Vez de ${name}`;
  }
  function openGameMenu() { home(); }

  window.pipaLearningHome=home;
  window.pipaLearningTutorial=tutorial;
  window.pipaLearningVideo=video;
  window.pipaLearningVideoStep=(d)=>{step=Math.max(0,Math.min(getContent().scenes.length-1,step+d));stopSpeech();renderVideoScene();};
  window.pipaLearningSpeakScene=speakScene;
  window.pipaLearningPauseSpeech=pauseSpeech;
  window.pipaLearningResumeSpeech=resumeSpeech;
  window.pipaLearningPractice=practice;
  window.pipaLearningPracticeAnswer=practiceAnswer;
  window.pipaLearningPracticeNext=practiceNext;
  window.pipaLearningQuiz=quiz;
  window.pipaLearningQuizAnswer=quizAnswer;
  window.pipaLearningQuizNext=quizNext;
  window.pipaLearningChooseMode=chooseMode;
  window.pipaLearningSetMode=setMode;
  window.pipaLearningConfirmLocal=()=>startGame('local',[(document.getElementById('pipaName1')?.value||'').trim()||'Jogador 1',(document.getElementById('pipaName2')?.value||'').trim()||'Jogador 2']);
  window.pipaUpdateTurn=updateTurn;
  window.pipaOpenGameMenu=openGameMenu;
  window.pipaGetPlayerName=(player)=>fullName(player);
  window.pipaIsLocal=()=>!!window.PIPA_MODE?.local;
  window.pipaLearningDownloadSrt=()=>{
    const c=getContent(); const lines=[]; let t=0,idx=1;
    const stamp=(sec)=>{const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},000`;};
    c.scenes.forEach(scene=>{const sentences=scene[1].match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[scene[1]]; sentences.forEach(sentence=>{const clean=sentence.trim();const duration=Math.max(3,Math.min(14,Math.ceil(clean.split(/\s+/).length/2)+1));lines.push(`${idx++}\n${stamp(t)} --> ${stamp(t+duration)}\n${clean}\n`);t+=duration;});});
    const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${slug}.srt`;a.click();URL.revokeObjectURL(a.href);
  };

  // Acrescenta as ações finais de menu e troca de participantes ao modal já existente do projeto.
  const originalEnd=window.pipaEndMatch;
  if(typeof originalEnd==='function'){
    window.pipaEndMatch=function(opts){
      const value=originalEnd(opts);
      setTimeout(()=>{
        const actions=document.querySelector('#pipaEndCard .modal-actions');
        if(!actions||actions.querySelector('[data-pipa-menu]'))return;
        const menu=document.createElement('button');menu.type='button';menu.className='btn btn-outline';menu.dataset.pipaMenu='1';menu.textContent='🏠 Voltar ao menu';menu.onclick=()=>{document.getElementById('pipaEndModal')?.classList.remove('open');home();};
        const change=document.createElement('button');change.type='button';change.className='btn btn-secondary';change.textContent='👥 Trocar jogadores';change.onclick=()=>{document.getElementById('pipaEndModal')?.classList.remove('open');chooseMode();};
        actions.append(menu,change);
      },650);
      return value;
    };
  }

  window.pipaGameReady=function(startFn){
    gameStart=startFn;
    const c=getContent(); if(!c){startFn();return;}
    // Remove seletor legado: a modalidade passa a ser escolhida na tela inicial comum.
    const legacy=document.getElementById('modeSelect'); if(legacy){legacy.value='cpu';legacy.style.display='none';}
    home();
  };
})();
