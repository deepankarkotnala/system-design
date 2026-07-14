// Progress store: localStorage-backed, with JSON export/import.
// Tracks lesson/problem status, practice-mode answers, notes, and flashcard review state.

const KEY = "sysdesign-portal-progress-v1";

let store = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && data.version === 1) return normalize(data);
    }
  } catch (e) {
    console.warn("Could not load progress:", e);
  }
  return { version: 1, startDate: null, lastUpdated: null, items: {}, practice: {}, cards: {} };
}

function normalize(d) {
  d.items = d.items || {};
  d.practice = d.practice || {};
  d.cards = d.cards || {};
  return d;
}

function persist() {
  store.lastUpdated = new Date().toISOString();
  localStorage.setItem(KEY, JSON.stringify(store));
}

function entry(id) {
  const k = String(id);
  if (!store.items[k]) store.items[k] = { status: "todo" };
  return store.items[k];
}

// ---- lesson / problem status ----

export function getStatus(id) {
  return store.items[String(id)]?.status || "todo";
}

export function setStatus(id, status) {
  const e = entry(id);
  e.status = status;
  if (status === "completed") e.completedAt = new Date().toISOString();
  else delete e.completedAt;
  persist();
}

export function cycleStatus(id) {
  const order = ["todo", "in-progress", "completed"];
  const next = order[(order.indexOf(getStatus(id)) + 1) % order.length];
  setStatus(id, next);
  return next;
}

export function completedAt(id) {
  return store.items[String(id)]?.completedAt || null;
}

// ---- quiz scores ----

export function saveQuiz(id, score, total) {
  entry(id).quiz = { score, total, at: new Date().toISOString() };
  persist();
}
export function getQuiz(id) {
  return store.items[String(id)]?.quiz || null;
}

// ---- practice mode (HLD framework answers) ----

export function getPractice(problemId) {
  return store.practice[String(problemId)] || { requirements: "", estimation: "", design: "", deepdives: "" };
}
export function savePractice(problemId, data) {
  store.practice[String(problemId)] = { ...getPractice(problemId), ...data, at: new Date().toISOString() };
  persist();
}

// ---- notes ----

export function getNotes(id) {
  return store.items[String(id)]?.notes || "";
}
export function saveNotes(id, text) {
  entry(id).notes = text;
  persist();
}

// ---- code (python snippets) ----

export function getCode(id) {
  return store.items[String(id)]?.code ?? null;
}
export function saveCode(id, text) {
  entry(id).code = text;
  persist();
}

// ---- flashcards (lightweight spaced repetition) ----

export function getCard(cardId) {
  return store.cards[String(cardId)] || { box: 0, due: 0, seen: 0 };
}
export function reviewCard(cardId, grade) {
  // grade: "again" | "good" | "easy"  -> Leitner-style box movement
  const c = getCard(cardId);
  if (grade === "again") c.box = 0;
  else if (grade === "good") c.box = Math.min(c.box + 1, 4);
  else c.box = Math.min(c.box + 2, 5);
  const days = [0, 1, 3, 7, 16, 35][c.box];
  c.due = Date.now() + days * 86400000;
  c.seen = (c.seen || 0) + 1;
  store.cards[String(cardId)] = c;
  persist();
}
export function cardsDue(allCardIds) {
  const now = Date.now();
  return allCardIds.filter((id) => getCard(id).due <= now);
}

// ---- study plan start date ----

export function getStartDate() {
  return store.startDate;
}
export function setStartDate(iso) {
  store.startDate = iso;
  persist();
}

// ---- aggregate stats ----

export function recentCompletions(items, n = 10) {
  return items
    .map((it) => ({ it, at: completedAt(it.id) }))
    .filter((x) => x.at)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, n);
}

export function streakDays(items) {
  const days = new Set(
    items.map((it) => completedAt(it.id)).filter(Boolean).map((iso) => iso.slice(0, 10))
  );
  let streak = 0;
  const d = new Date();
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// ---- export / import ----

export function exportJSON() {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `sysdesign-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function importJSON(file, onDone) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || data.version !== 1) throw new Error("Not a valid System Design portal progress file.");
      store = normalize(data);
      persist();
      onDone(null);
    } catch (e) {
      onDone(e.message || String(e));
    }
  };
  reader.onerror = () => onDone("Could not read file.");
  reader.readAsText(file);
}
