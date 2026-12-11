(() => {
  const byId = id => document.getElementById(id);
  const board = byId('zip-board'), status = byId('zip-status');
  const modeSelect = byId('zip-mode'), levelSelect = byId('zip-level');
  let mode = 'trail', levelIndex = 0, level, path = [], complete = false, dragPointer = null;
  const keyFor = (m, i) => `word-quest-zip-${m}-${i}`;
  let unlocked = { trail: 0, maze: 0 };
  try { unlocked = { ...unlocked, ...JSON.parse(localStorage.getItem('word-quest-zip-unlocked') || '{}') }; } catch (_) {}
  const cellXY = n => [Math.floor(n / level.size), n % level.size];
  const adjacent = (a,b) => { const [ar,ac]=cellXY(a),[br,bc]=cellXY(b); return Math.abs(ar-br)+Math.abs(ac-bc)===1; };
  function load(m=mode,i=levelIndex) {
    mode=m; levelIndex=i; level=ZIP_LEVELS[mode][levelIndex]; path=[]; complete=false;
    modeSelect.value=mode;
    levelSelect.replaceChildren(...ZIP_LEVELS[mode].map((item,n)=>{const o=document.createElement('option');o.value=n;o.textContent=`${n+1}. ${item.name}`;o.disabled=n>Number(unlocked[mode]||0);return o;}));
    levelSelect.value=String(levelIndex);
    byId('zip-level-title').textContent=`${level.name} · ${levelIndex+1}/${ZIP_LEVELS[mode].length}`;
    byId('zip-level-note').textContent=mode==='trail'?'Connect every open tile in one continuous trail.':'Thread the trail through the open tiles; walls cannot be crossed.';
    status.textContent='Start at the glowing tile. Visit checkpoints in number order.';
    byId('zip-next').disabled=true;
    render();
  }
  function render() {
    const restoreBoardFocus = board.contains(document.activeElement);
    board.style.setProperty('--grid-size',level.size);
    board.replaceChildren();
    const checkpoints=new Map(level.checkpoints.map((cell,i)=>[cell,i+1]));
    const nextCheckpoint=path.filter(n=>checkpoints.has(n)).length+1;
    for(let n=0;n<level.size*level.size;n++){
      const b=document.createElement('button'); b.type='button'; b.className='zip-cell'; b.dataset.cell=n;
      const cp=checkpoints.get(n), inPath=path.includes(n), pos=path.indexOf(n);
      if(level.walls.includes(n)){b.classList.add('wall');b.disabled=true;b.setAttribute('aria-label',`Wall, row ${Math.floor(n/level.size)+1}, column ${n%level.size+1}`);}
      else {
        if(inPath)b.classList.add('in-path');
        if(n===level.route[0])b.classList.add('start-cell');
        if(n===path.at(-1))b.classList.add('path-head');
        if(cp){b.classList.add('checkpoint');b.textContent=String(cp);if(cp===nextCheckpoint&&!complete)b.classList.add('next-checkpoint');}
        else if(pos>=0)b.textContent='·';
        b.setAttribute('aria-label',`${n===path[0]?'Start. ':''}${cp?`Checkpoint ${cp}. `:''}Row ${Math.floor(n/level.size)+1}, column ${n%level.size+1}${inPath?`, path step ${pos+1}`:''}`);
        b.setAttribute('aria-pressed',String(inPath));
        b.addEventListener('click',()=>append(n));
      }
      board.append(b);
    }
    byId('zip-undo').disabled=path.length<=1||complete;
    byId('zip-restart').disabled=path.length===0&&!complete;
    byId('zip-progress').textContent=`${path.length}/${level.size*level.size-level.walls.length} tiles`;
    if(restoreBoardFocus&&path.length){board.querySelector(`[data-cell="${path.at(-1)}"]`)?.focus({preventScroll:true});}
  }
  function append(n) {
    if(complete||level.walls.includes(n))return;
    if(!path.length){if(n!==level.route[0]){status.textContent='Begin at the glowing start tile.';return;}path=[n];status.textContent='Good start. Follow the trail.';render();return;}
    if(n===path.at(-1))return;
    if(path.length>1&&n===path.at(-2)){path.pop();status.textContent='Stepped back one tile.';render();return;}
    if(path.includes(n)||!adjacent(path.at(-1),n))return;
    const cp=level.checkpoints.indexOf(n), visited=path.filter(x=>level.checkpoints.includes(x)).length;
    if(cp>=0&&cp!==visited){status.textContent=`Checkpoint ${visited+1} comes next.`;return;}
    path.push(n);
    if(path.length===level.size*level.size-level.walls.length){
      if(level.checkpoints.every(c=>path.includes(c))){complete=true;status.textContent='Puzzle complete — beautifully connected!';unlocked[mode]=Math.max(Number(unlocked[mode]||0),Math.min(levelIndex+1,ZIP_LEVELS[mode].length));try{localStorage.setItem('word-quest-zip-unlocked',JSON.stringify(unlocked));}catch(_){}byId('zip-next').disabled=levelIndex>=ZIP_LEVELS[mode].length-1;}
      else status.textContent='All tiles covered, but a checkpoint was missed.';
    } else status.textContent='Nice path. Keep going.';
    render();
  }
  function startAt(n){if(level.walls.includes(n))return;if(path.length&&n===path.at(-1))return;if(!path.length){append(n);return;}if(path.length>1&&n===path.at(-2)){append(n);return;}if(!path.includes(n)&&adjacent(path.at(-1),n))append(n);}
  board.addEventListener('pointerdown',e=>{const cell=e.target.closest('.zip-cell:not(.wall)');if(!cell)return;dragPointer=e.pointerId;board.setPointerCapture(e.pointerId);startAt(Number(cell.dataset.cell));e.preventDefault();});
  board.addEventListener('pointermove',e=>{if(dragPointer!==e.pointerId)return;const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.zip-cell:not(.wall)');if(el)startAt(Number(el.dataset.cell));});
  board.addEventListener('pointerup',e=>{if(dragPointer===e.pointerId)dragPointer=null;});
  board.addEventListener('pointercancel',()=>{dragPointer=null;});
  byId('zip-undo').addEventListener('click',()=>{if(path.length>1&&!complete){path.pop();status.textContent='Last step undone.';render();}});
  byId('zip-restart').addEventListener('click',()=>load(mode,levelIndex));
  byId('zip-next').addEventListener('click',()=>{if(levelIndex<ZIP_LEVELS[mode].length-1)load(mode,levelIndex+1);});
  modeSelect.addEventListener('change',()=>load(modeSelect.value,0));
  levelSelect.addEventListener('change',()=>load(mode,Number(levelSelect.value)));
  document.addEventListener('keydown',e=>{
    if(byId('games-view')?.hidden||!byId('zip-panel').classList.contains('active')||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('select,input,textarea')||e.target.isContentEditable)return;
    if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();byId('zip-undo').click();return;}
    if(e.key.toLowerCase()==='r'){load(mode,levelIndex);return;}
    if(!path.length)return;
    const [r,c]=cellXY(path.at(-1));const delta={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
    if(delta){e.preventDefault();const rr=r+delta[0],cc=c+delta[1];if(rr>=0&&cc>=0&&rr<level.size&&cc<level.size)startAt(rr*level.size+cc);}
  });
  load();
})();
