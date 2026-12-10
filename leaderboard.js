(() => {
  const style = document.createElement('style');
  style.textContent = `
    .leaderboard{background:#fff;border:1px solid #eee8e3;border-radius:20px;padding:clamp(18px,5vw,30px);margin-top:16px;box-shadow:0 2px 12px #33231e0d}
    .leaderboard-head{display:flex;justify-content:space-between;align-items:center;gap:12px}
    .leaderboard h2{margin:0;font-size:20px}
    .leaderboard-status{color:#637078;min-height:24px;margin:12px 0 4px;font-size:14px}
    .leaderboard-refresh,.leaderboard-skip{border:1px solid #d9d4d1;border-radius:9px;background:#fff;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer}
    .leaderboard-list{list-style:none;padding:0;margin:0}
    .leaderboard-list li{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid #f0ece9}
    .leaderboard-rank{color:#637078;font-variant-numeric:tabular-nums}
    .leaderboard-name{overflow-wrap:anywhere;font-weight:650}
    .leaderboard-score{font-weight:750;font-variant-numeric:tabular-nums}
    .leaderboard-note{color:#637078;text-align:left;font-size:13px;margin:14px 0 0}
    .leaderboard-dialog{width:min(420px,calc(100% - 32px));border:1px solid #eee8e3;border-radius:18px;padding:24px;color:#0c1a22;box-shadow:0 18px 50px #0c1a2240}
    .leaderboard-dialog::backdrop{background:#0c1a2280}
    .leaderboard-dialog h2{margin:0 0 8px;font-size:20px}
    .leaderboard-dialog label{font-size:13px;font-weight:700}
    .leaderboard-dialog input{display:block;width:100%;margin-top:6px;border:1px solid #d9d4d1;border-radius:10px;background:#fff;padding:11px;font:inherit}
    .leaderboard-dialog input:focus-visible,.leaderboard button:focus-visible{outline:3px solid #8565ff;outline-offset:2px}
    .leaderboard-actions{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;margin-top:18px}
    .leaderboard-submit{border:0;border-radius:12px;background:#6a49d3;color:white;padding:12px;font:inherit;font-weight:700;cursor:pointer}
    .leaderboard-submit:disabled{opacity:.55;cursor:wait}
    .leaderboard-submit-status{min-height:24px;margin:10px 0 0;color:#637078}
    @media(max-width:400px){.leaderboard-head{align-items:flex-start}.leaderboard h2{font-size:18px}}
  `;
  document.head.append(style);

  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const board = make('section', 'leaderboard');
  board.setAttribute('aria-labelledby', 'leaderboard-title');
  const heading = make('div', 'leaderboard-head');
  const title = make('h2', '', 'Global leaderboard');
  title.id = 'leaderboard-title';
  const refresh = make('button', 'leaderboard-refresh', 'Refresh');
  refresh.type = 'button';
  const status = make('p', 'leaderboard-status', 'Loading scores…');
  status.id = 'leaderboard-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const list = make('ol', 'leaderboard-list');
  list.setAttribute('aria-label', 'Top player streaks');
  const note = make('p', 'leaderboard-note', 'Best submitted streak per player name. Scores are public and not cheat-proof.');
  heading.append(title, refresh);
  board.append(heading, status, list, note);
  const main = document.querySelector('main');
  const game = document.querySelector('.game');
  if (main && game) main.insertBefore(board, game.nextSibling);

  const dialog = make('dialog', 'leaderboard-dialog');
  dialog.setAttribute('aria-labelledby', 'leaderboard-dialog-title');
  const form = document.createElement('form');
  const dialogTitle = make('h2', '', 'Add your streak');
  dialogTitle.id = 'leaderboard-dialog-title';
  const prompt = make('p', '', 'Add your name to the shared leaderboard?');
  const label = make('label', '', 'Player name');
  label.htmlFor = 'leaderboard-player-name';
  const input = document.createElement('input');
  input.id = 'leaderboard-player-name';
  input.name = 'name';
  input.type = 'text';
  input.maxLength = 24;
  input.autocomplete = 'nickname';
  input.required = true;
  input.setAttribute('aria-describedby', 'leaderboard-submit-status');
  const submitStatus = make('p', 'leaderboard-submit-status', '');
  submitStatus.id = 'leaderboard-submit-status';
  submitStatus.setAttribute('role', 'status');
  submitStatus.setAttribute('aria-live', 'polite');
  const actions = make('div', 'leaderboard-actions');
  const skip = make('button', 'leaderboard-skip', 'Not now');
  skip.type = 'button';
  const submit = make('button', 'leaderboard-submit', 'Submit score');
  submit.type = 'submit';
  actions.append(skip, submit);
  form.append(dialogTitle, prompt, label, input, submitStatus, actions);
  dialog.append(form);
  document.body.append(dialog);

  function renderScores(scores) {
    list.replaceChildren();
    scores.forEach((entry, index) => {
      const row = make('li');
      row.append(
        make('span', 'leaderboard-rank', `${index + 1}.`),
        make('span', 'leaderboard-name', entry.name),
        make('span', 'leaderboard-score', `${entry.score} ${entry.score === 1 ? 'win' : 'wins'}`)
      );
      list.append(row);
    });
  }

  async function loadScores() {
    status.textContent = 'Loading scores…';
    try {
      const response = await fetch('/api/leaderboard', { headers: { Accept: 'application/json' } });
      const payload = await response.json();
      if (!response.ok || !payload || !Array.isArray(payload.scores)) {
        throw new Error(payload && typeof payload.error === 'string' ? payload.error : 'Could not load scores.');
      }
      const scores = payload.scores.filter((entry) => entry && typeof entry.name === 'string' && Number.isSafeInteger(entry.score) && entry.score > 0).slice(0, 10);
      renderScores(scores);
      status.textContent = scores.length ? 'Top scores · updated just now.' : 'No scores yet. Be the first to make the board.';
    } catch (error) {
      status.textContent = error && error.message === 'Failed to fetch'
        ? 'Couldn’t load leaderboard. Check your connection and try again.'
        : (error && error.message) || 'Couldn’t load leaderboard. Please try again.';
    }
  }

  refresh.addEventListener('click', loadScores);
  skip.addEventListener('click', () => dialog.close());
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = input.value.trim().replace(/\s+/gu, ' ');
    const score = Number(document.getElementById('streak').textContent);
    if (!name || !Number.isSafeInteger(score) || score < 1) {
      submitStatus.textContent = 'Enter a valid name and finish a winning round first.';
      return;
    }
    submit.disabled = true;
    submitStatus.textContent = 'Submitting score…';
    try {
      const response = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, score })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload && payload.error ? payload.error : 'Could not submit your score.');
      try { localStorage.setItem('guess-word-player-name', name); } catch (_) { /* name is optional to remember */ }
      dialog.close();
      await loadScores();
    } catch (error) {
      submitStatus.textContent = (error && error.message) || 'Couldn’t submit score. Please try again.';
    } finally {
      submit.disabled = false;
    }
  });

  const message = document.getElementById('message');
  let prompted = false;
  const observer = new MutationObserver(() => {
    const text = message.textContent.trim();
    if (!text) { prompted = false; return; }
    if (text !== 'You got it! Great guessing.' || prompted) return;
    prompted = true;
    const score = document.getElementById('streak').textContent;
    prompt.textContent = `You reached a streak of ${score}. Add your name to the shared leaderboard?`;
    submitStatus.textContent = '';
    try { input.value = localStorage.getItem('guess-word-player-name') || ''; } catch (_) { input.value = ''; }
    if (!dialog.open) dialog.showModal();
    input.focus();
  });
  observer.observe(message, { childList: true, characterData: true, subtree: true });
  loadScores();
})();
