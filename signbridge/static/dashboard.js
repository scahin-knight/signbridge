function el(id) {
  return document.getElementById(id);
}

function progressPct(score) {
  const next = 200;
  return Math.max(0, Math.min(100, (score / next) * 100));
}

async function fetchJson(url) {
  const res = await fetch(url);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

function renderLeaderboard(container, leaders) {
  if (!container) return;
  const head = document.createElement("div");
  head.className = "table__row table__head";
  head.innerHTML = `<div class="table__cell">User</div><div class="table__cell">Score</div><div class="table__cell">Accuracy</div><div class="table__cell">Level</div>`;
  container.innerHTML = "";
  container.appendChild(head);

  if (!leaders || leaders.length === 0) {
    const row = document.createElement("div");
    row.className = "table__row";
    row.innerHTML = `<div class="table__cell muted">No data yet</div><div class="table__cell">—</div><div class="table__cell">—</div><div class="table__cell">—</div>`;
    container.appendChild(row);
    return;
  }

  leaders.forEach((l) => {
    const row = document.createElement("div");
    row.className = "table__row";
    row.innerHTML = `<div class="table__cell">${escapeHtml(l.username)}</div><div class="table__cell">${l.score}</div><div class="table__cell">${Number(l.accuracy).toFixed(1)}%</div><div class="table__cell">${escapeHtml(l.level)}</div>`;
    container.appendChild(row);
  });
}

function escapeHtml(s) {
  return String(s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function titleCaseCategory(id) {
  return String(id || "")
    .split("_")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

function renderPills(container, items, emptyText) {
  if (!container) return;
  if (!items || items.length === 0) {
    container.innerHTML = `<div class="muted small">${escapeHtml(emptyText || "—")}</div>`;
    return;
  }
  container.innerHTML = items.map((t) => `<div class="pill"><strong>${escapeHtml(t)}</strong></div>`).join("");
}

function renderCategoryTable(container, unlockOrder, perCat, unlocked) {
  if (!container) return;
  const head = document.createElement("div");
  head.className = "table__row table__head";
  head.innerHTML = `<div class="table__cell">Category</div><div class="table__cell">Unlocked</div><div class="table__cell">Lessons</div><div class="table__cell">Accuracy</div><div class="table__cell">Attempts</div><div class="table__cell">Score</div>`;

  container.innerHTML = "";
  container.appendChild(head);

  const cats = unlockOrder && unlockOrder.length ? unlockOrder : Object.keys(perCat || {});
  if (!cats || cats.length === 0) {
    const row = document.createElement("div");
    row.className = "table__row";
    row.innerHTML = `<div class="table__cell muted">No category data yet</div><div class="table__cell">—</div><div class="table__cell">—</div><div class="table__cell">—</div><div class="table__cell">—</div><div class="table__cell">—</div>`;
    container.appendChild(row);
    return;
  }

  cats.forEach((catId) => {
    const s = (perCat && perCat[catId]) || {};
    const isUnlocked = unlocked && unlocked.includes(catId);
    const lessons = Number(s.completed_lessons || 0);
    const acc = Number(s.accuracy || 0);
    const attempts = Number(s.total_attempts || 0);
    const score = Number(s.score || 0);

    const row = document.createElement("div");
    row.className = "table__row";
    row.innerHTML = `
      <div class="table__cell"><a class="link" href="/lesson?category=${encodeURIComponent(catId)}">${escapeHtml(titleCaseCategory(catId))}</a></div>
      <div class="table__cell">${isUnlocked ? "✅" : "🔒"}</div>
      <div class="table__cell">${lessons}</div>
      <div class="table__cell">${acc.toFixed(1)}%</div>
      <div class="table__cell">${attempts}</div>
      <div class="table__cell">${score}</div>
    `;
    container.appendChild(row);
  });
}

async function load() {
  const p = await fetchJson("/progress");
  if (!p.ok) return;

  el("dScore").textContent = String(p.score);
  el("dLevel").textContent = p.level;
  el("dAccuracy").textContent = `${Number(p.accuracy).toFixed(1)}%`;

  el("dLessons").textContent = String(p.completed_lessons);
  el("dAttempts").textContent = String(p.total_attempts);
  el("dCorrect").textContent = String(p.correct_attempts);

  const pct = progressPct(p.score);
  el("dProgress").textContent = `${pct.toFixed(0)}%`;
  el("dProgressBar").style.width = `${pct.toFixed(0)}%`;

  const unlocked = safeJsonParse(p.unlocked_categories, []);
  const badges = safeJsonParse(p.badges, []);
  const perCat = safeJsonParse(p.accuracy_per_category, {});

  const cats = await fetchJson("/learn?format=json");
  const unlockOrder = (cats && cats.unlock_order) || [];

  renderPills(el("dBadges"), badges.map((b) => `🏅 ${b}`), "No badges yet");
  renderPills(el("dUnlocked"), unlocked.map(titleCaseCategory), "No unlocked categories yet");
  renderCategoryTable(el("categoryTable"), unlockOrder, perCat, unlocked);

  const lb = await fetchJson("/leaderboard");
  renderLeaderboard(el("leaderboard"), lb.leaders || []);
}

load().catch(() => {
  // ignore
});

