// FridayFinds: a deal finder that runs from its own files. Routes:
//   #/            all deals, with search + category/store/discount filters + sort
//   #/best        the best of the board, ranked by discount
//   #/how         how every price was checked
//   #/deal/<id>   one deal, with its verdict and evidence
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, STORES, CATEGORIES, CHECKED } from "./deals.js";
import { percentOff, saved, verdict, usd, checkedLabel } from "./verdict.js";

const app = document.getElementById("app");

const state = {
  q: "",
  category: "All",
  store: "All",
  minOff: 0,
  realOnly: false,
  sort: "biggest",
};

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function option(value, label, current) {
  return `<option value="${escape(value)}"${value === current ? " selected" : ""}>${escape(label)}</option>`;
}

function statsBar(list) {
  const total = list.length;
  const avg = total ? Math.round(list.reduce((a, d) => a + percentOff(d), 0) / total) : 0;
  const biggest = list.reduce((a, d) => (saved(d) > saved(a) ? d : a), list[0] || null);
  const real = list.filter((d) => percentOff(d) >= 40).length;
  return `<section class="stats" aria-label="Board summary">
    <div><strong>${deals.length}</strong><span>verified deals</span></div>
    <div><strong>${real}</strong><span>real deals (40%+ off)</span></div>
    <div><strong>${avg}%</strong><span>average discount</span></div>
    <div><strong>${biggest ? usd(saved(biggest)) : "—"}</strong><span>biggest saving${biggest ? " · " + escape(biggest.title) : ""}</span></div>
    <div><strong>${STORES.length} stores</strong><span>${escape(STORES.join(" · "))}</span></div>
  </section>`;
}

function toolbar() {
  return `<section class="toolbar" aria-label="Search and filters">
    <label class="search">Search deals
      <input id="q" type="search" placeholder="Try “airpods”, “lego”, “vacuum”… " value="${escape(state.q)}">
      <span class="hint">Tip: press / to jump here, Esc to clear the search</span>
    </label>
    <label>Category
      <select id="f-cat">${option("All", "All categories", state.category)}${CATEGORIES.map((c) => option(c, c, state.category)).join("")}</select>
    </label>
    <label>Store
      <select id="f-store">${option("All", "All stores", state.store)}${STORES.map((s) => option(s, s, state.store)).join("")}</select>
    </label>
    <label>Discount
      <select id="f-off">
        ${option("0", "Any discount", state.minOff)}${option("15", "15% off or more", state.minOff)}${option("25", "25% off or more", state.minOff)}${option("40", "40% off or more", state.minOff)}${option("50", "50% off or more", state.minOff)}
      </select>
    </label>
    <label>Sort by
      <select id="f-sort">
        ${option("biggest", "Biggest % off", state.sort)}${option("saving", "Biggest $ saving", state.sort)}${option("price-asc", "Lowest price", state.sort)}${option("price-desc", "Highest price", state.sort)}${option("name", "Name A–Z", state.sort)}
      </select>
    </label>
    <label class="checkline"><input id="f-real" type="checkbox"${state.realOnly ? " checked" : ""}> Real deals only (40%+ off)</label>
    <button id="f-reset" type="button">Reset filters</button>
  </section>`;
}

function applyFilters(list) {
  const q = state.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    if (state.realOnly && percentOff(d) < 40) return false;
    return true;
  });
  const by = {
    biggest: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saving: (a, b) => saved(b) - saved(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  return out.sort(by[state.sort]);
}

function card(d) {
  const v = verdict(d);
  return `<article class="card">
    <div class="card-top"><span class="chip">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></div>
    <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
    <p class="prices"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
    <p class="save">You save ${usd(saved(d))}</p>
    <p class="verdict verdict-${v.key}">${v.label} <span>· ${escape(v.hint)}</span></p>
    <p class="meta">Checked ${checkedLabel(d.checked)}</p>
    <p class="shop"><a href="${escape(d.url)}" target="_blank" rel="noopener">Shop at ${escape(d.store)} &rarr;</a></p>
  </article>`;
}

function listPage() {
  const shown = applyFilters(deals);
  return `${statsBar(shown)}
  <p class="checked-note">All ${deals.length} deals checked ${checkedLabel(CHECKED)} · showing <strong id="count">${shown.length}</strong> deal${shown.length === 1 ? "" : "s"}</p>
  ${toolbar()}
  ${shown.length ? `<div class="grid">${shown.map(card).join("")}</div>` : `<p class="empty">No deal matches those filters. <button id="f-reset2" type="button">Clear the filters</button></p>`}`;
}

function bestPage() {
  const top = [...deals].sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a)).slice(0, 8);
  return `<h1>Best of the board</h1>
  <p class="lede">The eight deepest cuts we verified on 27 November 2026, ranked by discount — every one at least 50% off its usual price.</p>
  <ol class="ranked">${top.map((d, i) => `<li><span class="rank">#${i + 1}</span>${card(d)}</li>`).join("")}</ol>
  <p><a href="#/">&larr; All ${deals.length} deals</a></p>`;
}

function howPage() {
  return `<h1>How we check a deal</h1>
  <p class="lede">A discount is only a deal if the usual price is honest. Here is exactly how every price on this board was found.</p>
  <ol class="steps">
    <li><strong>Read the price at the store or in a deals source that names the store</strong> — never from a guess, a memory, or another deal site's headline alone. Each card names its source.</li>
    <li><strong>Compare the sale price with the usual price</strong> and show both, so the discount on the card always adds up.</li>
    <li><strong>Score it honestly.</strong> 40%+ off is a <span class="verdict verdict-real">REAL DEAL</span>; 25–39% is <span class="verdict verdict-strong">STRONG</span>; 15–24% is <span class="verdict verdict-good">GOOD</span>; under 15% is <span class="verdict verdict-routine">ROUTINE</span> — a small cut, not a bargain.</li>
    <li><strong>Stamp the check time.</strong> Every deal says when its price was read: ${checkedLabel(CHECKED)}. Prices move fast on Black Friday — the store link shows the live price before you buy.</li>
    <li><strong>Flag the traps.</strong> Amazon raised list prices on some of its own devices earlier this year, so a big percentage there is measured against a higher list — the evidence note on each deal says so where it matters.</li>
  </ol>
  <p>Sources used for this board: TradingView / Benzinga, Popular Science, Good Housekeeping, MamaCheaps, BeeBulletin, TechResearchOnline, Neeshu, the Houston News Network ad roundup, and Best Buy's own Black Friday release — all read on 27 November 2026.</p>
  <p><a href="#/">&larr; Back to all deals</a></p>`;
}

function dealPage(d) {
  const v = verdict(d);
  const same = deals.filter((x) => x.id !== d.id && x.category === d.category).slice(0, 3);
  return `<p><a href="#/">&larr; All deals</a></p>
  <article class="detail">
    <p class="card-top"><span class="chip">${escape(d.category)}</span><span class="store">${escape(d.store)}</span></p>
    <h1>${escape(d.title)}</h1>
    <p class="prices big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
    <p class="save">You save ${usd(saved(d))}</p>
    <p class="verdict verdict-${v.key}">${v.label} <span>· ${escape(v.hint)}</span></p>
    <h2>Why this verdict</h2>
    <p>${escape(d.note)}</p>
    <dl class="facts">
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Sale price</dt><dd>${usd(d.price)}</dd>
      <dt>Usual price</dt><dd>${usd(d.was)}</dd>
      <dt>Discount</dt><dd>${percentOff(d)}% off — save ${usd(saved(d))}</dd>
      <dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd>
      <dt>Read in</dt><dd>${escape(d.source)}</dd>
    </dl>
    <p class="shop big"><a href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
    <p class="warn">Prices change fast on Black Friday — check the live price at the store before you buy.</p>
  </article>
  ${same.length ? `<h2>More in ${escape(d.category)}</h2><div class="grid">${same.map(card).join("")}</div>` : ""}`;
}

function missing() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p>`;
}

function bindToolbar() {
  const q = app.querySelector("#q");
  if (q) q.addEventListener("input", () => { state.q = q.value; rerenderList(); });
  // Keyboard: / jumps to search, Esc clears it.
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); }
    if (e.key === "Escape" && document.activeElement === q) {
      q.value = ""; state.q = ""; rerenderList(); q.blur();
    }
  });
  const bind = (id, key, parse) => {
    const el = app.querySelector(id);
    if (el) el.addEventListener("change", () => { state[key] = parse ? parse(el) : el.value; rerenderList(); });
  };
  bind("#f-cat", "category");
  bind("#f-store", "store");
  bind("#f-off", "minOff", (el) => Number(el.value));
  bind("#f-sort", "sort");
  bind("#f-real", "realOnly", (el) => el.checked);
  const reset = app.querySelector("#f-reset") || app.querySelector("#f-reset2");
  if (reset) reset.addEventListener("click", () => {
    Object.assign(state, { q: "", category: "All", store: "All", minOff: 0, realOnly: false, sort: "biggest" });
    render();
  });
}

function rerenderList() {
  // Re-render only the grid + count so typing in the search box keeps focus.
  const shown = applyFilters(deals);
  const count = app.querySelector("#count");
  if (count) count.textContent = shown.length;
  const grid = app.querySelector(".grid");
  const empty = app.querySelector(".empty");
  if (shown.length) {
    if (grid) grid.innerHTML = shown.map(card).join("");
    else render();
  } else if (grid) {
    grid.outerHTML = `<p class="empty">No deal matches those filters. <button id="f-reset2" type="button">Clear the filters</button></p>`;
    const r2 = app.querySelector("#f-reset2");
    if (r2) r2.addEventListener("click", () => { Object.assign(state, { q: "", category: "All", store: "All", minOff: 0, realOnly: false, sort: "biggest" }); render(); });
  } else if (empty) {
    empty.outerHTML = `<div class="grid">${shown.map(card).join("")}</div>`;
  }
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([^/?]+)/);
  if (m) {
    const found = deals.find((d) => d.id === decodeURIComponent(m[1]));
    document.title = `${found ? found.title : "Not found"} | FridayFinds`;
    app.innerHTML = found ? dealPage(found) : missing();
  } else if (hash === "#/best") {
    document.title = "Best of the board | FridayFinds";
    app.innerHTML = bestPage();
  } else if (hash === "#/how") {
    document.title = "How we check | FridayFinds";
    app.innerHTML = howPage();
  } else {
    document.title = "FridayFinds — Real Black Friday & Cyber Monday Deals 2026";
    app.innerHTML = listPage();
    bindToolbar();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
