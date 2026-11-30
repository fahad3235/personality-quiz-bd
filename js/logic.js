// Personality Quiz BD — js/logic.js
// Pure functions only: no DOM, no localStorage, no Date.now().
// `asof` (YYYY-MM-DD) is injected by the caller so tests are deterministic.
'use strict';
var D = (typeof module !== 'undefined') ? require('./data.js') : window.PQData;
var I = (typeof module !== 'undefined') ? require('./i18n.js') : window.PQI18n;

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBnDigits(value) {
  return String(value).replace(/[0-9]/g, function (d) { return BN_DIGITS[Number(d)]; });
}

function fmtNum(n, lang) {
  const s = String(n);
  return lang === 'bn' ? toBnDigits(s) : s;
}

// answers: array of length 20, values 1..5 or null.
// Returns { raw: {trait: 5..25}, pct: {trait: 0..100} } or null if incomplete.
function scoreAll(answers) {
  if (!Array.isArray(answers) || answers.length !== D.QUESTIONS.length) return null;
  const raw = {};
  D.TRAITS.forEach(function (tr) { raw[tr] = 0; });
  for (let i = 0; i < D.QUESTIONS.length; i++) {
    const a = answers[i];
    if (a === null || a === undefined || a < 1 || a > 5 || Math.floor(a) !== a) return null;
    const q = D.QUESTIONS[i];
    const scored = q[3] ? 6 - a : a;
    raw[q[0]] += scored;
  }
  const pct = {};
  D.TRAITS.forEach(function (tr) {
    pct[tr] = Math.round(((raw[tr] - 5) / 20) * 100);
  });
  return { raw: raw, pct: pct };
}

function bandFor(pct) {
  if (pct < 40) return 'low';
  if (pct < 60) return 'moderate';
  if (pct < 80) return 'high';
  return 'veryHigh';
}

function bandLabel(pct, lang) {
  return I.t(bandFor(pct), lang);
}

// Dominant trait = highest pct; first trait in TRAITS order wins ties.
// 'balanced' when max - min <= 15.
function profileFor(pct) {
  const vals = D.TRAITS.map(function (tr) { return pct[tr]; });
  const max = Math.max.apply(null, vals);
  const min = Math.min.apply(null, vals);
  if (max - min <= 15) return 'balanced';
  for (let i = 0; i < D.TRAITS.length; i++) {
    if (pct[D.TRAITS[i]] === max) return D.TRAITS[i];
  }
  return 'balanced';
}

function topTrait(pct) {
  let best = D.TRAITS[0];
  D.TRAITS.forEach(function (tr) {
    if (pct[tr] > pct[best]) best = tr;
  });
  return best;
}

function isValidDateStr(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const parts = s.split('-').map(Number);
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return d.getUTCFullYear() === parts[0] && d.getUTCMonth() === parts[1] - 1 && d.getUTCDate() === parts[2];
}

function todayStr(asof) {
  if (asof && isValidDateStr(asof)) return asof;
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function uid() {
  return 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

// Build a history entry from a completed answers array.
function makeResult(answers, dateStr) {
  const scored = scoreAll(answers);
  if (!scored) return null;
  return {
    id: uid(),
    date: dateStr,
    answers: answers.slice(),
    pct: scored.pct,
    raw: scored.raw,
    profile: profileFor(scored.pct),
  };
}

function validateHistoryEntry(e) {
  if (!e || typeof e !== 'object') return false;
  if (typeof e.id !== 'string' || !e.id) return false;
  if (!isValidDateStr(e.date)) return false;
  if (!Array.isArray(e.answers) || e.answers.length !== D.QUESTIONS.length) return false;
  if (!e.answers.every(function (a) { return a >= 1 && a <= 5 && Math.floor(a) === a; })) return false;
  if (!e.pct || !e.raw) return false;
  const scored = scoreAll(e.answers);
  if (!scored) return false;
  const ok = D.TRAITS.every(function (tr) {
    return e.pct[tr] === scored.pct[tr] && e.raw[tr] === scored.raw[tr];
  });
  if (!ok) return false;
  if (e.profile !== profileFor(scored.pct)) return false;
  return true;
}

// Strict import validation: { v: 1, lang, history: [...] }
function validateImport(obj) {
  if (!obj || typeof obj !== 'object' || obj.v !== 1) return false;
  if (obj.lang !== undefined && obj.lang !== 'en' && obj.lang !== 'bn') return false;
  if (!Array.isArray(obj.history)) return false;
  if (obj.history.length > 200) return false;
  const ids = new Set();
  for (let i = 0; i < obj.history.length; i++) {
    if (!validateHistoryEntry(obj.history[i])) return false;
    if (ids.has(obj.history[i].id)) return false;
    ids.add(obj.history[i].id);
  }
  return true;
}

function emptyState() {
  return { v: 1, lang: 'en', history: [] };
}

if (typeof module !== 'undefined') {
  module.exports = {
    toBnDigits: toBnDigits,
    fmtNum: fmtNum,
    scoreAll: scoreAll,
    bandFor: bandFor,
    bandLabel: bandLabel,
    profileFor: profileFor,
    topTrait: topTrait,
    isValidDateStr: isValidDateStr,
    todayStr: todayStr,
    makeResult: makeResult,
    validateHistoryEntry: validateHistoryEntry,
    validateImport: validateImport,
    emptyState: emptyState,
  };
} else if (typeof window !== 'undefined') {
  window.PQLogic = {
    toBnDigits: toBnDigits,
    fmtNum: fmtNum,
    scoreAll: scoreAll,
    bandFor: bandFor,
    bandLabel: bandLabel,
    profileFor: profileFor,
    topTrait: topTrait,
    isValidDateStr: isValidDateStr,
    todayStr: todayStr,
    makeResult: makeResult,
    validateHistoryEntry: validateHistoryEntry,
    validateImport: validateImport,
    emptyState: emptyState,
  };
}
