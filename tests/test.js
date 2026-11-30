// Personality Quiz BD — Node unit tests for js/logic.js + js/data.js + js/i18n.js.
// Run from the project root:  node tests/test.js
// Exits non-zero if any check fails.
'use strict';
const L = require('../js/logic.js');
const D = require('../js/data.js');
const I = require('../js/i18n.js');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

function all(n, v) { return new Array(n).fill(v); }

// ---- question bank ----
check('20 questions', D.QUESTIONS.length === 20);
check('5 per trait', D.TRAITS.every(function (tr) {
  return D.QUESTIONS.filter(function (q) { return q[0] === tr; }).length === 5;
}));
check('4 traits', D.TRAITS.length === 4);
check('exactly 4 reverse items', D.QUESTIONS.filter(function (q) { return q[3]; }).length === 4);
check('one reverse per trait', D.TRAITS.every(function (tr) {
  return D.QUESTIONS.filter(function (q) { return q[0] === tr && q[3]; }).length === 1;
}));
check('every question has EN + BN text', D.QUESTIONS.every(function (q) {
  return typeof q[1] === 'string' && q[1].length > 10 && typeof q[2] === 'string' && q[2].length > 5;
}));
check('5 likert labels', D.LIKERT.length === 6 && D.LIKERT[1].en === 'Strongly disagree' && D.LIKERT[5].en === 'Strongly agree');
check('all profiles exist (4 traits + balanced)', ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'balanced'].every(function (k) {
  return D.PROFILES[k] && D.PROFILES[k].en && D.PROFILES[k].bn && D.PROFILES[k].strengthsEn.length === 3 && D.PROFILES[k].growthEn.length === 2;
}));
check('trait meta has desc both langs', D.TRAITS.every(function (tr) {
  return D.TRAIT_META[tr].en && D.TRAIT_META[tr].bn && D.TRAIT_META[tr].descEn && D.TRAIT_META[tr].descBn;
}));

// ---- scoring ----
check('all 5s -> 80 everywhere (reverse items cap each trait at 21/25)', (function () {
  const s = L.scoreAll(all(20, 5));
  return s.pct.openness === 80 && s.pct.conscientiousness === 80 && s.pct.extraversion === 80 && s.pct.agreeableness === 80;
})());
check('max answers (5 normal, 1 reverse) -> 100 everywhere', (function () {
  const a = D.QUESTIONS.map(function (q) { return q[3] ? 1 : 5; });
  const s = L.scoreAll(a);
  return s.pct.openness === 100 && s.pct.agreeableness === 100;
})());
check('all 1s -> 20 everywhere (reverse items lift each trait to 9/25)', (function () {
  const s = L.scoreAll(all(20, 1));
  return s.pct.openness === 20 && s.pct.agreeableness === 20;
})());
check('min answers (1 normal, 5 reverse) -> 0 everywhere', (function () {
  const a = D.QUESTIONS.map(function (q) { return q[3] ? 5 : 1; });
  const s = L.scoreAll(a);
  return s.pct.openness === 0 && s.pct.agreeableness === 0;
})());
check('all 3s -> 50 everywhere', (function () {
  const s = L.scoreAll(all(20, 3));
  return s.pct.openness === 50 && s.pct.conscientiousness === 50;
})());
check('reverse item scored 6-x (all 5s openness raw 21 -> pct 80)', (function () {
  // openness items are indices 0..4; Q4 (index 3) is reverse.
  // all 5s: raw = 5+5+5+(6-5)+5 = 21 -> pct 80. Check that.
  const s = L.scoreAll(all(20, 5));
  return s.raw.openness === 21 && s.pct.openness === 80;
})());
check('reverse item: all 1s openness raw = 1+1+1+(6-1)+1 = 9 -> pct 20', (function () {
  const s = L.scoreAll(all(20, 1));
  return s.raw.openness === 9 && s.pct.openness === 20;
})());
check('mixed answers: openness 5,5,5,1,5 -> raw 5+5+5+5+5=25 -> 100', (function () {
  const a = all(20, 3);
  a[0] = 5; a[1] = 5; a[2] = 5; a[3] = 1; a[4] = 5; // reverse Q4=1 scores 5
  const s = L.scoreAll(a);
  return s.raw.openness === 25 && s.pct.openness === 100;
})());
check('incomplete (null) -> null', L.scoreAll(all(20, 3).map(function (v, i) { return i === 0 ? null : v; })) === null);
check('out of range 0 -> null', L.scoreAll(all(20, 3).map(function (v, i) { return i === 0 ? 0 : v; })) === null);
check('out of range 6 -> null', L.scoreAll(all(20, 3).map(function (v, i) { return i === 0 ? 6 : v; })) === null);
check('non-integer 3.5 -> null', L.scoreAll(all(20, 3).map(function (v, i) { return i === 0 ? 3.5 : v; })) === null);
check('wrong length -> null', L.scoreAll(all(19, 3)) === null);
check('raw bounds 5..25', (function () {
  const s = L.scoreAll(all(20, 4));
  return D.TRAITS.every(function (tr) { return s.raw[tr] >= 5 && s.raw[tr] <= 25; });
})());

// ---- bands ----
check('band 0 low', L.bandFor(0) === 'low');
check('band 39 low', L.bandFor(39) === 'low');
check('band 40 moderate', L.bandFor(40) === 'moderate');
check('band 59 moderate', L.bandFor(59) === 'moderate');
check('band 60 high', L.bandFor(60) === 'high');
check('band 79 high', L.bandFor(79) === 'high');
check('band 80 veryHigh', L.bandFor(80) === 'veryHigh');
check('band 100 veryHigh', L.bandFor(100) === 'veryHigh');
check('bandLabel bn for 85', L.bandLabel(85, 'bn') === 'খুব বেশি');
check('bandLabel en for 30', L.bandLabel(30, 'en') === 'Low');

// ---- profiles ----
check('all equal -> balanced', L.profileFor({ openness: 50, conscientiousness: 50, extraversion: 50, agreeableness: 50 }) === 'balanced');
check('spread <=15 -> balanced', L.profileFor({ openness: 60, conscientiousness: 55, extraversion: 50, agreeableness: 45 }) === 'balanced');
check('spread 16 -> dominant', L.profileFor({ openness: 61, conscientiousness: 55, extraversion: 50, agreeableness: 45 }) === 'openness');
check('clear openness dominant', L.profileFor({ openness: 90, conscientiousness: 40, extraversion: 30, agreeableness: 50 }) === 'openness');
check('clear agreeableness dominant', L.profileFor({ openness: 20, conscientiousness: 30, extraversion: 25, agreeableness: 85 }) === 'agreeableness');
check('tie breaks to first trait in order', L.profileFor({ openness: 80, conscientiousness: 80, extraversion: 40, agreeableness: 40 }) === 'openness');
check('topTrait picks max', L.topTrait({ openness: 20, conscientiousness: 90, extraversion: 40, agreeableness: 40 }) === 'conscientiousness');

// ---- dates ----
check('valid date accepted', L.isValidDateStr('2026-11-30'));
check('2026-02-30 rejected', !L.isValidDateStr('2026-02-30'));
check('2028-02-29 accepted (leap)', L.isValidDateStr('2028-02-29'));
check('2026-02-29 rejected (not leap)', !L.isValidDateStr('2026-02-29'));
check('garbage rejected', !L.isValidDateStr('not-a-date'));
check('todayStr honours asof', L.todayStr('2026-11-30') === '2026-11-30');

// ---- digits ----
check('toBnDigits 123', L.toBnDigits('123') === '১২৩');
check('toBnDigits 2026-11-30', L.toBnDigits('2026-11-30') === '২০২৬-১১-৩০');
check('fmtNum en unchanged', L.fmtNum(42, 'en') === '42');
check('fmtNum bn', L.fmtNum(42, 'bn') === '৪২');

// ---- makeResult / validation ----
check('makeResult all-5s -> every trait 80, balanced (spread 0)', (function () {
  const r = L.makeResult(all(20, 5), '2026-11-30');
  return r && r.date === '2026-11-30' && r.pct.openness === 80 && r.pct.conscientiousness === 80 &&
    r.pct.extraversion === 80 && r.pct.agreeableness === 80 && r.profile === 'balanced';
})());
check('makeResult all-3s balanced', (function () {
  const r = L.makeResult(all(20, 3), '2026-11-30');
  return r && r.profile === 'balanced' && r.pct.openness === 50;
})());
check('makeResult incomplete -> null', L.makeResult(all(20, null), '2026-11-30') === null);
check('validateHistoryEntry round-trip ok', (function () {
  const r = L.makeResult(all(20, 4), '2026-11-30');
  return L.validateHistoryEntry(r);
})());
check('validateHistoryEntry bad date rejected', (function () {
  const r = L.makeResult(all(20, 4), '2026-11-30');
  r.date = '2026-13-01';
  return !L.validateHistoryEntry(r);
})());
check('validateHistoryEntry tampered pct rejected', (function () {
  const r = L.makeResult(all(20, 4), '2026-11-30');
  r.pct.openness = 99;
  return !L.validateHistoryEntry(r);
})());
check('validateHistoryEntry tampered profile rejected', (function () {
  const r = L.makeResult(all(20, 4), '2026-11-30');
  r.profile = 'openness';
  return !L.validateHistoryEntry(r);
})());
check('validateImport good', (function () {
  const r = L.makeResult(all(20, 4), '2026-11-30');
  return L.validateImport({ v: 1, lang: 'en', history: [r] });
})());
check('validateImport empty history ok', L.validateImport({ v: 1, lang: 'bn', history: [] }));
check('validateImport wrong version rejected', !L.validateImport({ v: 9, history: [] }));
check('validateImport bad lang rejected', !L.validateImport({ v: 1, lang: 'fr', history: [] }));
check('validateImport non-array history rejected', !L.validateImport({ v: 1, history: {} }));
check('validateImport bad entry rejected', !L.validateImport({ v: 1, history: [{ id: 'x' }] }));
check('validateImport duplicate ids rejected', (function () {
  const r = L.makeResult(all(20, 4), '2026-11-30');
  return !L.validateImport({ v: 1, history: [r, r] });
})());
check('emptyState shape', (function () {
  const s = L.emptyState();
  return s.v === 1 && s.lang === 'en' && Array.isArray(s.history) && s.history.length === 0;
})());

// ---- i18n coverage ----
const USED_KEYS = ['tagline', 'disclaimer', 'tabQuiz', 'tabResults', 'tabHistory', 'tabData',
  'introTitle', 'intro1', 'intro2', 'intro3', 'startBtn', 'resumeBtn', 'answeredOf',
  'questionOf', 'of', 'answerRequired', 'prevBtn', 'nextBtn', 'seeResultsBtn',
  'restartBtn', 'yourProfile', 'yourTraits', 'strengths', 'growth', 'copyBtn',
  'copiedMsg', 'copyFailMsg', 'noResultYet', 'takeQuizBtn', 'savedOn', 'topTrait',
  'historyEmpty', 'compareTitle', 'compareEmpty', 'latest', 'previous', 'change',
  'deleteBtn', 'confirmDelete', 'exportBtn', 'exportMsg', 'importLabel', 'importOk',
  'importBad', 'eraseTitle', 'eraseHint', 'eraseBtn', 'eraseDone', 'eraseWrong',
  'aboutTitle', 'aboutBody', 'low', 'moderate', 'high', 'veryHigh', 'langBtn',
  'quizDone', 'retakeNote', 'viewResultsBtn'];
check('all used i18n keys exist in EN + BN', USED_KEYS.every(function (k) {
  return I.STRINGS[k] && typeof I.STRINGS[k].en === 'string' && I.STRINGS[k].en.length > 0 &&
    typeof I.STRINGS[k].bn === 'string' && I.STRINGS[k].bn.length > 0;
}));
check('t() falls back to en', I.t('low', 'xx') === 'Low');
check('t() unknown key returns key', I.t('no-such-key', 'en') === 'no-such-key');

console.log('\nunit: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
