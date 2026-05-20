const API_BASE = 'http://localhost:8000';
let accuracyChart = null;
let scoreChart = null;

async function fetchJSON(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

function medal(rank) {
  return rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank;
}

function fmtTime(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' });
}

function renderLeaderboard(items) {
  const el = document.getElementById('leaderboard');
  if (!items.length) { el.innerHTML = '<p class="loading">ยังไม่มีคะแนน</p>'; return; }
  el.innerHTML = items.map(p => `
    <div class="rank-row">
      <div class="rank-left"><div class="medal">${medal(p.rank)}</div><div class="player">${p.player}</div></div>
      <div class="score">${p.score} pts</div>
    </div>
  `).join('');
}

function renderRecent(items) {
  const el = document.getElementById('recent-games');
  if (!items.length) { el.innerHTML = '<tr><td colspan="6">ยังไม่มีข้อมูลการเล่น</td></tr>'; return; }
  el.innerHTML = items.map((g, i) => `
    <tr>
      <td>${i + 1}</td><td>${g.player_name}</td><td>${g.score}</td>
      <td>${g.correct_answers ?? 0}</td><td>${g.wrong_answers ?? 0}</td><td>${fmtTime(g.finished_at)}</td>
    </tr>
  `).join('');
}

function renderAccuracyChart(correct, wrong) {
  const ctx = document.getElementById('accuracyChart');
  if (accuracyChart) accuracyChart.destroy();
  accuracyChart = new Chart(ctx, {
    type: 'doughnut',
    data: { labels: ['Correct', 'Wrong'], datasets: [{ data: [correct, wrong] }] },
    options: { plugins: { legend: { labels: { color: '#e8f5e9', font: { family: 'Sarabun' } } } } }
  });
}

function renderScoreChart(recent) {
  const buckets = { '0-20':0, '21-40':0, '41-60':0, '61-80':0, '81+':0 };
  recent.forEach(g => {
    const s = Number(g.score || 0);
    if (s <= 20) buckets['0-20']++; else if (s <= 40) buckets['21-40']++; else if (s <= 60) buckets['41-60']++; else if (s <= 80) buckets['61-80']++; else buckets['81+']++;
  });
  const ctx = document.getElementById('scoreChart');
  if (scoreChart) scoreChart.destroy();
  scoreChart = new Chart(ctx, {
    type: 'bar',
    data: { labels: Object.keys(buckets), datasets: [{ label: 'Games', data: Object.values(buckets) }] },
    options: {
      scales: { x: { ticks: { color: '#e8f5e9' } }, y: { ticks: { color: '#e8f5e9' }, beginAtZero: true } },
      plugins: { legend: { labels: { color: '#e8f5e9', font: { family: 'Sarabun' } } } }
    }
  });
}

async function loadDashboard() {
  try {
    const [dash, lb] = await Promise.all([fetchJSON('/dashboard'), fetchJSON('/leaderboard?top=10')]);
    document.getElementById('total-games').textContent = dash.summary.total_games;
    document.getElementById('total-players').textContent = dash.summary.total_players;
    document.getElementById('best-score').textContent = dash.summary.best_score;
    document.getElementById('avg-score').textContent = dash.summary.average_score;
    renderLeaderboard(lb.leaderboard);
    renderRecent(dash.recent_games);
    renderAccuracyChart(dash.summary.correct_answers, dash.summary.wrong_answers);
    renderScoreChart(dash.recent_games);
  } catch (err) {
    document.getElementById('leaderboard').innerHTML = `<p class="loading">เชื่อมต่อ Backend ไม่ได้: ${err.message}</p>`;
  }
}

document.getElementById('refresh-btn').addEventListener('click', loadDashboard);
loadDashboard();
setInterval(loadDashboard, 10000);
