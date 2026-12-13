/* Word Quest — self-contained vanilla logic games. No storage, network, or external dependencies. */
(function (root) {
  'use strict';

  const STYLE_ID = 'wqlg-styles';
  const BASE_PUZZLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
  const BASE_SOLUTION = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';
  const PUZZLE_TWO = '003020600900305001001806400008102900700000008006708200002609500800203009005010300';
  const SOLUTION_TWO = '483921657967345821251876493548132976729564138136798245372689514814253769695417382';
  const SVG_SHAPES = [
    ['circle', '<circle cx="24" cy="24" r="15"/>'],
    ['triangle', '<path d="M24 7 42 39H6z"/>'],
    ['square', '<rect x="9" y="9" width="30" height="30" rx="3"/>'],
    ['diamond', '<path d="M24 5 43 24 24 43 5 24z"/>'],
    ['star', '<path d="m24 4 5.8 12 13.2 1.9-9.5 9.3 2.2 13.2L24 34.2l-11.7 6.2 2.2-13.2L5 17.9 18.2 16z"/>'],
    ['hexagon', '<path d="m14 7h20l10 17-10 17H14L4 24z"/>'],
    ['cross', '<path d="M18 5h12v13h13v12H30v13H18V30H5V18h13z"/>'],
    ['oval', '<ellipse cx="24" cy="24" rx="18" ry="12"/>'],
    ['pentagon', '<path d="m24 5 19 14-7 22H12L5 19z"/>'],
    ['crescent', '<path d="M33 8a17 17 0 1 0 3 29A15 15 0 0 1 33 8z"/>'],
    ['parallelogram', '<path d="M14 8h29L34 40H5z"/>'],
    ['ring', '<path fill-rule="evenodd" d="M24 5a19 19 0 1 0 0 38 19 19 0 0 0 0-38zm0 9a10 10 0 1 1 0 20 10 10 0 0 1 0-20z"/>']
  ];

  const QUIZ_BANK = [
    { q: 'Which planet is known as the Red Planet?', a: ['Venus', 'Mars', 'Jupiter', 'Mercury'], correct: 1, why: 'Iron-rich dust gives Mars its reddish appearance.' },
    { q: 'What is the chemical symbol for water?', a: ['CO₂', 'O₂', 'H₂O', 'NaCl'], correct: 2, why: 'A water molecule has two hydrogen atoms and one oxygen atom.' },
    { q: 'Which ocean is the largest on Earth?', a: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], correct: 3, why: 'The Pacific Ocean is the largest and deepest ocean basin.' },
    { q: 'Who wrote the play “Romeo and Juliet”?', a: ['William Shakespeare', 'Jane Austen', 'Charles Dickens', 'George Orwell'], correct: 0, why: 'Shakespeare wrote the tragedy around the end of the 16th century.' },
    { q: 'What is the capital city of Japan?', a: ['Kyoto', 'Osaka', 'Tokyo', 'Sapporo'], correct: 2, why: 'Tokyo is Japan’s capital and its largest metropolitan area.' },
    { q: 'How many sides does a hexagon have?', a: ['Five', 'Six', 'Seven', 'Eight'], correct: 1, why: '“Hexa-” means six, so a hexagon has six sides.' },
    { q: 'Which gas do plants take in during photosynthesis?', a: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], correct: 2, why: 'Plants use carbon dioxide, water, and light to make sugars.' },
    { q: 'In computing, what does CPU stand for?', a: ['Central Processing Unit', 'Computer Power Utility', 'Core Program User', 'Central Print Unit'], correct: 0, why: 'The CPU executes instructions and coordinates many computer operations.' },
    { q: 'Which continent contains the Sahara Desert?', a: ['Asia', 'Africa', 'South America', 'Australia'], correct: 1, why: 'The Sahara stretches across much of northern Africa.' },
    { q: 'At sea level, at what temperature does pure water boil in Celsius?', a: ['0°C', '50°C', '100°C', '212°C'], correct: 2, why: 'At standard atmospheric pressure, water boils at 100°C.' },
    { q: 'What is the smallest prime number?', a: ['0', '1', '2', '3'], correct: 2, why: 'Two is the smallest prime and the only even prime.' },
    { q: 'Which instrument measures air temperature?', a: ['Barometer', 'Thermometer', 'Compass', 'Hygrometer'], correct: 1, why: 'A thermometer measures temperature; a barometer measures air pressure.' },
    { q: 'Which language is primarily used to style web pages?', a: ['HTML', 'CSS', 'SQL', 'Bash'], correct: 1, why: 'CSS controls the presentation and layout of web documents.' },
    { q: 'What is the process by which liquid water becomes water vapour?', a: ['Condensation', 'Freezing', 'Evaporation', 'Precipitation'], correct: 2, why: 'Evaporation changes liquid water into vapour.' },
    { q: 'Which country is home to the ancient city of Petra?', a: ['Jordan', 'Greece', 'Egypt', 'India'], correct: 0, why: 'Petra is an ancient Nabataean city in southern Jordan.' },
    { q: 'How many degrees are in a right angle?', a: ['45', '90', '180', '360'], correct: 1, why: 'A right angle measures exactly 90 degrees.' },
    { q: 'Which part of a plant usually absorbs water from soil?', a: ['Flower', 'Leaf', 'Root', 'Fruit'], correct: 2, why: 'Roots anchor plants and absorb water and minerals.' },
    { q: 'What does “www” stand for in a web address?', a: ['Web Wide Window', 'World Wide Web', 'World Web Wire', 'Wide World Website'], correct: 1, why: 'WWW is short for World Wide Web.' }
  ];

  function installStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .wqlg{--ink:#18212f;--muted:#536174;--line:#d7dfeb;--blue:#2563eb;--blue-dark:#1d4ed8;--pale:#eff6ff;--green:#137547;--red:#b42318;box-sizing:border-box;width:100%;max-width:760px;margin:0 auto;padding:clamp(14px,4vw,28px);color:var(--ink);background:#fff;border:1px solid #e3e9f2;border-radius:18px;font:16px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}
      .wqlg *{box-sizing:border-box}.wqlg h2{font-size:clamp(1.35rem,4vw,1.8rem);line-height:1.2;margin:0 0 6px}.wqlg p{margin:6px 0 14px}.wqlg .wqlg-muted{color:var(--muted);font-size:.94rem}.wqlg .wqlg-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}.wqlg .wqlg-stats{display:flex;flex-wrap:wrap;gap:8px 16px;padding:10px 12px;border-radius:10px;background:#f5f7fb;margin:12px 0;font-weight:650}.wqlg button,.wqlg input{font:inherit}.wqlg button{cursor:pointer}.wqlg button:focus-visible,.wqlg input:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}.wqlg .wqlg-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:14px}.wqlg .wqlg-btn{min-height:44px;padding:9px 15px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);font-weight:700}.wqlg .wqlg-btn:hover{background:#f2f6fc}.wqlg .wqlg-primary{background:var(--blue);border-color:var(--blue);color:#fff}.wqlg .wqlg-primary:hover{background:var(--blue-dark);color:#fff}.wqlg .wqlg-feedback{min-height:1.5em;margin:12px 0 0;font-weight:650}.wqlg .wqlg-good{color:var(--green)}.wqlg .wqlg-bad{color:var(--red)}.wqlg .wqlg-back{flex:none;min-height:40px;padding:7px 12px}.wqlg .wqlg-grid{display:grid;gap:9px}.wqlg .wqlg-memory-grid{grid-template-columns:repeat(4,minmax(0,1fr));max-width:510px;margin:16px auto}.wqlg .wqlg-card{aspect-ratio:1;border:2px solid #d7dfeb;border-radius:14px;background:#f3f6fb;color:var(--blue-dark);display:grid;place-items:center;transition:transform .15s,background .15s,border-color .15s;min-width:0}.wqlg .wqlg-card:hover:not(:disabled){transform:translateY(-2px);border-color:#7ea6f8}.wqlg .wqlg-card[aria-pressed="true"],.wqlg .wqlg-card.wqlg-matched{background:var(--pale);border-color:#7ea6f8}.wqlg .wqlg-card:disabled{cursor:default}.wqlg .wqlg-card svg{width:57%;height:57%;fill:currentColor}.wqlg .wqlg-card .wqlg-hidden-mark{font-size:clamp(1.3rem,8vw,2.2rem);font-weight:800;line-height:1}.wqlg .wqlg-options{display:grid;gap:9px;margin:16px 0}.wqlg .wqlg-option{width:100%;min-height:48px;text-align:left;padding:11px 14px;border:1px solid var(--line);border-radius:10px;background:white;color:var(--ink)}.wqlg .wqlg-option:hover:not(:disabled){border-color:var(--blue);background:var(--pale)}.wqlg .wqlg-option.wqlg-right{border-color:#54a77a;background:#eaf8f0}.wqlg .wqlg-option.wqlg-wrong{border-color:#d9847c;background:#fff1f0}.wqlg .wqlg-sudoku-wrap{overflow-x:auto;padding-bottom:3px}.wqlg .wqlg-sudoku{border-collapse:collapse;margin:12px auto;table-layout:fixed;width:min(100%,450px);min-width:290px;aspect-ratio:1}.wqlg .wqlg-sudoku td{padding:0;border:1px solid #cbd5e1;width:11.11%;height:11.11%}.wqlg .wqlg-sudoku tr:nth-child(3n) td{border-bottom:2px solid #334155}.wqlg .wqlg-sudoku td:nth-child(3n){border-right:2px solid #334155}.wqlg .wqlg-sudoku tr:first-child td{border-top:2px solid #334155}.wqlg .wqlg-sudoku td:first-child{border-left:2px solid #334155}.wqlg .wqlg-cell{display:block;width:100%;height:100%;min-height:31px;padding:0;border:0;border-radius:0;text-align:center;background:#fff;color:var(--blue-dark);font-size:clamp(.95rem,4.4vw,1.45rem);font-weight:650}.wqlg .wqlg-cell[readonly]{background:#f1f4f8;color:#26354a;font-weight:800}.wqlg .wqlg-cell.wqlg-error{background:#fff0ee;color:var(--red)}.wqlg .wqlg-cell.wqlg-correct{background:#eaf8f0}.wqlg .wqlg-cell:focus-visible{position:relative;z-index:1;outline:3px solid #f59e0b;outline-offset:-2px}.wqlg .wqlg-end{padding:12px;border-radius:12px;background:#f0fdf4;border:1px solid #bbebcd;margin:12px 0}.wqlg .wqlg-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
      @media(max-width:420px){.wqlg{border-radius:12px}.wqlg .wqlg-memory-grid{gap:6px}.wqlg .wqlg-stats{gap:6px 12px;font-size:.93rem}.wqlg .wqlg-cell{min-height:29px}}
    `;
    document.head.appendChild(style);
  }

  function setup(container, game, title, instructions, options) {
    if (!container || typeof container.replaceChildren !== 'function') throw new TypeError('A DOM container is required.');
    installStyles();
    const rootEl = document.createElement('section');
    rootEl.className = 'wqlg';
    rootEl.setAttribute('aria-label', title);
    container.replaceChildren(rootEl);
    let disposed = false;
    const timers = new Set();
    const later = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); if (!disposed) fn(); }, ms);
      timers.add(id);
      return id;
    };
    const cleanup = () => {
      disposed = true;
      timers.forEach(clearTimeout);
      timers.clear();
      if (container.contains(rootEl)) container.replaceChildren();
    };
    const complete = (score, extra) => {
      if (disposed) return;
      if (typeof options.onComplete === 'function') options.onComplete(Object.assign({ game, score }, extra || {}));
    };
    const header = (statsNode) => {
      const head = document.createElement('div'); head.className = 'wqlg-head';
      const text = document.createElement('div');
      const h = document.createElement('h2'); h.textContent = title;
      const p = document.createElement('p'); p.className = 'wqlg-muted'; p.textContent = instructions;
      text.append(h,p); head.append(text);
      if (typeof options.onBack === 'function') {
        const back = document.createElement('button'); back.type='button'; back.className='wqlg-btn wqlg-back'; back.textContent='Back'; back.setAttribute('aria-label','Back to games');
        back.addEventListener('click', () => { options.onBack(); }); head.append(back);
      }
      rootEl.append(head);
      if (statsNode) rootEl.append(statsNode);
    };
    const stats = () => { const el=document.createElement('div'); el.className='wqlg-stats'; el.setAttribute('aria-live','polite'); return el; };
    const setStats = (el, bits) => { el.replaceChildren(...bits.map(t => { const s=document.createElement('span'); s.textContent=t; return s; })); };
    const feedback = () => { const el=document.createElement('p'); el.className='wqlg-feedback'; el.setAttribute('aria-live','polite'); return el; };
    const button = (label, cls, fn) => { const b=document.createElement('button'); b.type='button'; b.className='wqlg-btn'+(cls?' '+cls:''); b.textContent=label; b.addEventListener('click',fn); return b; };
    return { rootEl, cleanup, later, complete, header, stats, setStats, feedback, button };
  }

  function memory(container, options) {
    options = options || {};
    const ui=setup(container,'memory','Memory Match','Find all matching pairs. Flip two cards per turn; fewer turns earn a higher score.',options);
    const {rootEl}=ui, stats=ui.stats(), msg=ui.feedback(), grid=document.createElement('div');
    grid.className='wqlg-grid wqlg-memory-grid'; grid.setAttribute('aria-label','Memory cards');
    const actions=document.createElement('div'); actions.className='wqlg-actions';
    let cards=[], open=[], matched=0, moves=0, locked=false, runDone=false, round=0;
    function renderStats(){ui.setStats(stats,[`Pairs: ${matched}/8`,`Turns: ${moves}`]);}
    function start(){
      round++; cards=[]; open=[]; matched=0; moves=0; locked=false; runDone=false; msg.textContent=''; msg.className='wqlg-feedback';
      const chosen=[];
      const shift=(round*3)%SVG_SHAPES.length;
      for(let i=0;i<8;i++) chosen.push(SVG_SHAPES[(i+shift)%SVG_SHAPES.length]);
      cards=chosen.flatMap((shape,index)=>[{id:`${round}-${index}-a`,pair:index,shape},{id:`${round}-${index}-b`,pair:index,shape}]);
      for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}
      grid.replaceChildren();
      cards.forEach((card,index)=>{
        const b=document.createElement('button'); b.type='button'; b.className='wqlg-card'; b.setAttribute('aria-label',`Card ${index+1}, face down`); b.setAttribute('aria-pressed','false');
        const hidden=document.createElement('span'); hidden.className='wqlg-hidden-mark'; hidden.textContent='?'; hidden.setAttribute('aria-hidden','true'); b.append(hidden);
        b.addEventListener('click',()=>flip(index)); card.el=b; grid.append(b);
      });
      renderStats();
    }
    function flip(index){
      if(locked||runDone) return;
      const card=cards[index]; if(card.up||card.matched) return;
      card.up=true; card.el.setAttribute('aria-pressed','true'); card.el.setAttribute('aria-label',`Card ${index+1}, ${card.shape[0]}`);
      card.el.replaceChildren(); const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('viewBox','0 0 48 48'); svg.setAttribute('aria-hidden','true'); svg.innerHTML=card.shape[1]; card.el.append(svg); open.push(card);
      if(open.length===2){moves++; renderStats(); locked=true;
        if(open[0].pair===open[1].pair){
          open.forEach(c=>{c.matched=true;c.el.classList.add('wqlg-matched');c.el.disabled=true;c.el.setAttribute('aria-label',`Matched ${c.shape[0]}`);});
          matched++; open=[]; locked=false; msg.textContent='Match found!'; msg.className='wqlg-feedback wqlg-good'; renderStats();
          if(matched===8&&!runDone){runDone=true;const score=Math.max(0,1000-moves*10); msg.textContent=`All pairs found in ${moves} turns. Score: ${score}.`; ui.complete(score,{moves,pairs:matched,round});}
        } else {
          msg.textContent='Not a match. Take another look.'; msg.className='wqlg-feedback';
          const pair=open.slice(),turnRound=round; ui.later(()=>{if(turnRound!==round)return;pair.forEach(c=>{c.up=false;c.el.setAttribute('aria-pressed','false');c.el.setAttribute('aria-label',`Card ${cards.indexOf(c)+1}, face down`);const span=document.createElement('span');span.className='wqlg-hidden-mark';span.textContent='?';span.setAttribute('aria-hidden','true');c.el.replaceChildren(span);});open=[];locked=false;},850);
        }
      }
    }
    ui.header(stats); rootEl.append(grid,msg,actions);
    actions.append(ui.button('Restart','wqlg-primary',start));
    start(); return ui.cleanup;
  }

  function makeTransformedPuzzle(){
    const map={'1':'7','2':'8','3':'9','4':'1','5':'2','6':'3','7':'4','8':'5','9':'6','0':'0'};
    return { puzzle:BASE_PUZZLE.replace(/[0-9]/g,c=>map[c]), solution:BASE_SOLUTION.replace(/[0-9]/g,c=>map[c]) };
  }
  const SUDOKU_SETS=[{puzzle:BASE_PUZZLE,solution:BASE_SOLUTION},{puzzle:PUZZLE_TWO,solution:SOLUTION_TWO},makeTransformedPuzzle()];
  let sudokuRound=0;
  function sudoku(container, options){
    options=options||{};
    const ui=setup(container,'sudoku','Sudoku','Fill every row, column, and 3×3 box with 1–9 once each. Fixed clues cannot be changed; use Check to validate entries.',options);
    const {rootEl}=ui,stats=ui.stats(),msg=ui.feedback(),table=document.createElement('table'); table.className='wqlg-sudoku';
    table.setAttribute('aria-label','Sudoku puzzle. Rows and columns contain digits one through nine, without repeats.');
    const tbody=document.createElement('tbody');table.append(tbody);
    const actions=document.createElement('div');actions.className='wqlg-actions';
    const data={};let setIndex=0, mistakes=0, checks=0, done=false, cells=[];
    function refreshStats(){ui.setStats(stats,[`Puzzle ${setIndex+1} of ${SUDOKU_SETS.length}`,`Checks: ${checks}`,`Mistakes: ${mistakes}`]);}
    function load(next){
      if(next) sudokuRound++;
      setIndex=sudokuRound%SUDOKU_SETS.length;
      const set=SUDOKU_SETS[setIndex]; data.puzzle=set.puzzle;data.solution=set.solution;mistakes=0;checks=0;done=false;
      msg.textContent='';msg.className='wqlg-feedback';tbody.replaceChildren();cells=[];
      for(let r=0;r<9;r++){
        const tr=document.createElement('tr');
        for(let c=0;c<9;c++){
          const td=document.createElement('td'),input=document.createElement('input');
          input.type='text';input.inputMode='numeric';input.autocomplete='off';input.maxLength=1;input.className='wqlg-cell';input.setAttribute('aria-label',`Row ${r+1}, column ${c+1}${set.puzzle[r*9+c]!=='0'?', fixed clue':''}`);input.dataset.row=String(r);input.dataset.col=String(c);
          const given=set.puzzle[r*9+c];
          if(given!=='0'){input.value=given;input.readOnly=true;input.setAttribute('aria-readonly','true');}
          else input.addEventListener('input',()=>{input.value=input.value.replace(/[^1-9]/g,'').slice(-1);input.classList.remove('wqlg-error','wqlg-correct');msg.textContent='';if(isSolved())win();});
          input.addEventListener('keydown',event=>{
            const delta={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[event.key];
            if(delta){event.preventDefault();const nr=r+delta[0],nc=c+delta[1];if(nr>=0&&nr<9&&nc>=0&&nc<9)cells[nr*9+nc].focus();}
          });
          td.append(input);tr.append(td);cells.push(input);
        }
        tbody.append(tr);
      }
      refreshStats();
    }
    function readBoard(){return cells.map(input=>input.value||'0').join('');}
    function isSolved(){const b=readBoard();return b===data.solution;}
    function win(){if(done)return;done=true;cells.forEach(i=>i.disabled=true);const score=Math.max(100,1000-mistakes*50-checks*10);msg.textContent=`Puzzle solved! Score: ${score}.`;msg.className='wqlg-feedback wqlg-good';ui.complete(score,{mistakes,checks,puzzle:setIndex+1});refreshStats();}
    function check(){if(done)return;checks++;const board=readBoard();let wrong=0;
      cells.forEach((input,i)=>{input.classList.remove('wqlg-error','wqlg-correct');if(data.puzzle[i]!=='0')return;if(board[i]==='0')return;if(board[i]!==data.solution[i]){wrong++;input.classList.add('wqlg-error');}else input.classList.add('wqlg-correct');});
      if(wrong){mistakes+=wrong;msg.textContent=`${wrong} filled ${wrong===1?'cell is':'cells are'} incorrect. Red cells need another try.`;msg.className='wqlg-feedback wqlg-bad';}
      else if(board.includes('0')){msg.textContent='Every filled cell is correct so far. Keep going.';msg.className='wqlg-feedback wqlg-good';}
      else win();
      refreshStats();
    }
    function clear(){if(done)return;cells.forEach((i,n)=>{if(data.puzzle[n]==='0'){i.value='';i.classList.remove('wqlg-error','wqlg-correct');}});msg.textContent='Your entries have been cleared.';msg.className='wqlg-feedback';}
    ui.header(stats);rootEl.append(table,msg,actions);
    actions.append(ui.button('Check','wqlg-primary',check),ui.button('Clear entries','',clear),ui.button('Restart puzzle','',()=>load(false)),ui.button('Next puzzle','',()=>load(true)));
    load(false);return ui.cleanup;
  }

  function quiz(container, options){
    options=options||{};
    const ui=setup(container,'quiz','Quick Quiz','Answer each question, read the explanation, then continue. Correct answers earn 100 points.',options);
    const {rootEl}=ui,stats=ui.stats(),questionEl=document.createElement('h3'),choices=document.createElement('div'),msg=ui.feedback(),actions=document.createElement('div');
    choices.className='wqlg-options';actions.className='wqlg-actions';questionEl.style.margin='16px 0 8px';questionEl.style.fontSize='1.15rem';
    let run=0,index=0,score=0,correct=0,finished=false,questions=[],answered=false;
    function statsUpdate(){ui.setStats(stats,[`Question: ${Math.min(index+1,questions.length)}/${questions.length}`,`Correct: ${correct}`,`Score: ${score}`]);}
    function newRun(){run++;index=0;score=0;correct=0;finished=false;answered=false;
      const pool=QUIZ_BANK.slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
      const wanted=Math.max(5,Math.min(12,Number(options.questionCount)||8));questions=pool.slice(0,wanted);render();}
    function render(){
      msg.textContent='';msg.className='wqlg-feedback';choices.replaceChildren();
      if(finished){questionEl.textContent='Quiz complete!';msg.textContent=`You answered ${correct} of ${questions.length} correctly. Final score: ${score}.`;msg.className='wqlg-feedback wqlg-good';statsUpdate();return;}
      answered=false;const item=questions[index];questionEl.textContent=`${index+1}. ${item.q}`;
      item.a.forEach((answer,n)=>{const b=document.createElement('button');b.type='button';b.className='wqlg-option';b.textContent=answer;b.addEventListener('click',()=>choose(n));choices.append(b);});
      statsUpdate();
    }
    function choose(n){if(answered||finished)return;answered=true;const item=questions[index],buttons=[...choices.querySelectorAll('button')];buttons.forEach((b,i)=>{b.disabled=true;if(i===item.correct)b.classList.add('wqlg-right');else if(i===n)b.classList.add('wqlg-wrong');});
      if(n===item.correct){correct++;score+=100;msg.textContent=`Correct. ${item.why}`;msg.className='wqlg-feedback wqlg-good';}
      else{msg.textContent=`Not quite. ${item.why}`;msg.className='wqlg-feedback wqlg-bad';}
      statsUpdate();actions.replaceChildren(ui.button(index===questions.length-1?'See results':'Next question','wqlg-primary',next));
    }
    function next(){if(!answered)return;index++;if(index>=questions.length){finished=true;actions.replaceChildren(ui.button('Play another set','wqlg-primary',newRun));render();ui.complete(score,{correct,total:questions.length,round:run});}else{actions.replaceChildren(ui.button('Restart quiz','',newRun));render();}}
    ui.header(stats);rootEl.append(questionEl,choices,msg,actions);
    actions.append(ui.button('Restart quiz','wqlg-primary',newRun));newRun();return ui.cleanup;
  }

  root.WordQuestLogicGames=Object.assign(root.WordQuestLogicGames||{},{memory,sudoku,quiz});
})(window);
