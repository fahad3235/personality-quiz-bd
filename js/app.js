// Personality Quiz BD — js/app.js
// DOM wiring + persistence. All scoring/validation lives in js/logic.js.
(function () {
  'use strict';
  var STORE_KEY = 'personality-quiz-bd-v1';
  var L = window.PQLogic;
  var D = window.PQData;
  var I18N = window.PQI18n;

  var state = load();
  var answers = new Array(D.QUESTIONS.length).fill(null); // current attempt
  var currentQ = 0;
  var started = false;
  var latestResult = null; // result object shown on Results tab

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return L.emptyState();
      var obj = JSON.parse(raw);
      if (!L.validateImport(obj)) return L.emptyState();
      return obj;
    } catch (e) { return L.emptyState(); }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  }
  function lang() { return state.lang || 'en'; }
  function t(key) { return I18N.t(key, lang()); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function $(id) { return document.getElementById(id); }
  function fmtDate(iso) {
    // Display YYYY-MM-DD as given (no timezone shift), digits per language.
    return lang() === 'bn' ? L.toBnDigits(iso) : iso;
  }

  // ---------- i18n rendering ----------
  function renderStatic() {
    document.documentElement.lang = lang() === 'bn' ? 'bn' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    $('btn-lang').textContent = lang() === 'bn' ? 'English' : 'বাংলা';
    renderIntro();
    renderResults();
    renderHistory();
  }

  // ---------- tabs ----------
  function showTab(name) {
    document.querySelectorAll('.tabbtn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === name);
    });
    document.querySelectorAll('.tab').forEach(function (s) {
      s.classList.toggle('active', s.id === 'tab-' + name);
    });
    if (name === 'results') renderResults();
    if (name === 'history') renderHistory();
  }
  document.querySelectorAll('.tabbtn').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); });
  });

  // ---------- quiz ----------
  function answeredCount() {
    return answers.filter(function (a) { return a !== null; }).length;
  }
  function renderIntro() {
    var n = answeredCount();
    var note = '';
    if (n > 0 && n < D.QUESTIONS.length) {
      note = L.fmtNum(n, lang()) + ' / ' + L.fmtNum(D.QUESTIONS.length, lang()) + ' ' + t('answeredOf');
      $('btn-resume').classList.remove('hidden');
    } else {
      $('btn-resume').classList.add('hidden');
    }
    $('quiz-progress-note').textContent = note;
  }
  function startQuiz(fresh) {
    if (fresh) {
      answers = new Array(D.QUESTIONS.length).fill(null);
      currentQ = 0;
    } else if (answeredCount() === 0) {
      currentQ = 0;
    } else {
      // resume at first unanswered question
      var first = answers.indexOf(null);
      currentQ = first === -1 ? D.QUESTIONS.length - 1 : first;
    }
    started = true;
    $('quiz-intro').classList.add('hidden');
    $('quiz-done').classList.add('hidden');
    $('quiz-box').classList.remove('hidden');
    renderQuestion();
  }
  function renderQuestion() {
    var q = D.QUESTIONS[currentQ];
    $('q-text').textContent = q[lang() === 'bn' ? 2 : 1];
    $('progress-fill').style.width = ((currentQ) / D.QUESTIONS.length * 100) + '%';
    $('progress-text').textContent = t('questionOf') + ' ' + L.fmtNum(currentQ + 1, lang()) + ' ' + t('of') + ' ' + L.fmtNum(D.QUESTIONS.length, lang());
    $('q-error').classList.add('hidden');
    var box = $('q-options');
    box.innerHTML = '';
    for (var v = 1; v <= 5; v++) {
      (function (val) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'likert-btn' + (answers[currentQ] === val ? ' selected' : '');
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', answers[currentQ] === val ? 'true' : 'false');
        btn.textContent = D.LIKERT[val][lang()];
        btn.addEventListener('click', function () {
          answers[currentQ] = val;
          renderQuestion();
        });
        box.appendChild(btn);
      })(v);
    }
    $('btn-prev').disabled = currentQ === 0;
    $('btn-next').textContent = currentQ === D.QUESTIONS.length - 1 ? t('seeResultsBtn') : t('nextBtn');
  }
  function nextQuestion() {
    if (answers[currentQ] === null) {
      $('q-error').classList.remove('hidden');
      return;
    }
    if (currentQ === D.QUESTIONS.length - 1) {
      finishQuiz();
      return;
    }
    currentQ++;
    renderQuestion();
  }
  function finishQuiz() {
    var result = L.makeResult(answers, L.todayStr());
    if (!result) return;
    state.history.unshift(result);
    if (state.history.length > 200) state.history.length = 200;
    latestResult = result;
    save();
    started = false;
    $('quiz-box').classList.add('hidden');
    $('quiz-done').classList.remove('hidden');
    renderIntro();
    renderResults();
  }

  $('btn-start').addEventListener('click', function () { startQuiz(true); });
  $('btn-resume').addEventListener('click', function () { startQuiz(false); });
  $('btn-prev').addEventListener('click', function () {
    if (currentQ > 0) { currentQ--; renderQuestion(); }
  });
  $('btn-next').addEventListener('click', nextQuestion);
  $('btn-view-results').addEventListener('click', function () { showTab('results'); });
  $('btn-retake').addEventListener('click', function () { startQuiz(true); });
  $('btn-retake2').addEventListener('click', function () { showTab('quiz'); startQuiz(true); });
  $('btn-take-quiz').addEventListener('click', function () { showTab('quiz'); startQuiz(true); });

  // ---------- results ----------
  function traitBarHTML(tr, pct) {
    var meta = D.TRAIT_META[tr];
    var label = meta[lang()];
    var band = L.bandLabel(pct, lang());
    return '<div class="trait-row">' +
      '<div class="trait-head"><span class="trait-name">' + esc(label) + '</span>' +
      '<span class="trait-val">' + L.fmtNum(pct, lang()) + '% · ' + esc(band) + '</span></div>' +
      '<div class="trait-bar"><div class="trait-fill trait-' + tr + '" style="width:' + pct + '%"></div></div>' +
      '<p class="muted trait-desc">' + esc(meta[lang() === 'bn' ? 'descBn' : 'descEn']) + '</p>' +
      '</div>';
  }
  function renderResults() {
    var result = latestResult || (state.history.length ? state.history[0] : null);
    if (!result) {
      $('results-empty').classList.remove('hidden');
      $('results-body').classList.add('hidden');
      return;
    }
    latestResult = result;
    $('results-empty').classList.add('hidden');
    $('results-body').classList.remove('hidden');
    var prof = D.PROFILES[result.profile];
    $('res-profile-name').textContent = prof[lang()];
    $('res-profile-blurb').textContent = prof[lang() === 'bn' ? 'blurbBn' : 'blurbEn'];
    $('res-date').textContent = fmtDate(result.date);
    var html = '';
    D.TRAITS.forEach(function (tr) { html += traitBarHTML(tr, result.pct[tr]); });
    $('res-traits').innerHTML = html;
    var sHtml = '', gHtml = '';
    prof[lang() === 'bn' ? 'strengthsBn' : 'strengthsEn'].forEach(function (s) { sHtml += '<li>' + esc(s) + '</li>'; });
    prof[lang() === 'bn' ? 'growthBn' : 'growthEn'].forEach(function (s) { gHtml += '<li>' + esc(s) + '</li>'; });
    $('res-strengths').innerHTML = sHtml;
    $('res-growth').innerHTML = gHtml;
    $('copy-msg').textContent = '';
  }
  function resultText(result) {
    var prof = D.PROFILES[result.profile];
    var lines = ['Personality Quiz BD — ' + prof.en];
    D.TRAITS.forEach(function (tr) {
      lines.push(D.TRAIT_META[tr].en + ': ' + result.pct[tr] + '% (' + L.bandLabel(result.pct[tr], 'en') + ')');
    });
    lines.push('Top trait: ' + D.TRAIT_META[L.topTrait(result.pct)].en);
    lines.push('Taken: ' + result.date);
    return lines.join('\n');
  }
  $('btn-copy').addEventListener('click', function () {
    var result = latestResult || (state.history.length ? state.history[0] : null);
    if (!result) return;
    var text = resultText(result);
    function done(ok) {
      $('copy-msg').textContent = ok ? t('copiedMsg') : t('copyFailMsg');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else { done(false); }
  });

  // ---------- history ----------
  function renderHistory() {
    var list = $('history-list');
    var h = state.history;
    $('history-empty').classList.toggle('hidden', h.length > 0);
    var html = '';
    h.forEach(function (r) {
      var prof = D.PROFILES[r.profile];
      html += '<div class="hist-row">' +
        '<div><strong>' + esc(prof[lang()]) + '</strong> · ' + esc(fmtDate(r.date)) + '<br>' +
        '<span class="muted">' + esc(t('topTrait')) + ': ' + esc(D.TRAIT_META[L.topTrait(r.pct)][lang()]) +
        ' · ' + D.TRAITS.map(function (tr) { return esc(D.TRAIT_META[tr][lang()].slice(0, 3)) + ' ' + L.fmtNum(r.pct[tr], lang()) + '%'; }).join(' · ') + '</span></div>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-del="' + esc(r.id) + '">' + esc(t('deleteBtn')) + '</button>' +
        '</div>';
    });
    list.innerHTML = html;
    list.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!window.confirm(t('confirmDelete'))) return;
        state.history = state.history.filter(function (r) { return r.id !== btn.getAttribute('data-del'); });
        if (latestResult && latestResult.id === btn.getAttribute('data-del')) latestResult = null;
        save();
        renderHistory();
        renderResults();
      });
    });
    // compare last two
    var cmp = $('compare-box');
    if (h.length >= 2) {
      var a = h[0], b = h[1];
      var rows = D.TRAITS.map(function (tr) {
        var diff = a.pct[tr] - b.pct[tr];
        var sign = diff > 0 ? '+' : '';
        return '<tr><td>' + esc(D.TRAIT_META[tr][lang()]) + '</td><td>' + L.fmtNum(a.pct[tr], lang()) + '%</td><td>' + L.fmtNum(b.pct[tr], lang()) + '%</td><td>' + (lang() === 'bn' ? L.toBnDigits(sign + diff) : sign + diff) + '</td></tr>';
      }).join('');
      cmp.innerHTML = '<h3>' + esc(t('compareTitle')) + '</h3>' +
        '<table class="cmp"><thead><tr><th></th><th>' + esc(t('latest')) + '</th><th>' + esc(t('previous')) + '</th><th>' + esc(t('change')) + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
    } else {
      cmp.innerHTML = '<p class="muted">' + esc(t('compareEmpty')) + '</p>';
    }
  }

  // ---------- data ----------
  $('btn-export').addEventListener('click', function () {
    var payload = { v: 1, lang: state.lang, history: state.history };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'personality-quiz-bd-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    $('data-msg').textContent = t('exportMsg');
  });
  $('file-import').addEventListener('change', function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var ok = false;
      try {
        var obj = JSON.parse(String(reader.result));
        if (L.validateImport(obj)) {
          state = { v: 1, lang: obj.lang || 'en', history: obj.history };
          latestResult = null;
          save();
          ok = true;
        }
      } catch (e) { ok = false; }
      $('data-msg').textContent = ok ? t('importOk') : t('importBad');
      if (ok) { renderStatic(); }
    };
    reader.readAsText(file);
    ev.target.value = '';
  });
  $('btn-erase').addEventListener('click', function () {
    if ($('erase-input').value.trim() !== 'DELETE') {
      $('erase-msg').textContent = t('eraseWrong');
      return;
    }
    state = L.emptyState();
    latestResult = null;
    answers = new Array(D.QUESTIONS.length).fill(null);
    started = false;
    save();
    $('erase-input').value = '';
    $('erase-msg').textContent = t('eraseDone');
    $('quiz-intro').classList.remove('hidden');
    $('quiz-box').classList.add('hidden');
    $('quiz-done').classList.add('hidden');
    renderStatic();
  });

  // ---------- language ----------
  $('btn-lang').addEventListener('click', function () {
    state.lang = lang() === 'en' ? 'bn' : 'en';
    save();
    renderStatic();
    if (started) renderQuestion();
  });

  renderStatic();
})();
