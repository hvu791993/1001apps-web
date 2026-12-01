const GOAL = 1001;

const state = { apps: [], query: "", tag: null, sort: "newest" };

const $ = (id) => document.getElementById(id);
const pad = (n) => "#" + String(n).padStart(4, "0");
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function thumb(app) {
  return app.image
    ? `<div class="thumb"><img src="${esc(app.image)}" alt="" loading="lazy"></div>`
    : `<div class="thumb" aria-hidden="true">${esc(app.icon || "✨")}</div>`;
}

function filtered() {
  const q = state.query.trim().toLowerCase();
  const list = state.apps.filter((a) => {
    if (state.tag && !(a.tags || []).includes(state.tag)) return false;
    if (!q) return true;
    return [a.name, a.tagline, a.description, ...(a.tags || [])].join(" ").toLowerCase().includes(q);
  });
  const sorters = {
    newest: (a, b) => b.id - a.id,
    oldest: (a, b) => a.id - b.id,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(sorters[state.sort]);
}

function renderGrid() {
  const list = filtered();
  $("grid").innerHTML = list
    .map(
      (a) => `
      <button class="card" data-slug="${esc(a.slug)}">
        ${thumb(a)}
        <div class="card-body">
          <span class="num">${pad(a.id)}</span>
          <h2>${esc(a.name)}</h2>
          <p>${esc(a.tagline)}</p>
        </div>
      </button>`
    )
    .join("");
  $("empty").hidden = list.length > 0;
}

function renderTags() {
  const tags = [...new Set(state.apps.flatMap((a) => a.tags || []))].sort();
  $("tags").innerHTML = ["All", ...tags]
    .map((t) => {
      const active = (t === "All" && !state.tag) || t === state.tag;
      return `<button class="tag${active ? " active" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`;
    })
    .join("");
}

function renderProgress() {
  const n = state.apps.length;
  $("count").textContent = n;
  requestAnimationFrame(() => ($("progress-fill").style.width = Math.min(100, (n / GOAL) * 100) + "%"));
}

function appLink(app) {
  return `${location.origin}${location.pathname}#${app.slug}`;
}

function openDetail(slug) {
  const app = state.apps.find((a) => a.slug === slug);
  if (!app) return;
  const date = app.date ? new Date(app.date).toLocaleDateString(undefined, { dateStyle: "medium" }) : "";
  $("detail-body").innerHTML = `
    ${thumb(app)}
    <div class="detail-content">
      <span class="num">${pad(app.id)}</span>
      <h2>${esc(app.name)}</h2>
      <p class="tagline">${esc(app.tagline)}</p>
      ${app.description ? `<p>${esc(app.description)}</p>` : ""}
      <div class="meta">
        ${date ? `<span>📅 ${esc(date)}</span>` : ""}
        ${(app.tags || []).map((t) => `<span>#${esc(t)}</span>`).join("")}
      </div>
      <div class="actions">
        ${app.url ? `<a class="btn primary" href="${esc(app.url)}" target="_blank" rel="noopener">▶ Open app</a>` : ""}
        ${app.source ? `<a class="btn" href="${esc(app.source)}" target="_blank" rel="noopener">⌥ Source</a>` : ""}
        <button class="btn" id="share">🔗 Share</button>
      </div>
    </div>`;
  $("share").onclick = () => share(app);
  document.title = `${app.name} · 1001 Apps`;
  if (location.hash !== "#" + app.slug) history.replaceState(null, "", "#" + app.slug);
  if (!$("detail").open) $("detail").showModal();
}

function closeDetail() {
  if ($("detail").open) $("detail").close();
}

async function share(app) {
  const data = { title: `${app.name} · 1001 Apps`, text: app.tagline, url: appLink(app) };
  if (navigator.share) {
    try { await navigator.share(data); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  try {
    await navigator.clipboard.writeText(data.url);
    toast("Link copied!");
  } catch {
    prompt("Copy this link:", data.url);
  }
}

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

function syncHash() {
  const slug = decodeURIComponent(location.hash.slice(1));
  slug ? openDetail(slug) : closeDetail();
}

// Events
$("search").addEventListener("input", (e) => { state.query = e.target.value; renderGrid(); });
$("sort").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });
$("tags").addEventListener("click", (e) => {
  const btn = e.target.closest(".tag");
  if (!btn) return;
  state.tag = btn.dataset.tag === "All" ? null : btn.dataset.tag;
  renderTags();
  renderGrid();
});
$("grid").addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (card) openDetail(card.dataset.slug);
});
$("close").addEventListener("click", closeDetail);
$("detail").addEventListener("click", (e) => { if (e.target === $("detail")) closeDetail(); });
$("detail").addEventListener("close", () => {
  document.title = "1001 Apps";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
});
window.addEventListener("hashchange", syncHash);

// Boot
fetch("apps.json", { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((apps) => {
    state.apps = apps;
    renderProgress();
    renderTags();
    renderGrid();
    syncHash();
  })
  .catch((err) => {
    $("grid").innerHTML = `<p class="empty">Could not load apps.json (${esc(err.message)}).</p>`;
  });
