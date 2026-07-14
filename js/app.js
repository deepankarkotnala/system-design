import {
  TRACKS, TIER_LABEL, STUDY_PLAN, ALL_ITEMS, BY_ID, TOTAL,
  FLASHCARDS, CHEATSHEETS,
} from "./data/curriculum.js";
import { render as md } from "./md.js";
import * as state from "./state.js";
import * as runner from "./runner.js";

const app = document.getElementById("app");

// ---------- helpers ----------

const STATUS_META = {
  todo: { label: "To do", dot: "border-2 border-slate-300 bg-white" },
  "in-progress": { label: "In progress", dot: "border-2 border-amber-400 bg-amber-100" },
  completed: { label: "Completed", dot: "border-2 border-emerald-500 bg-emerald-500" },
};

function statusDot(id, size = "w-[18px] h-[18px]") {
  const s = state.getStatus(id);
  const check = s === "completed"
    ? `<svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>` : "";
  return `<button data-status-toggle="${id}" title="${STATUS_META[s].label} — click to change"
    class="shrink-0 ${size} rounded-full grid place-items-center transition-colors ${STATUS_META[s].dot}">${check}</button>`;
}

const pct = (d, t) => (t === 0 ? 0 : Math.round((d / t) * 100));
function bar(d, t, color = "bg-indigo-500") {
  return `<div class="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full rounded-full ${color} transition-all" style="width:${pct(d, t)}%"></div></div>`;
}
function esc(s) { return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toast._h); toast._h = setTimeout(() => t.classList.add("hidden"), 2500);
}
const doneCount = (items) => items.filter((it) => state.getStatus(it.id) === "completed").length;

const TIER_BADGE = {
  1: "text-rose-700 bg-rose-50 border-rose-200",
  2: "text-amber-700 bg-amber-50 border-amber-200",
  3: "text-indigo-700 bg-indigo-50 border-indigo-200",
};

// ---------- sidebar ----------

function renderSidebar() {
  const nav = document.getElementById("sidebar-nav");
  const route = location.hash || "#/dashboard";
  const link = (href, label, extra = "") => {
    const active = route === href || (href.length > 11 && route.startsWith(href));
    return `<a href="${href}" class="flex items-center justify-between px-3 py-[7px] rounded-lg text-[13px] transition-colors
      ${active ? "bg-indigo-50 text-indigo-700 font-medium" : "text-slate-600 hover:bg-slate-50"}">${label}${extra}</a>`;
  };

  let html = link("#/dashboard", `<span class="flex items-center gap-2"><span class="text-slate-400">◧</span> Dashboard</span>`);
  html += link("#/plan", `<span class="flex items-center gap-2"><span class="text-slate-400">▤</span> 6-Week Plan</span>`);
  html += `<div class="pt-4 pb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Learn</div>`;
  TRACKS.forEach((tr) => {
    const items = trackItems(tr);
    const d = doneCount(items);
    html += link(`#/${tr.route}`, `<span class="flex items-center gap-2"><span class="text-slate-400">${tr.icon}</span> ${tr.label}</span>`,
      `<span class="text-[11px] tabular-nums ${d === items.length ? "text-emerald-600 font-semibold" : "text-slate-400"}">${d}/${items.length}</span>`);
  });
  html += `<div class="pt-4 pb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Practice & Review</div>`;
  html += link("#/flashcards", `<span class="flex items-center gap-2"><span class="text-slate-400">⚏</span> Flashcards</span>`,
    (() => { const due = state.cardsDue(FLASHCARDS.map((c) => c.id)).length; return due ? `<span class="text-[11px] bg-indigo-100 text-indigo-700 rounded-full px-1.5">${due} due</span>` : ""; })());
  html += link("#/cheatsheets", `<span class="flex items-center gap-2"><span class="text-slate-400">▭</span> Cheat Sheets</span>`);
  nav.innerHTML = html;

  const d = doneCount(ALL_ITEMS);
  document.getElementById("topbar-progress").innerHTML =
    `<span class="font-semibold text-slate-700 tabular-nums">${d}</span>/<span class="tabular-nums">${TOTAL}</span> done
     <div class="w-24 ml-1">${bar(d, TOTAL, "bg-emerald-500")}</div>`;
}

function trackItems(tr) {
  if (tr.items) return tr.items;
  return tr.modules.flatMap((m) => m.items);
}

// ---------- dashboard ----------

function viewDashboard() {
  const d = doneCount(ALL_ITEMS);
  const inProg = ALL_ITEMS.filter((it) => state.getStatus(it.id) === "in-progress").length;
  const streak = state.streakDays(ALL_ITEMS);
  const due = state.cardsDue(FLASHCARDS.map((c) => c.id)).length;
  const recent = state.recentCompletions(ALL_ITEMS, 6);

  const stat = (label, value, sub, accent = "text-slate-800") => `
    <div class="bg-white border border-slate-200 rounded-xl p-5">
      <div class="text-[11px] font-medium uppercase tracking-wider text-slate-400">${label}</div>
      <div class="mt-1.5 text-3xl font-semibold tabular-nums ${accent}">${value}</div>
      <div class="mt-1 text-xs text-slate-400">${sub}</div>
    </div>`;

  const nextUp = ALL_ITEMS.find((it) => state.getStatus(it.id) === "in-progress") || ALL_ITEMS.find((it) => state.getStatus(it.id) === "todo");

  app.innerHTML = `
  <div class="fade-in space-y-6">
    <div>
      <h1 class="text-xl font-semibold">Welcome back 👋</h1>
      <p class="text-sm text-slate-500 mt-0.5">Interview-focused preparation for a senior Python AI/ML profile. ${TOTAL} lessons, designs and question sets across ${TRACKS.length} focused tracks.</p>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      ${stat("Completed", d, `of ${TOTAL} items`, "text-emerald-600")}
      ${stat("Progress", pct(d, TOTAL) + "%", "overall", "text-indigo-600")}
      ${stat("Day streak", streak, streak > 0 ? "keep going 🔥" : "learn one today")}
      ${stat("Cards due", due, "flashcards to review", due > 0 ? "text-amber-600" : "text-slate-800")}
    </div>

    ${nextUp ? `
    <a href="#/${routeForItem(nextUp)}" class="block bg-indigo-600 text-white rounded-xl p-5 hover:bg-indigo-500 transition-colors">
      <div class="text-[11px] uppercase tracking-wider text-indigo-200 font-medium">Continue where you left off</div>
      <div class="text-lg font-semibold mt-1">${esc(nextUp.title)}</div>
      <div class="text-sm text-indigo-100 mt-0.5">${esc(nextUp.module || (nextUp.tier ? TIER_LABEL[nextUp.tier] : ""))} →</div>
    </a>` : ""}

    <div class="grid lg:grid-cols-2 gap-4">
      <div class="bg-white border border-slate-200 rounded-xl p-5">
        <h2 class="text-sm font-semibold mb-4">Progress by track</h2>
        <div class="space-y-3">
          ${TRACKS.map((tr) => {
            const items = trackItems(tr); const c = doneCount(items);
            return `<a href="#/${tr.route}" class="block group">
              <div class="flex justify-between text-xs mb-1">
                <span class="text-slate-600 group-hover:text-indigo-600">${tr.icon} ${tr.label}</span>
                <span class="text-slate-400 tabular-nums">${c}/${items.length}</span>
              </div>${bar(c, items.length)}</a>`;
          }).join("")}
        </div>
        <a href="#/plan" class="inline-block mt-5 text-xs font-medium text-indigo-600 hover:underline">Follow the 6-week plan →</a>
      </div>

      <div class="bg-white border border-slate-200 rounded-xl p-5">
        <h2 class="text-sm font-semibold mb-3">Recently completed</h2>
        ${recent.length === 0
          ? `<p class="text-sm text-slate-400">Nothing yet — complete your first lesson!</p>`
          : `<ul class="divide-y divide-slate-100">${recent.map(({ it, at }) => `
              <li class="py-2 flex items-center justify-between gap-3">
                <a href="#/${routeForItem(it)}" class="text-sm text-slate-700 hover:text-indigo-600 truncate">${esc(it.title)}</a>
                <span class="text-[11px] text-slate-400 whitespace-nowrap">${at.slice(0, 10)}</span></li>`).join("")}</ul>`}
        <div class="mt-4 pt-4 border-t border-slate-100">
          <a href="#/flashcards" class="text-xs font-medium text-indigo-600 hover:underline">Review flashcards${due ? ` (${due} due)` : ""} →</a>
        </div>
      </div>
    </div>
  </div>`;
}

function routeForItem(it) {
  if (it.type === "problem") return `problem/${it.id}`;
  return `lesson/${it.id}`;
}

// ---------- track views ----------

function moduleTrack(tr) {
  const items = trackItems(tr);
  app.innerHTML = `
  <div class="fade-in space-y-5">
    <div class="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-semibold">${tr.icon} ${tr.label}</h1>
        <p class="text-sm text-slate-500 mt-0.5">${tr.description || `${items.length} lessons`} · ${items.length} items · ${doneCount(items)} completed</p>
      </div>
      <div class="w-full sm:w-56">${bar(doneCount(items), items.length, "bg-emerald-500")}</div>
    </div>
    ${tr.modules.map((m) => `
      <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div class="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h2 class="text-sm font-semibold">${esc(m.name)}</h2>
          <span class="text-[11px] text-slate-400 tabular-nums">${doneCount(m.items)}/${m.items.length}</span>
        </div>
        <ul class="divide-y divide-slate-50">
          ${m.items.map((it) => lessonRow(it)).join("")}
        </ul>
      </div>`).join("")}
  </div>`;
  bindStatusToggles(() => moduleTrack(tr));
}

function lessonRow(it) {
  const s = state.getStatus(it.id);
  const hasCode = !!it.code;
  const q = state.getQuiz(it.id);
  return `<li class="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50/70 transition-colors ${s === "completed" ? "opacity-70" : ""}">
    ${statusDot(it.id)}
    <a href="#/${routeForItem(it)}" class="flex-1 min-w-0 text-sm ${s === "completed" ? "text-slate-400" : "text-slate-700"} hover:text-indigo-600 truncate">${esc(it.title)}</a>
    ${it.read ? `<span class="text-[11px] text-slate-300 whitespace-nowrap hidden sm:inline">${it.read} min</span>` : ""}
    ${q ? `<span class="text-[10px] font-medium ${q.score === q.total ? "text-emerald-600 bg-emerald-50 border-emerald-100" : "text-amber-600 bg-amber-50 border-amber-100"} border rounded-md px-1.5 py-0.5">quiz ${q.score}/${q.total}</span>` : ""}
    ${hasCode ? `<span title="Runnable Python example" class="text-[10px] font-medium text-indigo-500 bg-indigo-50 border border-indigo-100 rounded-md px-1.5 py-0.5">▶ code</span>` : ""}
  </li>`;
}

function problemsTrack(tr) {
  const all = trackItems(tr);
  const labels = tr.tierLabels || TIER_LABEL;
  const tiers = tr.tiers || [1, 2, 3];
  app.innerHTML = `
  <div class="fade-in space-y-5">
    <div class="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-semibold">${tr.icon} ${esc(tr.label)}</h1>
        <p class="text-sm text-slate-500 mt-0.5">${esc(tr.description || "Interview design problems")} · ${all.length} problems · ${doneCount(all)} completed</p>
      </div>
      <div class="w-full sm:w-56">${bar(doneCount(all), all.length, "bg-emerald-500")}</div>
    </div>
    ${tiers.map((tier) => {
      const items = all.filter((p) => p.tier === tier);
      if (items.length === 0) return "";
      return `<div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div class="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h2 class="text-sm font-semibold flex items-center gap-2">
            <span class="inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${TIER_BADGE[tier]}">${esc(labels[tier] || `Tier ${tier}`)}</span>
          </h2>
          <span class="text-[11px] text-slate-400 tabular-nums">${doneCount(items)}/${items.length}</span>
        </div>
        <ul class="divide-y divide-slate-50">
          ${items.map((p) => {
            const status = state.getStatus(p.id);
            const prac = state.getPractice(p.id);
            const attempted = prac.requirements || prac.design || prac.estimation || prac.deepdives;
            return `<li class="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50/70 transition-colors ${status === "completed" ? "opacity-70" : ""}">
              ${statusDot(p.id)}
              <a href="#/problem/${p.id}" class="flex-1 min-w-0 text-sm ${status === "completed" ? "text-slate-400" : "text-slate-700"} hover:text-indigo-600 truncate">${esc(p.title)}</a>
              ${attempted ? `<span class="text-[10px] font-medium text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-md px-1.5 py-0.5">practiced</span>` : ""}
              <span class="text-[11px] text-slate-300 hidden md:inline">${(p.tags || []).slice(0, 2).join(" · ")}</span>
            </li>`;
          }).join("")}
        </ul>
      </div>`;
    }).join("")}
  </div>`;
  bindStatusToggles(() => problemsTrack(tr));
}

// ---------- lesson detail (concept / ml / behavioral) ----------

let editor = null, saveTimer = null;

function viewLesson(id) {
  const it = BY_ID[id];
  if (!it || it.type !== "concept") return viewDashboard();
  const s = state.getStatus(id);
  const siblings = ALL_ITEMS.filter((x) => x.type === "concept" && x.module === it.module);
  const idx = siblings.indexOf(it);
  const prev = siblings[idx - 1], next = siblings[idx + 1];

  const statusBtn = (val, label, activeCls) => `<button data-set-status="${val}" class="h-8 px-3 rounded-lg text-xs font-medium border transition-colors
    ${s === val ? activeCls : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"}">${label}</button>`;

  app.innerHTML = `
  <div class="fade-in space-y-5 max-w-3xl">
    <div class="flex items-center justify-between text-xs text-slate-400">
      <a href="#/${trackRouteForItem(it)}" class="hover:text-indigo-600">← ${esc(it.module)}</a>
      <div class="flex gap-4">
        ${prev ? `<a href="#/lesson/${prev.id}" class="hover:text-indigo-600">← Prev</a>` : ""}
        ${next ? `<a href="#/lesson/${next.id}" class="hover:text-indigo-600">Next →</a>` : ""}
      </div>
    </div>

    <div class="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-semibold">${esc(it.title)}</h1>
        ${it.read ? `<div class="text-xs text-slate-400 mt-1">${it.read} min read</div>` : ""}
      </div>
      <div class="flex gap-2">
        ${statusBtn("in-progress", "In progress", "bg-amber-500 text-white border-amber-500")}
        ${statusBtn("completed", "✓ Completed", "bg-emerald-600 text-white border-emerald-600")}
      </div>
    </div>

    <article class="prose-sd bg-white border border-slate-200 rounded-xl p-6">${md(it.md)}</article>

    ${it.code ? codeBlock(it) : ""}
    ${it.quiz ? quizBlock(it) : ""}

    <div class="bg-white border border-slate-200 rounded-xl p-5">
      <h2 class="text-sm font-semibold mb-2">Your notes <span class="font-normal text-[11px] text-slate-400">(auto-saved)</span></h2>
      <textarea id="notes" rows="3" placeholder="Jot the key phrase you'd say in an interview…"
        class="w-full text-sm rounded-lg border border-slate-200 bg-slate-50/50 p-3 focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 resize-y">${esc(state.getNotes(id))}</textarea>
    </div>

    <div class="flex justify-between pt-1 pb-4">
      ${prev ? `<a href="#/lesson/${prev.id}" class="text-sm text-slate-500 hover:text-indigo-600 truncate max-w-[45%]">← ${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a href="#/lesson/${next.id}" class="text-sm text-slate-500 hover:text-indigo-600 truncate max-w-[45%] text-right">${esc(next.title)} →</a>`
        : `<a href="#/${trackRouteForItem(it)}" class="text-sm text-indigo-600 hover:underline">Back to track →</a>`}
    </div>
  </div>`;

  app.querySelectorAll("[data-set-status]").forEach((b) =>
    b.addEventListener("click", () => {
      state.setStatus(id, b.dataset.setStatus);
      renderSidebar(); viewLesson(id);
      if (b.dataset.setStatus === "completed") toast("Marked as completed 🎉");
    }));

  const notesEl = document.getElementById("notes");
  let nt = null;
  notesEl.addEventListener("input", () => { clearTimeout(nt); nt = setTimeout(() => state.saveNotes(id, notesEl.value), 600); });

  if (it.code) wireCode(it);
  if (it.quiz) wireQuiz(it);
}

function trackRouteForItem(it) {
  const track = TRACKS.find((tr) => trackItems(tr).includes(it));
  return track ? track.route : "concepts";
}

// ---------- quiz widget ----------

function quizBlock(it) {
  return `
  <div class="bg-white border border-slate-200 rounded-xl p-5" id="quiz">
    <h2 class="text-sm font-semibold mb-3">Quick check <span class="font-normal text-[11px] text-slate-400">— ${it.quiz.length} questions</span></h2>
    <div class="space-y-4">
      ${it.quiz.map((q, qi) => `
        <div data-q="${qi}">
          <p class="text-sm font-medium text-slate-700 mb-2">${qi + 1}. ${esc(q.q)}</p>
          <div class="space-y-1.5">
            ${q.options.map((opt, oi) => `
              <button data-opt="${qi}:${oi}" class="quiz-opt w-full text-left text-sm px-3 py-2 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors">${esc(opt)}</button>`).join("")}
          </div>
        </div>`).join("")}
    </div>
    <button id="quiz-submit" class="mt-4 h-9 px-4 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-500">Check answers</button>
    <div id="quiz-result" class="mt-3"></div>
  </div>`;
}

function wireQuiz(it) {
  const picked = {};
  app.querySelectorAll(".quiz-opt").forEach((b) =>
    b.addEventListener("click", () => {
      const [qi, oi] = b.dataset.opt.split(":").map(Number);
      picked[qi] = oi;
      app.querySelectorAll(`[data-opt^="${qi}:"]`).forEach((x) =>
        x.classList.remove("border-indigo-400", "bg-indigo-50", "ring-2", "ring-indigo-100"));
      b.classList.add("border-indigo-400", "bg-indigo-50", "ring-2", "ring-indigo-100");
    }));

  document.getElementById("quiz-submit").addEventListener("click", () => {
    let correct = 0;
    it.quiz.forEach((q, qi) => {
      app.querySelectorAll(`[data-opt^="${qi}:"]`).forEach((b) => {
        const oi = Number(b.dataset.opt.split(":")[1]);
        b.classList.remove("border-indigo-400", "bg-indigo-50", "ring-2", "ring-indigo-100");
        if (oi === q.answer) b.classList.add("border-emerald-400", "bg-emerald-50");
        else if (picked[qi] === oi) b.classList.add("border-rose-300", "bg-rose-50");
        b.disabled = true;
      });
      if (picked[qi] === q.answer) correct++;
    });
    const total = it.quiz.length;
    state.saveQuiz(it.id, correct, total);
    const allRight = correct === total;
    document.getElementById("quiz-result").innerHTML =
      `<div class="text-sm font-medium ${allRight ? "text-emerald-700" : "text-amber-700"}">
        ${allRight ? "✓ Perfect!" : `${correct}/${total} correct — review the ones in red.`}
        ${allRight && state.getStatus(it.id) !== "completed" ? ` <button id="quiz-done" class="ml-2 underline text-indigo-600">Mark lesson complete</button>` : ""}
      </div>`;
    const qd = document.getElementById("quiz-done");
    if (qd) qd.addEventListener("click", () => { state.setStatus(it.id, "completed"); renderSidebar(); viewLesson(it.id); toast("Completed 🎉"); });
    renderSidebar();
  });
}

// ---------- code block (python) ----------

function codeBlock(it) {
  const c = it.code;
  return `
  <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
    <div>
      <h2 class="text-sm font-semibold">Try it in Python</h2>
      <p class="text-xs text-slate-500 mt-1">${esc(c.statement)}</p>
    </div>
    <textarea id="code-editor"></textarea>
    <div class="flex gap-2 items-center flex-wrap">
      <span id="run-status" class="text-[11px] text-slate-400 flex-1"></span>
      <button id="btn-reset" class="h-8 px-3 rounded-lg border border-slate-200 text-xs text-slate-500 hover:border-slate-300">Reset</button>
      <button id="btn-run" class="h-8 px-4 rounded-lg bg-slate-800 text-white text-xs font-medium hover:bg-slate-700">▶ Run</button>
      ${c.tests ? `<button id="btn-test" class="h-8 px-4 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-500">Run Test</button>` : ""}
      <button id="btn-stop" class="h-8 px-3 rounded-lg border border-rose-200 text-xs text-rose-500 hover:bg-rose-50 hidden">Stop</button>
    </div>
    <div id="output-wrap" class="hidden">
      <pre id="output" class="text-[13px] font-mono bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto whitespace-pre-wrap max-h-72 overflow-y-auto"></pre>
    </div>
    <div id="test-results"></div>
  </div>`;
}

function wireCode(it) {
  const c = it.code;
  const saved = state.getCode(it.id);
  editor = CodeMirror.fromTextArea(document.getElementById("code-editor"), {
    mode: "python", lineNumbers: true, indentUnit: 4, matchBrackets: true, autoCloseBrackets: true, viewportMargin: Infinity,
  });
  editor.setValue(saved ?? c.starter);
  editor.on("change", () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => state.saveCode(it.id, editor.getValue()), 600); });

  const out = document.getElementById("output");
  const outWrap = document.getElementById("output-wrap");
  const results = document.getElementById("test-results");
  const runStatus = document.getElementById("run-status");
  const btnRun = document.getElementById("btn-run"), btnTest = document.getElementById("btn-test"), btnStop = document.getElementById("btn-stop");

  const setRunning = (on) => {
    btnRun.disabled = on; if (btnTest) btnTest.disabled = on;
    btnRun.classList.toggle("opacity-50", on); btnTest?.classList.toggle("opacity-50", on);
    btnStop.classList.toggle("hidden", !on);
  };
  const cb = {
    onStatus: (t) => runStatus.textContent = t === "loading" ? "Loading Python runtime (~12 MB, first time only)…" : "",
    onStdout: (t) => { outWrap.classList.remove("hidden"); out.textContent += t + "\n"; },
    onStderr: (t) => { outWrap.classList.remove("hidden"); out.textContent += t + "\n"; },
    onDone: () => { setRunning(false); runStatus.textContent = ""; outWrap.classList.remove("hidden"); if (!out.textContent) out.textContent = "(no output — add print() to see values)"; },
    onError: (t) => { setRunning(false); runStatus.textContent = ""; outWrap.classList.remove("hidden"); out.textContent += (out.textContent ? "\n" : "") + t; },
    onTestDone: (payload) => {
      setRunning(false); runStatus.textContent = "";
      if (payload.error) { results.innerHTML = `<div class="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">${esc(payload.error)}</div>`; return; }
      const r = payload.results[0];
      results.innerHTML = r.ok
        ? `<div class="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3 font-medium">✓ Correct! Output matches expected.</div>`
        : `<div class="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 font-mono">✗ ${r.error ? esc(r.error) : `got ${esc(r.got)} · expected ${esc(r.expected)}`}</div>`;
    },
  };
  btnRun.addEventListener("click", () => { out.textContent = ""; results.innerHTML = ""; outWrap.classList.add("hidden"); setRunning(true); runner.execute({ type: "run", code: editor.getValue() }, cb); });
  btnTest?.addEventListener("click", () => { out.textContent = ""; results.innerHTML = ""; outWrap.classList.add("hidden"); setRunning(true); runner.execute({ type: "test", code: editor.getValue(), fnName: c.fn, testsJson: JSON.stringify(c.tests) }, cb); });
  btnStop.addEventListener("click", () => { runner.stop(); setRunning(false); runStatus.textContent = "Stopped."; });
  document.getElementById("btn-reset").addEventListener("click", () => { editor.setValue(c.starter); state.saveCode(it.id, c.starter); });
}

// ---------- problem detail + practice mode ----------

let timerHandle = null;

function viewProblem(id) {
  const p = BY_ID[id];
  if (!p || p.type !== "problem") return viewDashboard();
  const s = state.getStatus(id);
  const tr = TRACKS.find((track) => trackItems(track).includes(p)) || TRACKS[1];
  const items = trackItems(tr);
  const labels = tr.tierLabels || TIER_LABEL;
  const idx = items.indexOf(p);
  const prev = items[idx - 1], next = items[idx + 1];

  const statusBtn = (val, label, activeCls) => `<button data-set-status="${val}" class="h-8 px-3 rounded-lg text-xs font-medium border transition-colors
    ${s === val ? activeCls : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"}">${label}</button>`;

  app.innerHTML = `
  <div class="fade-in space-y-5 max-w-3xl">
    <div class="flex items-center justify-between text-xs text-slate-400">
      <a href="#/${tr.route}" class="hover:text-indigo-600">← ${esc(tr.label)}</a>
      <div class="flex gap-4">
        ${prev ? `<a href="#/problem/${prev.id}" class="hover:text-indigo-600">← Prev</a>` : ""}
        ${next ? `<a href="#/problem/${next.id}" class="hover:text-indigo-600">Next →</a>` : ""}
      </div>
    </div>

    <div class="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-semibold">${esc(p.title)}</h1>
        <div class="flex items-center gap-2 mt-2 flex-wrap">
          <span class="inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${TIER_BADGE[p.tier]}">${esc(labels[p.tier] || `Tier ${p.tier}`)}</span>
          ${(p.tags || []).map((t) => `<span class="text-[11px] text-slate-500 bg-slate-100 rounded-md px-2 py-0.5">${esc(t)}</span>`).join("")}
        </div>
      </div>
      <div class="flex gap-2">
        ${statusBtn("in-progress", "In progress", "bg-amber-500 text-white border-amber-500")}
        ${statusBtn("completed", "✓ Completed", "bg-emerald-600 text-white border-emerald-600")}
      </div>
    </div>

    <div class="flex gap-2 border-b border-slate-200">
      <button id="tab-learn" class="px-4 py-2 text-sm font-medium border-b-2 border-indigo-600 text-indigo-600">📖 Walkthrough</button>
      <button id="tab-practice" class="px-4 py-2 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-700">✍️ Practice Mode</button>
    </div>

    <div id="tab-content"></div>

    <div class="flex justify-between pt-1 pb-4">
      ${prev ? `<a href="#/problem/${prev.id}" class="text-sm text-slate-500 hover:text-indigo-600 truncate max-w-[45%]">← ${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a href="#/problem/${next.id}" class="text-sm text-slate-500 hover:text-indigo-600 truncate max-w-[45%] text-right">${esc(next.title)} →</a>` : "<span></span>"}
    </div>
  </div>`;

  app.querySelectorAll("[data-set-status]").forEach((b) =>
    b.addEventListener("click", () => {
      state.setStatus(id, b.dataset.setStatus); renderSidebar(); viewProblem(id);
      if (b.dataset.setStatus === "completed") toast("Marked as completed 🎉");
    }));

  const learn = document.getElementById("tab-learn"), practice = document.getElementById("tab-practice");
  const showLearn = () => {
    stopTimer();
    learn.className = "px-4 py-2 text-sm font-medium border-b-2 border-indigo-600 text-indigo-600";
    practice.className = "px-4 py-2 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-700";
    renderWalkthrough(p);
  };
  const showPractice = () => {
    practice.className = "px-4 py-2 text-sm font-medium border-b-2 border-indigo-600 text-indigo-600";
    learn.className = "px-4 py-2 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-700";
    renderPractice(p);
  };
  learn.addEventListener("click", showLearn);
  practice.addEventListener("click", showPractice);
  showLearn();
}

function renderWalkthrough(p) {
  const c = document.getElementById("tab-content");
  c.innerHTML = `
  <div class="space-y-4">
    <article class="prose-sd bg-white border border-slate-200 rounded-xl p-6">${md(p.md)}</article>

    ${p.followups ? `
      <div class="bg-white border border-slate-200 rounded-xl p-5">
        <h2 class="text-sm font-semibold mb-3">Interviewer follow-ups <span class="font-normal text-[11px] text-slate-400">— click to reveal model answers</span></h2>
        <div class="space-y-2">
          ${p.followups.map((f, i) => `
            <details class="group border border-slate-200 rounded-lg overflow-hidden">
              <summary class="cursor-pointer list-none px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-between">
                <span>${esc(f.q)}</span><span class="text-slate-400 group-open:rotate-90 transition-transform">›</span>
              </summary>
              <div class="px-4 py-3 border-t border-slate-100 bg-slate-50/50 text-sm text-slate-700 leading-relaxed">${esc(f.a)}</div>
            </details>`).join("")}
        </div>
      </div>` : ""}

    ${p.mistakes ? `
      <div class="bg-rose-50/60 border border-rose-200 rounded-xl p-5">
        <h2 class="text-[11px] font-semibold uppercase tracking-wide text-rose-700 mb-2">🚫 Common mistakes</h2>
        <ul class="space-y-1 list-disc pl-5 text-sm text-slate-700">${p.mistakes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
      </div>` : ""}
  </div>`;
}

function renderPractice(p) {
  const c = document.getElementById("tab-content");
  const saved = state.getPractice(p.id);
  const field = (key, label, hint, rows) => `
    <div>
      <label class="text-sm font-semibold text-slate-700">${label}</label>
      <p class="text-xs text-slate-400 mb-1.5">${hint}</p>
      <textarea data-prac="${key}" rows="${rows}" placeholder="Type your answer…"
        class="w-full text-sm rounded-lg border border-slate-200 bg-slate-50/50 p-3 focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 resize-y">${esc(saved[key] || "")}</textarea>
    </div>`;

  c.innerHTML = `
  <div class="space-y-4">
    <div class="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center justify-between gap-4 flex-wrap">
      <div class="text-sm text-slate-700">
        <span class="font-semibold">Interview simulation.</span> Fill in the 4-step framework from memory, then reveal the model answer to compare.
      </div>
      <div class="flex items-center gap-3">
        <div id="timer" class="text-lg font-semibold tabular-nums text-indigo-700">45:00</div>
        <button id="timer-btn" class="h-8 px-3 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-500">Start timer</button>
      </div>
    </div>

    <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      ${field("requirements", "1. Requirements & Scope", "Functional features + non-functional (scale, latency, consistency). Ask clarifying questions.", 4)}
      ${field("estimation", "2. Estimation", "QPS (reads vs writes), storage, bandwidth. Round aggressively.", 3)}
      ${field("design", "3. High-Level Design", "Boxes & arrows: clients → LB → services → DB/cache/queue. API + data model.", 5)}
      ${field("deepdives", "4. Deep-Dives & Bottlenecks", "Scale the hotspots; trade-offs; failure handling.", 4)}
      <div class="flex items-center gap-2">
        <span id="prac-saved" class="text-[11px] text-slate-400 flex-1">Auto-saves as you type.</span>
        <button id="reveal-btn" class="h-9 px-4 rounded-lg bg-slate-800 text-white text-xs font-medium hover:bg-slate-700">Reveal model answer →</button>
      </div>
    </div>

    <div id="model-answer" class="hidden">
      <div class="bg-white border border-emerald-200 rounded-xl p-6">
        <h2 class="text-sm font-semibold text-emerald-700 mb-3">✅ Model answer — compare against yours</h2>
        <article class="prose-sd">${md(p.md)}</article>
      </div>
    </div>
  </div>`;

  // autosave
  c.querySelectorAll("[data-prac]").forEach((ta) => {
    let t = null;
    ta.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        state.savePractice(p.id, { [ta.dataset.prac]: ta.value });
        document.getElementById("prac-saved").textContent = "Saved ✓";
        setTimeout(() => { const el = document.getElementById("prac-saved"); if (el) el.textContent = "Auto-saves as you type."; }, 1500);
      }, 500);
    });
  });

  document.getElementById("reveal-btn").addEventListener("click", () => {
    document.getElementById("model-answer").classList.remove("hidden");
    document.getElementById("model-answer").scrollIntoView({ behavior: "smooth" });
  });

  // timer
  let remaining = 45 * 60;
  const timerEl = document.getElementById("timer"), timerBtn = document.getElementById("timer-btn");
  const fmt = () => `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  stopTimer();
  timerBtn.addEventListener("click", () => {
    if (timerHandle) {
      stopTimer(); timerBtn.textContent = "Resume";
    } else {
      timerBtn.textContent = "Pause";
      timerHandle = setInterval(() => {
        remaining--; timerEl.textContent = fmt();
        if (remaining <= 300) timerEl.classList.add("text-rose-600");
        if (remaining <= 0) { stopTimer(); timerBtn.textContent = "Time's up"; timerBtn.disabled = true; toast("⏰ Time's up — reveal the model answer and compare."); }
      }, 1000);
    }
  });
}

function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }

// ---------- flashcards ----------

function viewFlashcards() {
  const tags = [...new Set(FLASHCARDS.map((c) => c.tag))];
  let deck = FLASHCARDS.slice();
  let pos = 0, flipped = false, filterTag = "All";

  const dueIds = new Set(state.cardsDue(FLASHCARDS.map((c) => c.id)));

  function build() {
    deck = FLASHCARDS.filter((c) => filterTag === "All" || c.tag === filterTag);
    if (filterTag === "Due") deck = FLASHCARDS.filter((c) => dueIds.has(c.id));
    pos = 0; flipped = false; draw();
  }

  function draw() {
    const card = deck[pos];
    app.innerHTML = `
    <div class="fade-in space-y-5 max-w-2xl mx-auto">
      <div class="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 class="text-xl font-semibold">⚏ Flashcards</h1>
          <p class="text-sm text-slate-500 mt-0.5">Recall the facts you must know cold. ${dueIds.size} due for review today.</p>
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        ${["All", "Due", ...tags].map((t) => `<button data-tag="${t}" class="px-3 h-8 rounded-lg text-xs font-medium border transition-colors
          ${filterTag === t ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"}">${t}${t === "Due" ? ` (${dueIds.size})` : ""}</button>`).join("")}
      </div>

      ${deck.length === 0 ? `<div class="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400">No cards ${filterTag === "Due" ? "due — great job! 🎉" : "here."}</div>` : `
      <div class="text-center text-xs text-slate-400">Card ${pos + 1} of ${deck.length} · <span class="text-slate-500">${esc(card.tag)}</span></div>
      <div id="card" class="bg-white border border-slate-200 rounded-2xl p-10 min-h-[220px] grid place-items-center text-center cursor-pointer hover:border-indigo-300 transition-colors shadow-sm">
        <div>
          <div class="text-[11px] uppercase tracking-wider ${flipped ? "text-emerald-500" : "text-indigo-400"} font-semibold mb-3">${flipped ? "Answer" : "Question"}</div>
          <div class="text-lg ${flipped ? "text-slate-700" : "font-medium text-slate-800"} leading-relaxed">${esc(flipped ? card.back : card.front)}</div>
          ${!flipped ? `<div class="text-xs text-slate-300 mt-4">click to flip</div>` : ""}
        </div>
      </div>

      ${flipped ? `
        <div class="grid grid-cols-3 gap-3">
          <button data-grade="again" class="h-11 rounded-xl border border-rose-200 text-rose-600 text-sm font-medium hover:bg-rose-50">Again</button>
          <button data-grade="good" class="h-11 rounded-xl border border-amber-200 text-amber-600 text-sm font-medium hover:bg-amber-50">Good</button>
          <button data-grade="easy" class="h-11 rounded-xl border border-emerald-200 text-emerald-600 text-sm font-medium hover:bg-emerald-50">Easy</button>
        </div>
        <p class="text-center text-[11px] text-slate-400">Rating schedules when you'll see this card again (spaced repetition).</p>`
        : `<div class="flex justify-center"><button id="flip" class="h-10 px-6 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500">Show answer</button></div>`}
      `}
    </div>`;

    app.querySelectorAll("[data-tag]").forEach((b) => b.addEventListener("click", () => { filterTag = b.dataset.tag; build(); }));
    if (deck.length === 0) return;

    const cardEl = document.getElementById("card");
    const flipCard = () => { flipped = !flipped; draw(); };
    cardEl.addEventListener("click", flipCard);
    document.getElementById("flip")?.addEventListener("click", (e) => { e.stopPropagation(); flipCard(); });

    app.querySelectorAll("[data-grade]").forEach((b) =>
      b.addEventListener("click", () => {
        state.reviewCard(card.id, b.dataset.grade);
        flipped = false;
        if (pos < deck.length - 1) { pos++; draw(); }
        else { app.querySelector("#card")?.parentElement && draw(); toast("Deck finished for now 🎉"); renderSidebar(); }
      }));
  }
  build();
}

// ---------- cheat sheets ----------

function viewCheatsheets() {
  app.innerHTML = `
  <div class="fade-in space-y-5 max-w-3xl">
    <div>
      <h1 class="text-xl font-semibold">▭ Cheat Sheets</h1>
      <p class="text-sm text-slate-500 mt-0.5">One-page references. Skim these the morning of an interview.</p>
    </div>
    ${CHEATSHEETS.map((cs) => `
      <div class="bg-white border border-slate-200 rounded-xl p-6">
        <h2 class="text-base font-semibold mb-2">${esc(cs.title)}</h2>
        <article class="prose-sd">${md(cs.md)}</article>
      </div>`).join("")}
  </div>`;
}

// ---------- study plan ----------

function viewPlan() {
  const start = state.getStartDate();
  let currentWeek = null;
  if (start) currentWeek = Math.floor((Date.now() - new Date(start).getTime()) / (7 * 86400000)) + 1;

  app.innerHTML = `
  <div class="fade-in space-y-5 max-w-3xl">
    <div class="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-semibold">▤ 6-Week Interview-Ready Plan</h1>
        <p class="text-sm text-slate-500 mt-0.5">Concepts are fuel; problems are the vehicle. This plan pushes you into problem practice fast — that's what interviews reward.</p>
      </div>
      <div class="text-xs text-slate-500 flex items-center gap-2">
        Start date:
        <input type="date" id="start-date" value="${start ? start.slice(0, 10) : ""}" class="h-8 px-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-300" />
      </div>
    </div>

    ${STUDY_PLAN.map((block, i) => {
      const items = block.items.map((id) => BY_ID[id]).filter(Boolean);
      const done = doneCount(items);
      const isCurrent = currentWeek === i + 1;
      return `
      <div class="bg-white border ${isCurrent ? "border-indigo-300 ring-2 ring-indigo-100" : "border-slate-200"} rounded-xl p-5">
        <div class="flex items-center justify-between gap-3 flex-wrap">
          <div class="flex items-center gap-3">
            <span class="text-xs font-semibold px-2.5 py-1 rounded-md ${isCurrent ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"}">${block.week}</span>
            <h2 class="text-sm font-semibold">${esc(block.title)}</h2>
            ${isCurrent ? `<span class="text-[10px] font-semibold text-indigo-600 uppercase tracking-wide">← you are here</span>` : ""}
          </div>
          <span class="text-xs text-slate-400 tabular-nums">${done}/${items.length}</span>
        </div>
        <p class="text-xs text-slate-500 mt-2">${esc(block.focus)}</p>
        <div class="mt-3">${bar(done, items.length, done === items.length ? "bg-emerald-500" : "bg-indigo-500")}</div>
        <details class="mt-3 group">
          <summary class="cursor-pointer list-none text-xs font-medium text-indigo-600 hover:underline">Show ${items.length} items ›</summary>
          <ul class="mt-2 divide-y divide-slate-50 border border-slate-100 rounded-lg overflow-hidden">
            ${items.map((it) => `<li class="flex items-center gap-3 px-3 py-2 hover:bg-slate-50/70">
              ${statusDot(it.id, "w-4 h-4")}
              <a href="#/${routeForItem(it)}" class="flex-1 min-w-0 text-sm ${state.getStatus(it.id) === "completed" ? "text-slate-400" : "text-slate-700"} hover:text-indigo-600 truncate">${esc(it.title)}</a>
            </li>`).join("")}
          </ul>
        </details>
      </div>`;
    }).join("")}
  </div>`;

  document.getElementById("start-date").addEventListener("change", (e) => {
    state.setStartDate(e.target.value ? new Date(e.target.value).toISOString() : null); viewPlan();
  });
  bindStatusToggles(() => viewPlan());
}

// ---------- search ----------

function viewSearch(query) {
  const ql = query.toLowerCase();
  const hits = ALL_ITEMS.filter((it) =>
    it.title.toLowerCase().includes(ql) ||
    (it.module || "").toLowerCase().includes(ql) ||
    (it.tags || []).join(" ").toLowerCase().includes(ql) ||
    (it.pattern || "").toLowerCase().includes(ql)
  ).slice(0, 50);

  app.innerHTML = `
  <div class="fade-in space-y-4 max-w-3xl">
    <h1 class="text-lg font-semibold">Search: “${esc(query)}” <span class="text-sm font-normal text-slate-400">— ${hits.length} result${hits.length === 1 ? "" : "s"}</span></h1>
    ${hits.length === 0
      ? `<p class="text-sm text-slate-400">No matches. Try “cache”, “sharding”, “twitter”, “RAG”…</p>`
      : `<div class="bg-white border border-slate-200 rounded-xl overflow-hidden"><ul class="divide-y divide-slate-50">
          ${hits.map((it) => `<li class="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50/70">
            ${statusDot(it.id)}
            <a href="#/${routeForItem(it)}" class="flex-1 min-w-0 text-sm text-slate-700 hover:text-indigo-600 truncate">${esc(it.title)}</a>
            <span class="text-[11px] text-slate-400 hidden sm:block">${esc(it.type === "problem" ? ((TRACKS.find((tr) => trackItems(tr).includes(it))?.tierLabels || TIER_LABEL)[it.tier]) : it.module)}</span>
          </li>`).join("")}
        </ul></div>`}
  </div>`;
  bindStatusToggles(() => viewSearch(query));
}

// ---------- shared ----------

function bindStatusToggles(rerender) {
  app.querySelectorAll("[data-status-toggle]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      state.cycleStatus(b.dataset.statusToggle);
      renderSidebar(); rerender();
    }));
}

// ---------- router ----------

function route() {
  editor = null; stopTimer();
  const hash = location.hash || "#/dashboard";
  const [, view, arg] = hash.split("/");
  renderSidebar();
  window.scrollTo(0, 0);
  const track = TRACKS.find((tr) => tr.route === view);
  if (track) {
    if (track.items && track.items.some((it) => it.type === "problem")) problemsTrack(track);
    else moduleTrack(track);
    return;
  }
  switch (view) {
    case "lesson": viewLesson(arg); break;
    case "problem": viewProblem(arg); break;
    case "flashcards": viewFlashcards(); break;
    case "cheatsheets": viewCheatsheets(); break;
    case "plan": viewPlan(); break;
    case "search": viewSearch(decodeURIComponent(arg || "")); break;
    default: viewDashboard();
  }
}

window.addEventListener("hashchange", route);

// search box
const searchEl = document.getElementById("search");
let searchTimer = null;
searchEl.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    const v = searchEl.value.trim();
    if (v.length >= 2) location.hash = `#/search/${encodeURIComponent(v)}`;
    else if (location.hash.startsWith("#/search")) location.hash = "#/dashboard";
  }, 250);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) && !document.activeElement.closest(".CodeMirror")) {
    e.preventDefault(); searchEl.focus();
  }
});

document.getElementById("btn-export").addEventListener("click", () => { state.exportJSON(); toast("Progress exported as JSON"); });
document.getElementById("btn-import").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  state.importJSON(f, (err) => { if (err) toast("Import failed: " + err); else { toast("Progress imported ✓"); route(); } });
  e.target.value = "";
});

route();
