(() => {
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
  const note = make('p', 'leaderboard-note', 'Each player keeps their highest submitted streak. Scores are public and self-reported, so they are not independently verified.');
  heading.append(title, refresh);
  board.append(heading, status, list, note);
  const home = document.getElementById('home-view');
  const highlights = home && home.querySelector('.home-highlights');
  if (home && highlights) home.insertBefore(board, highlights.nextSibling);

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

  // Static previews and downloaded copies do not have a serverless API.
  // Use the public service if their own origin returns a web page instead.
  const publicApi = 'https://kastine-word-quest.vercel.app/api/leaderboard';
  async function requestScores(options) {
    const localApi = '/api/leaderboard';
    const endpoints = location.protocol === 'file:' ? [publicApi] : [localApi, publicApi];
    for (let i = 0; i < endpoints.length; i++) {
      let response;
      try { response = await fetch(endpoints[i], options); }
      catch (_) {
        if (i + 1 < endpoints.length) continue;
        throw new Error('Cannot reach the leaderboard. Check your connection and try again.');
      }
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        if (i + 1 < endpoints.length && location.origin !== new URL(publicApi).origin) continue;
        throw new Error('The leaderboard service is unavailable. Please try again later.');
      }
      let data;
      try { data = await response.json(); }
      catch (_) { throw new Error('The leaderboard returned an invalid response. Please try again.'); }
      if (!response.ok) throw new Error(data.error || 'The leaderboard is temporarily unavailable.');
      if (!Array.isArray(data.scores)) throw new Error('The leaderboard returned an invalid response. Please try again.');
      return data;
    }
  }

  async function loadScores() {
    status.textContent = 'Loading scores…';
    try {
      const payload = await requestScores({ headers: { Accept: 'application/json' }, cache: 'no-store' });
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
      await requestScores({
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, score })
      });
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
