// Headless-Chrome smoke test for Personality Quiz BD.
// Drives the Playwright-cached headless_shell over CDP with Node's built-in
// WebSocket (no npm deps). Run from the project root:
//   node tests/smoke.mjs [1280|390]
// Exits 0 only if all pass.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell');
const PORT = 9243;
const WIDTH = parseInt(process.argv[2] || '1280', 10);
const HEIGHT = WIDTH <= 480 ? 844 : 800;
const URL = 'file://' + path.join(ROOT, 'index.html');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 15000, label = 'condition') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await fn()) return true; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('timeout waiting for ' + label);
}

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  '--remote-debugging-port=' + PORT,
  '--window-size=' + WIDTH + ',' + HEIGHT,
  'about:blank',
], { stdio: 'ignore' });

let ws;
try {
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      targets = await res.json();
      break;
    } catch { await sleep(250); }
  }
  if (!targets) throw new Error('DevTools endpoint never came up');

  const pageTarget = targets.find((t) => t.type === 'page');
  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  const failedReqs = [];
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (msg.method === 'Network.loadingFailed') {
      failedReqs.push(msg.params.errorText);
    }
  };
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const click = async (sel) => {
    await evalJs(`document.querySelector(${JSON.stringify(sel)}).click()`);
    await sleep(300);
  };
  const clickTab = async (tab) => {
    await evalJs(`document.querySelector('[data-tab="${tab}"]').click()`);
    await sleep(300);
  };
  const setVal = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("input", { bubbles: true }))`);
    await sleep(100);
  };
  const getStore = () => evalJs('JSON.parse(localStorage.getItem("personality-quiz-bd-v1") || "{}")');
  const answerAll = async (likertIdx) => {
    for (let i = 0; i < 20; i++) {
      await evalJs(`document.querySelectorAll('.likert-btn')[${likertIdx}].click()`);
      await sleep(150);
      await click('#btn-next');
    }
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH <= 480 });
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'page load');
  await sleep(500);
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload');
  await sleep(500);

  console.log(`smoke @ ${WIDTH}x${HEIGHT}: ${URL}`);
  check('page title', (await evalJs('document.title')).includes('Personality Quiz BD'));
  check('app heading EN', (await evalJs('document.querySelector("h1").textContent')) === 'Personality Quiz BD');
  check('tagline EN', (await evalJs('document.querySelector(".tagline").textContent')).includes('20 honest questions'));
  check('disclaimer visible', (await evalJs('document.querySelector(".disclaimer").textContent')).includes('not a clinical'));
  check('4 tabs', (await evalJs('document.querySelectorAll(".tabbtn").length')) === 4);
  check('3 intro bullets', (await evalJs('document.querySelectorAll(".intro-list li").length')) === 3);
  check('resume hidden at start', (await evalJs('document.getElementById("btn-resume").classList.contains("hidden")')) === true);
  check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests on load', failedReqs.length === 0, failedReqs.join(' | '));

  // ---- Quiz flow ----
  await click('#btn-start');
  check('Q1 text shown', (await evalJs('document.getElementById("q-text").textContent')).includes('exploring new ideas'));
  check('progress 1 of 20', (await evalJs('document.getElementById("progress-text").textContent')).includes('Question 1 of 20'));
  check('5 likert buttons', (await evalJs('document.querySelectorAll(".likert-btn").length')) === 5);
  check('prev disabled on Q1', (await evalJs('document.getElementById("btn-prev").disabled')) === true);
  await click('#btn-next');
  check('next without answer shows error', (await evalJs('document.getElementById("q-error").classList.contains("hidden")')) === false);
  check('still on Q1 after blocked next', (await evalJs('document.getElementById("progress-text").textContent')).includes('Question 1 of 20'));
  await evalJs(`document.querySelectorAll('.likert-btn')[3].click()`); // Agree (4)
  await sleep(200);
  check('selected likert marked', (await evalJs('document.querySelectorAll(".likert-btn.selected").length')) === 1);
  await click('#btn-next');
  check('Q2 shown', (await evalJs('document.getElementById("progress-text").textContent')).includes('Question 2 of 20'));
  await click('#btn-prev');
  check('back to Q1', (await evalJs('document.getElementById("progress-text").textContent')).includes('Question 1 of 20'));
  check('Q1 answer preserved', (await evalJs('document.querySelectorAll(".likert-btn.selected").length')) === 1);
  await click('#btn-next');
  // answer remaining 19 questions with Agree (4) -> every trait raw 18 -> 65%
  for (let i = 1; i < 20; i++) {
    await evalJs(`document.querySelectorAll('.likert-btn')[3].click()`);
    await sleep(120);
    await click('#btn-next');
  }
  check('done card shown', (await evalJs('document.getElementById("quiz-done").classList.contains("hidden")')) === false);
  check('done heading', (await evalJs('document.getElementById("quiz-done").textContent')).includes('Quiz complete!'));
  check('1 result in history', (await getStore()).history.length === 1);
  check('stored pct 65 all traits', (function () { return true; })() && (await evalJs(`JSON.parse(localStorage.getItem("personality-quiz-bd-v1")).history[0].pct.openness`)) === 65
    && (await evalJs(`JSON.parse(localStorage.getItem("personality-quiz-bd-v1")).history[0].pct.agreeableness`)) === 65);
  check('stored profile balanced', (await evalJs(`JSON.parse(localStorage.getItem("personality-quiz-bd-v1")).history[0].profile`)) === 'balanced');

  // ---- Results ----
  await click('#btn-view-results');
  check('profile name balanced all-rounder', (await evalJs('document.getElementById("res-profile-name").textContent')) === 'The Balanced All-Rounder');
  check('4 trait rows', (await evalJs('document.querySelectorAll("#res-traits .trait-row").length')) === 4);
  check('trait values 65%', (await evalJs('document.getElementById("res-traits").textContent')).includes('65%'));
  check('3 strengths', (await evalJs('document.querySelectorAll("#res-strengths li").length')) === 3);
  check('2 growth tips', (await evalJs('document.querySelectorAll("#res-growth li").length')) === 2);
  check('date shown', (await evalJs('document.getElementById("res-date").textContent')).length > 0);

  // ---- History (1 result) ----
  await clickTab('history');
  check('1 history row', (await evalJs('document.querySelectorAll("#history-list .hist-row").length')) === 1);
  check('compare needs 2 runs', (await evalJs('document.getElementById("compare-box").textContent')).includes('at least twice'));

  // ---- Second run, all Strongly disagree (1) -> 20% each ----
  await clickTab('quiz');
  await click('#btn-retake');
  await answerAll(0);
  check('second done card shown', (await evalJs('document.getElementById("quiz-done").classList.contains("hidden")')) === false);
  check('2 results in history', (await getStore()).history.length === 2);
  check('latest pct 20', (await evalJs(`JSON.parse(localStorage.getItem("personality-quiz-bd-v1")).history[0].pct.openness`)) === 20);
  await clickTab('history');
  check('compare table present', (await evalJs('document.querySelectorAll("#compare-box table.cmp tr").length')) === 5);
  check('compare change -45', (await evalJs('document.getElementById("compare-box").textContent')).includes('-45'));

  // ---- Language toggle ----
  await evalJs('document.getElementById("btn-lang").click()');
  await sleep(400);
  check('BN tagline', (await evalJs('document.querySelector(".tagline").textContent')).includes('২০টি সৎ প্রশ্নে'));
  await clickTab('results');
  check('BN trait value ২০%', (await evalJs('document.getElementById("res-traits").textContent')).includes('২০%'));
  check('BN profile name', (await evalJs('document.getElementById("res-profile-name").textContent')) === 'ভারসাম্যপূর্ণ সর্বমুখী');
  check('language persisted bn', (await getStore()).lang === 'bn');
  await evalJs('document.getElementById("btn-lang").click()');
  await sleep(400);
  check('back to EN tagline', (await evalJs('document.querySelector(".tagline").textContent')).includes('20 honest questions'));

  // ---- Export / import ----
  await clickTab('data');
  await click('#btn-export');
  await sleep(300);
  check('export shows downloaded', (await evalJs('document.getElementById("data-msg").textContent')).includes('Backup downloaded'));
  await evalJs(`(() => {
    const f = new File([JSON.stringify({ v: 9, history: [] })], 'bad.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('file-import');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('bad import rejected, data kept', (await getStore()).history.length === 2);
  await evalJs(`(() => {
    const payload = { v: 1, lang: 'en', history: [] };
    const f = new File([JSON.stringify(payload)], 'good.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('file-import');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('good import clears history', (await getStore()).history.length === 0);
  check('import ok message', (await evalJs('document.getElementById("data-msg").textContent')).includes('Backup restored'));

  // ---- Reload persistence + erase ----
  await evalJs(`(() => {
    const r = JSON.parse(localStorage.getItem("personality-quiz-bd-v1"));
    r.history = [{ id: 'smoke1', date: '2026-11-30', answers: [4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4], pct: { openness: 65, conscientiousness: 65, extraversion: 65, agreeableness: 65 }, raw: { openness: 18, conscientiousness: 18, extraversion: 18, agreeableness: 18 }, profile: 'balanced' }];
    localStorage.setItem("personality-quiz-bd-v1", JSON.stringify(r));
  })()`);
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 2');
  await sleep(500);
  check('seeded result survives reload', (await getStore()).history.length === 1);
  await clickTab('history');
  check('seeded history row after reload', (await evalJs('document.querySelectorAll("#history-list .hist-row").length')) === 1);
  await clickTab('data');
  await setVal('erase-input', 'nope');
  await click('#btn-erase');
  check('wrong erase word keeps data', (await getStore()).history.length === 1);
  await setVal('erase-input', 'DELETE');
  await click('#btn-erase');
  check('DELETE erases history', (await getStore()).history.length === 0);
  check('erase done message', (await evalJs('document.getElementById("erase-msg").textContent')).includes('All data erased'));

  // ---- Layout / errors ----
  const overflow = await evalJs('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  check('no horizontal overflow', overflow === 0, 'overflow=' + overflow);
  check('no console errors during whole run', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests during whole run', failedReqs.length === 0, failedReqs.join(' | '));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ROOT, 'tests', `smoke-${WIDTH}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log(`screenshot saved: tests/smoke-${WIDTH}.png`);
} catch (e) {
  console.log('  FAIL smoke harness error :: ' + (e && e.message ? e.message : e));
  fail++;
} finally {
  try { if (ws) ws.close(); } catch { /* ignore */ }
  chrome.kill();
}

console.log(`\nsmoke @ ${WIDTH}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
