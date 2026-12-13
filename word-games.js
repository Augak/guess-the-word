/* Word Quest standalone puzzle games. Load with a plain script tag; no modules or dependencies. */
(function (root) {
  'use strict';

  var STYLE_ID = 'wqwg-styles';
  var PUZZLES = {
    wordsearch: [
      { title: 'Garden words', size: 8, words: ['PLANT', 'ROSE', 'LEAF', 'SEED'] },
      { title: 'Sky watch', size: 8, words: ['CLOUD', 'MOON', 'STAR', 'RAIN'] },
      { title: 'At the shore', size: 8, words: ['WAVE', 'SAND', 'SHELL', 'TIDE'] }
    ],
    anagrams: [
      { title: 'Everyday things', items: [{ scramble: 'ELBAT', answer: 'TABLE', clue: 'A piece of furniture for meals or work.' }, { scramble: 'RACIH', answer: 'CHAIR', clue: 'A seat for one person.' }, { scramble: 'RDOO', answer: 'DOOR', clue: 'You open it to enter a room.' }] },
      { title: 'Outdoors', items: [{ scramble: 'RETVI', answer: 'RIVER', clue: 'A flowing body of water.' }, { scramble: 'EERT', answer: 'TREE', clue: 'A tall plant with a trunk.' }, { scramble: 'DOLUC', answer: 'CLOUD', clue: 'A mass of water droplets in the sky.' }] },
      { title: 'On the move', items: [{ scramble: 'NIATR', answer: 'TRAIN', clue: 'A vehicle that runs on tracks.' }, { scramble: 'KBIE', answer: 'BIKE', clue: 'A two-wheeled ride you pedal.' }, { scramble: 'EATB', answer: 'BEAT', clue: 'A boat, or the rhythm in music.' }] }
    ],
    crossword: [
      { title: 'Three across, three down', rows: ['#CAT#', '#ARE#', '#RED#'], clues: { A: { 1: 'A small feline pet', 4: 'To be (plural)', 5: 'The color of a ripe tomato' }, D: { 1: 'A vehicle for hire', 2: 'To exist', 3: 'A familiar short form of Theodore' } } },
      { title: 'Sun and sea', rows: ['#SUN#', '#USE#', '#NET#'], clues: { A: { 1: 'The star at the center of our solar system', 4: 'To put something to work', 5: 'A mesh used for catching things' }, D: { 1: 'Our nearest star', 2: 'Employ or make use of', 3: 'A mesh for catching fish' } } },
      { title: 'A little music', rows: ['#TOP#', '#ONE#', '#TEN#'], clues: { A: { 1: 'The highest part', 4: 'The number after zero', 5: 'Five plus five' }, D: { 1: 'A small child', 2: 'The number after zero', 3: 'A tool for writing' } } }
    ]
  };
  var rotations = { wordsearch: 0, anagrams: 0, crossword: 0 };

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = '.wqwg{--wqwg-ink:#172033;--wqwg-muted:#586579;--wqwg-accent:#3659c9;--wqwg-good:#16724a;--wqwg-bad:#a63838;box-sizing:border-box;color:var(--wqwg-ink);font:16px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;max-width:760px;margin:0 auto;padding:16px;background:#fff;border:1px solid #dce2ed;border-radius:14px}.wqwg *{box-sizing:border-box}.wqwg h2{font-size:1.35rem;line-height:1.2;margin:0 0 6px}.wqwg p{margin:6px 0 14px}.wqwg .wqwg-muted{color:var(--wqwg-muted)}.wqwg .wqwg-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.wqwg .wqwg-score{font-weight:700;white-space:nowrap}.wqwg .wqwg-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.wqwg button,.wqwg input{font:inherit}.wqwg button{min-height:42px;padding:8px 13px;border:1px solid #aeb9cb;border-radius:9px;background:#f7f9fc;color:var(--wqwg-ink);cursor:pointer}.wqwg button:hover{background:#edf1fb}.wqwg button:focus-visible,.wqwg input:focus-visible{outline:3px solid #7d98f5;outline-offset:2px}.wqwg button.wqwg-primary{background:var(--wqwg-accent);border-color:var(--wqwg-accent);color:#fff}.wqwg button:disabled{opacity:.6;cursor:default}.wqwg .wqwg-feedback{min-height:1.5em;margin:10px 0 0;font-weight:600}.wqwg .wqwg-good{color:var(--wqwg-good)}.wqwg .wqwg-bad{color:var(--wqwg-bad)}.wqwg .wqwg-wordlist{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.wqwg .wqwg-word{padding:5px 9px;border-radius:999px;background:#eef1f6}.wqwg .wqwg-word.found{text-decoration:line-through;color:var(--wqwg-good);background:#e5f4eb}.wqwg .wqwg-grid{display:grid;gap:3px;width:min(100%,440px);touch-action:none;user-select:none}.wqwg .wqwg-cell{min-width:0;aspect-ratio:1;padding:0;border-radius:5px;border:1px solid #c7cfdb;background:#fff;font-weight:750;font-size:clamp(14px,4.5vw,22px);text-align:center;touch-action:none}.wqwg .wqwg-cell.selected{background:#dce6ff;border-color:#708be0}.wqwg .wqwg-cell.found{background:#dff3e6;color:#145e3c}.wqwg .wqwg-anagram-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(120px,190px) auto;align-items:center;gap:9px;padding:10px 0;border-top:1px solid #e5e9f0}.wqwg .wqwg-anagram-row label{font-weight:650}.wqwg input[type=text],.wqwg .wqwg-cross-cell{min-height:42px;border:1px solid #aeb9cb;border-radius:8px;padding:8px 10px;background:#fff;color:var(--wqwg-ink)}.wqwg .wqwg-cross-wrap{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}.wqwg .wqwg-cross{border-collapse:separate;border-spacing:3px}.wqwg .wqwg-cross td{position:relative;padding:0}.wqwg .wqwg-cross-cell{width:42px;height:42px;min-height:42px;padding:0;text-align:center;text-transform:uppercase;font-weight:750;font-size:20px;border-radius:4px}.wqwg .wqwg-block{width:42px;height:42px;background:#263247;border-radius:4px}.wqwg .wqwg-cellnum{position:absolute;top:1px;left:3px;font-size:9px;line-height:1;color:#586579;pointer-events:none}.wqwg .wqwg-clues{min-width:210px;flex:1}.wqwg .wqwg-clues h3{font-size:1rem;margin:2px 0 6px}.wqwg .wqwg-clue{display:block;width:100%;text-align:left;margin:4px 0;padding:7px 9px;min-height:38px}.wqwg .wqwg-clue.active{border-color:var(--wqwg-accent);background:#edf1ff}.wqwg .wqwg-clue.done{color:var(--wqwg-good)}@media(max-width:520px){.wqwg{padding:12px;border-radius:10px}.wqwg .wqwg-anagram-row{grid-template-columns:1fr auto}.wqwg .wqwg-anagram-row label{grid-column:1/-1}.wqwg .wqwg-cross-cell,.wqwg .wqwg-block{width:min(11vw,42px);height:min(11vw,42px);min-height:min(11vw,42px)}.wqwg .wqwg-cross-cell{font-size:18px}.wqwg .wqwg-cross-wrap{gap:14px}}';
    (document.head || document.documentElement).appendChild(style);
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function button(text, cls, action) { var b = el('button', cls || '', text); b.type = 'button'; if (action) b.addEventListener('click', action); return b; }
  function shell(container, title, instruction, scoreLabel, ctx) {
    addStyles();
    if (container._wqwgOwner) container._wqwgOwner.disposed = true;
    container._wqwgOwner = ctx;
    container.innerHTML = '';
    container.classList.add('wqwg');
    var top = el('div', 'wqwg-top');
    var heading = el('div'); heading.appendChild(el('h2', '', title)); heading.appendChild(el('p', 'wqwg-muted', instruction));
    var score = el('div', 'wqwg-score', scoreLabel || 'Score: 0'); score.setAttribute('aria-live', 'polite');
    top.appendChild(heading); top.appendChild(score); container.appendChild(top);
    var body = el('div'); container.appendChild(body);
    var feedback = el('p', 'wqwg-feedback'); feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite'); container.appendChild(feedback);
    var actions = el('div', 'wqwg-actions'); container.appendChild(actions);
    return { body: body, score: score, feedback: feedback, actions: actions };
  }
  function safeComplete(ctx, payload) {
    if (ctx.disposed || ctx.notified) return;
    ctx.notified = true;
    if (typeof ctx.options.onComplete === 'function') ctx.options.onComplete(payload);
  }
  function addBack(ctx) { if (typeof ctx.options.onBack === 'function') ctx.ui.actions.appendChild(button('Back', '', function () { if (!ctx.disposed) ctx.options.onBack(); })); }
  function normalized(s) { return String(s || '').toUpperCase().replace(/[^A-Z]/g, ''); }
  function makeGrid(puzzle) {
    var n = puzzle.size, grid = Array.from({ length: n }, function () { return Array(n).fill(''); });
    var dirs = [[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]];
    puzzle.words.forEach(function (word, wi) {
      var placed = false;
      for (var offset = 0; offset < dirs.length * n * n && !placed; offset++) {
        var d = dirs[(offset + wi * 3) % dirs.length], cell = Math.floor(offset / dirs.length);
        var r = (cell + wi * 2) % n, c = (Math.floor(cell / n) + wi * 3) % n;
        var er = r + d[0] * (word.length - 1), ec = c + d[1] * (word.length - 1);
        if (er < 0 || ec < 0 || er >= n || ec >= n) continue;
        var ok = true;
        for (var k = 0; k < word.length; k++) { var ch = grid[r+d[0]*k][c+d[1]*k]; if (ch && ch !== word[k]) { ok = false; break; } }
        if (ok) { for (var j = 0; j < word.length; j++) grid[r+d[0]*j][c+d[1]*j] = word[j]; placed = true; }
      }
      if (!placed) throw new Error('Unable to place built-in word: ' + word);
    });
    var seed = puzzle.words.join('').length + puzzle.words.reduce(function (a,w){return a + w.charCodeAt(0);},0);
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (!grid[y][x]) { seed = (seed * 9301 + 49297) % 233280; grid[y][x] = String.fromCharCode(65 + (seed % 26)); }
    return grid;
  }
  function wordsearch(container, options) {
    options = options || {}; var ctx = { options: options, notified: false, disposed: false }, idx = rotations.wordsearch++ % PUZZLES.wordsearch.length;
    var puzzle = PUZZLES.wordsearch[idx], ui = ctx.ui = shell(container, 'Word Search · ' + puzzle.title, 'Select a word by tapping its first and last letters, or drag across it. Words can run in any straight direction.', 'Score: 0', ctx);
    var grid = makeGrid(puzzle), found = new Set(), score = 0, start = null, dragging = false, mousePressed = false, mouseOrigin = null, skipClick = false, cells = [];
    var list = el('div', 'wqwg-wordlist'); var gridEl = el('div', 'wqwg-grid'); gridEl.style.gridTemplateColumns = 'repeat(' + puzzle.size + ', minmax(0, 1fr))'; gridEl.setAttribute('role','group'); gridEl.setAttribute('aria-label','Word search letter grid');
    puzzle.words.forEach(function(w){ var item=el('span','wqwg-word',w); item.dataset.word=w; list.appendChild(item); });
    for (var r=0;r<puzzle.size;r++) for (var c=0;c<puzzle.size;c++) {
      (function(row,col){ var b=button(grid[row][col],'wqwg-cell'); b.dataset.row=row; b.dataset.col=col; b.setAttribute('aria-label','Row '+(row+1)+', column '+(col+1)+', letter '+grid[row][col]);
        b.addEventListener('pointerdown',function(e){ if(e.pointerType!=='mouse' || e.button!==0)return; mousePressed=true; mouseOrigin={r:row,c:col}; dragging=false; });
        b.addEventListener('pointerenter',function(){ if(mousePressed && mouseOrigin && (mouseOrigin.r!==row || mouseOrigin.c!==col)){ start=mouseOrigin; dragging=true; paintPath(start,{r:row,c:col}); } });
        b.addEventListener('pointerup',function(){ if(!mousePressed)return; if(dragging && start){ finishPath({r:row,c:col});start=null;skipClick=true;setTimeout(function(){skipClick=false;},0); } mousePressed=false;mouseOrigin=null;dragging=false; });
        b.addEventListener('click',function(){if(skipClick)return; if(!start){start={r:row,c:col};clearSelection();b.classList.add('selected');}else if(start.r===row&&start.c===col){clearSelection();b.classList.add('selected');}else{finishPath({r:row,c:col});start=null;}});
        cells[row*puzzle.size+col]=b; gridEl.appendChild(b);
      })(r,c);
    }
    function clearSelection(){cells.forEach(function(cell){cell.classList.remove('selected');});}
    function path(a,b){var dr=b.r-a.r,dc=b.c-a.c;if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return null;var steps=Math.max(Math.abs(dr),Math.abs(dc));if(!steps)return [a];dr=dr/steps;dc=dc/steps;var out=[];for(var i=0;i<=steps;i++)out.push({r:a.r+dr*i,c:a.c+dc*i});return out;}
    function paintPath(a,b){clearSelection();var p=path(a,b);if(p)p.forEach(function(pt){cells[pt.r*puzzle.size+pt.c].classList.add('selected');});}
    function finishPath(end){if(!start)return;var p=path(start,end);if(!p){ui.feedback.textContent='Choose a straight line of letters.';ui.feedback.className='wqwg-feedback wqwg-bad';clearSelection();return;}var word=p.map(function(pt){return grid[pt.r][pt.c];}).join('');var reverse=word.split('').reverse().join('');var match=puzzle.words.find(function(w){return (w===word||w===reverse)&&!found.has(w);});if(match){found.add(match);score+=match.length*10;ui.score.textContent='Score: '+score;ui.feedback.textContent='Found '+match+'!';ui.feedback.className='wqwg-feedback wqwg-good';p.forEach(function(pt){cells[pt.r*puzzle.size+pt.c].classList.add('found');});Array.prototype.forEach.call(list.children,function(n){if(n.dataset.word===match)n.classList.add('found');});if(found.size===puzzle.words.length){ui.feedback.textContent='Puzzle complete! Great searching.';safeComplete(ctx,{game:'wordsearch',score:score,puzzle:puzzle.title,found:Array.from(found)});}}else{ui.feedback.textContent=found.has(word)?'That word is already found. Try another.':'No new word there. Keep looking.';ui.feedback.className='wqwg-feedback wqwg-bad';}clearSelection();}
    gridEl.addEventListener('pointercancel',function(){dragging=false;clearSelection();});
    ui.body.appendChild(list);ui.body.appendChild(gridEl);
    function reset(){ found.clear(); score=0;start=null;ctx.notified=false;ui.score.textContent='Score: 0';ui.feedback.textContent='';Array.prototype.forEach.call(list.children,function(n){n.classList.remove('found');});cells.forEach(function(c){c.classList.remove('found','selected');}); }
    ui.actions.appendChild(button('Restart','',reset));ui.actions.appendChild(button('Next puzzle','wqwg-primary',function(){mountNext(container,options,'wordsearch');}));addBack(ctx);
    return function(){ctx.disposed=true;if(container._wqwgOwner===ctx){container.innerHTML='';container.classList.remove('wqwg');delete container._wqwgOwner;}};
  }
  function anagrams(container, options) {
    options=options||{};var ctx={options:options,notified:false,disposed:false},idx=rotations.anagrams++%PUZZLES.anagrams.length,puzzle=PUZZLES.anagrams[idx];var ui=ctx.ui=shell(container,'Anagrams · '+puzzle.title,'Unscramble each set of letters. Use the clue, type an answer, and check it.','Score: 0', ctx);var rows=[],score=0;
    puzzle.items.forEach(function(item,i){var row=el('div','wqwg-anagram-row'),label=el('label','',''+(i+1)+'. '+item.scramble+' — '+item.clue),input=el('input');input.type='text';input.autocomplete='off';input.autocapitalize='characters';input.setAttribute('aria-label','Answer '+(i+1)+' for '+item.scramble);var status=el('span','wqwg-muted');var check=button('Check','',function(){if(rows[i].done){status.textContent='Solved';return;}if(normalized(input.value)===item.answer){rows[i].done=true;input.disabled=true;check.disabled=true;status.className='wqwg-good';status.textContent='Correct';score+=item.answer.length*10;ui.score.textContent='Score: '+score;ui.feedback.textContent='Correct: '+item.answer;ui.feedback.className='wqwg-feedback wqwg-good';if(rows.every(function(x){return x.done;})){ui.feedback.textContent='All anagrams solved!';safeComplete(ctx,{game:'anagrams',score:score,puzzle:puzzle.title,solved:rows.length});}}else{status.className='wqwg-bad';status.textContent='Not quite—try again';ui.feedback.textContent='That spelling does not match yet.';ui.feedback.className='wqwg-feedback wqwg-bad';}});label.htmlFor='';row.appendChild(label);row.appendChild(input);row.appendChild(check);row.appendChild(status);ui.body.appendChild(row);rows.push({input:input,check:check,status:status,done:false});input.addEventListener('keydown',function(e){if(e.key==='Enter')check.click();});});
    function reset(){score=0;ctx.notified=false;ui.score.textContent='Score: 0';ui.feedback.textContent='';rows.forEach(function(r){r.done=false;r.input.disabled=false;r.input.value='';r.check.disabled=false;r.status.textContent='';r.status.className='wqwg-muted';});}
    ui.actions.appendChild(button('Restart','',reset));ui.actions.appendChild(button('Next puzzle','wqwg-primary',function(){mountNext(container,options,'anagrams');}));addBack(ctx);
    return function(){ctx.disposed=true;if(container._wqwgOwner===ctx){container.innerHTML='';container.classList.remove('wqwg');delete container._wqwgOwner;}};
  }
  function crosswordModel(puzzle){var rows=puzzle.rows.map(function(r){return r.split('');}),nums={},entries={A:[],D:[]},num=0,h=rows.length,w=rows[0].length;for(var r=0;r<h;r++)for(var c=0;c<w;c++){if(rows[r][c]==='#')continue;var across=(c===0||rows[r][c-1]==='#')&&c+1<w&&rows[r][c+1]!=='#';var down=(r===0||rows[r-1][c]==='#')&&r+1<h&&rows[r+1][c]!=='#';if(across||down){num++;nums[r+','+c]=num;if(across){var ac=[];for(var x=c;x<w&&rows[r][x]!=='#';x++)ac.push([r,x]);entries.A.push({num:num,cells:ac,answer:ac.map(function(p){return rows[p[0]][p[1]];}).join('')});}if(down){var dn=[];for(var y=r;y<h&&rows[y][c]!=='#';y++)dn.push([y,c]);entries.D.push({num:num,cells:dn,answer:dn.map(function(p){return rows[p[0]][p[1]];}).join('')});}}}return{rows:rows,nums:nums,entries:entries};}
  function crossword(container,options){options=options||{};var ctx={options:options,notified:false,disposed:false},idx=rotations.crossword++%PUZZLES.crossword.length,puzzle=PUZZLES.crossword[idx],model=crosswordModel(puzzle),ui=ctx.ui=shell(container,'Mini Crossword · '+puzzle.title,'Choose a clue, fill the intersecting letters, then check your answers. Use Tab or the clue buttons to move around.','Score: 0', ctx);var inputs={},score=0;
    var wrap=el('div','wqwg-cross-wrap'),table=el('table','wqwg-cross'),tbody=el('tbody');table.appendChild(tbody);table.setAttribute('aria-label','Crossword letter grid');
    model.rows.forEach(function(row,r){var tr=el('tr');row.forEach(function(ch,c){var td=el('td');if(ch==='#'){td.appendChild(el('div','wqwg-block'));}else{var key=r+','+c,inp=el('input','wqwg-cross-cell');inp.type='text';inp.maxLength=1;inp.autocomplete='off';inp.autocapitalize='characters';inp.dataset.row=r;inp.dataset.col=c;inp.setAttribute('aria-label','Row '+(r+1)+', column '+(c+1));inputs[key]=inp;var num=model.nums[key];if(num)td.appendChild(el('span','wqwg-cellnum',''+num));td.appendChild(inp);inp.addEventListener('input',function(){inp.value=normalized(inp.value).slice(-1);if(inp.value){var next=nextCell(r,c);if(next)next.focus();}});inp.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!inp.value){var prev=previousCell(r,c);if(prev){prev.focus();prev.value='';e.preventDefault();}}});}tr.appendChild(td);});tbody.appendChild(tr);});wrap.appendChild(table);
    var clueBox=el('div','wqwg-clues');var selected='A',activeNum=null,clueButtons=[];
    ['A','D'].forEach(function(dir){var title=el('h3','',dir==='A'?'Across':'Down');clueBox.appendChild(title);model.entries[dir].forEach(function(entry){var text=(entry.num+'. '+puzzle.clues[dir][entry.num]),b=button(text,'wqwg-clue',function(){selected=dir;activeNum=entry.num;clueButtons.forEach(function(x){x.button.classList.remove('active');});b.classList.add('active');inputs[entry.cells[0].join(',')].focus();});clueBox.appendChild(b);clueButtons.push({dir:dir,num:entry.num,button:b,entry:entry});});});wrap.appendChild(clueBox);ui.body.appendChild(wrap);
    function nextCell(r,c){var e=model.entries[selected].find(function(x){return x.num===activeNum;});if(!e)return null;var k=e.cells.findIndex(function(p){return p[0]===r&&p[1]===c;});return k>=0&&k<e.cells.length-1?inputs[e.cells[k+1].join(',')]:null;}
    function previousCell(r,c){var e=model.entries[selected].find(function(x){return x.num===activeNum;});if(!e)return null;var k=e.cells.findIndex(function(p){return p[0]===r&&p[1]===c;});return k>0?inputs[e.cells[k-1].join(',')]:null;}
    function check(){var solved=0,total=0;model.entries.A.concat(model.entries.D).forEach(function(entry){total++;var value=entry.cells.map(function(p){return normalized(inputs[p.join(',')].value);}).join('');var ok=value===entry.answer;if(ok){solved++;var clue=clueButtons.find(function(x){return x.num===entry.num&&x.dir=== (model.entries.A.indexOf(entry)>=0?'A':'D');});if(clue)clue.button.classList.add('done');}});score=solved*20;ui.score.textContent='Score: '+score;ui.feedback.className='wqwg-feedback '+(solved===total?'wqwg-good':'wqwg-bad');ui.feedback.textContent=solved===total?'Crossword complete!':'Correct answers: '+solved+' of '+total+'. Check the crossings and try again.';if(solved===total)safeComplete(ctx,{game:'crossword',score:score,puzzle:puzzle.title,solved:solved});}
    ui.actions.appendChild(button('Check answers','wqwg-primary',check));ui.actions.appendChild(button('Clear grid','',function(){Object.keys(inputs).forEach(function(k){inputs[k].value='';});score=0;ctx.notified=false;ui.score.textContent='Score: 0';ui.feedback.textContent='';clueButtons.forEach(function(x){x.button.classList.remove('done');});}));ui.actions.appendChild(button('Next puzzle','',function(){mountNext(container,options,'crossword');}));addBack(ctx);
    // Start focused clue and keep answer entry usable with keyboard.
    if(clueButtons.length){clueButtons[0].button.click();}
    return function(){ctx.disposed=true;if(container._wqwgOwner===ctx){container.innerHTML='';container.classList.remove('wqwg');delete container._wqwgOwner;}};
  }
  function mountNext(container,options,game){var current=rotations[game];rotations[game]=current; if(game==='wordsearch')wordsearch(container,options);else if(game==='anagrams')anagrams(container,options);else crossword(container,options);}
  root.WordQuestWordGames={wordsearch:wordsearch,anagrams:anagrams,crossword:crossword};
})(typeof window !== 'undefined' ? window : this);
