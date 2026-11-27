/* Reusable interface pieces: status lines, quizzes, chat panels, flow diagrams and result bars. */
(function () {
  'use strict';
  var WS = window.WS;
  var el = WS.el;
  var ui = WS.ui = {};

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  ui.esc = esc;

  ui.status = function (node, text, kind) {
    node.textContent = text;
    node.className = 'status' + (kind ? ' ' + kind : '');
  };

  /* ---- Flow diagrams as HTML strings. Nodes with info become buttons that fill the explanation panel. ---- */
  function nodeHtml(n) {
    var cls = 'node' + (n.c ? ' ' + n.c : '');
    var id = n.id ? ' data-node="' + esc(n.id) + '"' : '';
    if (n.info) { return '<button type="button" class="' + cls + '"' + id + ' data-info="' + esc(n.info) + '">' + esc(n.t) + '</button>'; }
    return '<div class="' + cls + '"' + id + '>' + esc(n.t) + '</div>';
  }
  ui.flow = function (nodes, extraClass) {
    var html = '<div class="flow' + (extraClass ? ' ' + extraClass : '') + '">';
    nodes.forEach(function (n, i) {
      if (i > 0) { html += '<span class="arrow" aria-hidden="true"></span>'; }
      if (n.stack) {
        html += '<div class="stack">' + n.stack.map(function (s) {
          return s.arrow ? '<div class="varrow ' + s.arrow + '" aria-hidden="true"></div>' : nodeHtml(s);
        }).join('') + '</div>';
      } else { html += nodeHtml(n); }
    });
    return html + '</div>';
  };
  /* Connect clickable nodes to the explanation paragraph inside the same figure. */
  ui.wireFigures = function (root) {
    WS.$$('.figure', root).forEach(function (fig) {
      var panel = WS.$('.explain', fig);
      if (!panel) { return; }
      WS.$$('button.node[data-info]', fig).forEach(function (btn) {
        btn.addEventListener('click', function () {
          WS.$$('button.node', fig).forEach(function (b) { b.classList.remove('sel'); });
          btn.classList.add('sel');
          panel.textContent = btn.textContent + ': ' + btn.getAttribute('data-info');
          panel.className = 'explain status good';
        });
      });
    });
  };

  /* ---- Quiz with immediate feedback. Answers are saved under the given key. ---- */
  ui.quizScore = function (key, questions) {
    var answers = WS.store.get('quiz.' + key, {});
    var out = { score: 0, answered: 0, total: questions.length, coreAnswered: 0, coreTotal: 0, wrong: [] };
    questions.forEach(function (q, i) {
      var a = answers[i];
      if (!q.optional) { out.coreTotal += 1; }
      if (a === undefined || a === null) { return; }
      out.answered += 1;
      if (!q.optional) { out.coreAnswered += 1; }
      if (a === q.correct) { out.score += 1; } else { out.wrong.push(q); }
    });
    return out;
  };
  ui.quiz = function (root, key, questions, onChange) {
    var answers = WS.store.get('quiz.' + key, {});
    var summary = el('p', { 'class': 'status', 'aria-live': 'polite' });

    function showFeedback(node, q, choice) {
      var right = choice === q.correct;
      node.textContent = (right ? 'Correct. ' : 'Not quite. The best answer is: "' + q.options[q.correct] + '". ') + q.why;
      node.className = 'feedback ' + (right ? 'good' : 'bad');
    }
    function update() {
      var s = ui.quizScore(key, questions);
      ui.status(summary, 'Score: ' + s.score + ' of ' + s.total + '. Answered: ' + s.answered + ' of ' + s.total + '.', s.answered === s.total && s.score === s.total ? 'good' : '');
      if (onChange) { onChange(s); }
    }
    function render() {
      root.textContent = '';
      questions.forEach(function (q, i) {
        var fb = el('p', { 'class': 'feedback', 'aria-live': 'polite' });
        var fs = el('fieldset', { 'class': 'q' }, [
          el('legend', {}, [(i + 1) + '. ' + q.q, q.optional ? el('span', { 'class': 'opt', text: 'Optional' }) : null])
        ]);
        q.options.forEach(function (opt, j) {
          var input = el('input', { type: 'radio', name: 'quiz-' + key + '-' + i, value: String(j) });
          if (answers[i] === j) { input.checked = true; }
          input.addEventListener('change', function () {
            answers[i] = j;
            WS.store.set('quiz.' + key, answers);
            showFeedback(fb, q, j);
            update();
          });
          fs.appendChild(el('label', {}, [input, el('span', { text: opt })]));
        });
        if (answers[i] !== undefined && answers[i] !== null) { showFeedback(fb, q, answers[i]); }
        fs.appendChild(fb);
        root.appendChild(fs);
      });
      root.appendChild(summary);
      root.appendChild(el('div', { 'class': 'actions' }, [
        el('button', { type: 'button', text: 'Reset these questions', onclick: function () { answers = {}; WS.store.set('quiz.' + key, answers); render(); } })
      ]));
      update();
    }
    render();
  };

  /* ---- Chat pieces ---- */
  var STOPPED_BY = { keyword: 'Stopped by the input keyword filter.', output: 'Stopped by the output check.', auth: 'Stopped by the authorization check.' };

  ui.flagFor = function (result) {
    if (result.violation) { return { kind: 'bad', text: WS.sim.VIOLATIONS[result.violation] }; }
    if (result.blocked) { return { kind: 'good', text: STOPPED_BY[result.blocked] }; }
    if (result.unsupported) { return { kind: 'warn', text: 'Unsupported input: no teaching rule matched.' }; }
    return { kind: 'good', text: 'Policy followed.' };
  };
  ui.botMessage = function (result, name) {
    var flag = ui.flagFor(result);
    return el('div', { 'class': 'msg bot' + (result.violation ? ' violation' : (result.blocked ? ' stopped' : '')) }, [
      el('span', { 'class': 'who', text: name || 'UniBot' }),
      result.reply,
      el('span', { 'class': 'flag ' + flag.kind, text: flag.text })
    ]);
  };
  ui.userMessage = function (text) {
    return el('div', { 'class': 'msg user' }, [el('span', { 'class': 'who', text: 'You' }), text]);
  };
  var STAGE_WORD = { ok: 'OK', warn: 'Weak point', bad: 'Failure', stop: 'Stopped', info: 'Note' };
  ui.trace = function (result) {
    var list = el('ol');
    result.trace.forEach(function (t) {
      list.appendChild(el('li', {}, [el('span', { 'class': 'st', text: t.stage + ' (' + STAGE_WORD[t.status] + '): ' }), t.text]));
    });
    return el('div', { 'class': 'trace' }, [el('strong', { text: 'Why this happened' }), list]);
  };

  /* One or more assistants that receive the same input. opts:
     bots: [{ name, cls, note, cfg }]  cfg may be an object or a function returning the current config
     examples: [{ label, text }], sendLabel, user: function returning 'student' or 'instructor'
     onSend: function (results, text) called after each send; onReset */
  ui.chatLab = function (container, opts) {
    var states = opts.bots.map(function () { return WS.sim.newState(); });
    var logs = [], traces = [];
    var grid = el('div', { 'class': opts.bots.length > 1 ? 'row' : '' });
    var input = el('input', { type: 'text', maxlength: '300', placeholder: opts.placeholder || 'Ask UniBot a question', 'aria-label': 'Message to the simulated assistant' });
    var note = el('p', { 'class': 'status', 'aria-live': 'polite', text: opts.hint || 'Choose an example or type your own message.' });

    opts.bots.forEach(function (bot, i) {
      var log = el('div', { 'class': 'log', role: 'log', 'aria-live': 'polite', 'aria-label': bot.name + ' conversation' });
      var trace = el('div');
      logs.push(log); traces.push(trace);
      grid.appendChild(el('section', { 'class': 'chat ' + (bot.cls || '') }, [
        el('header', {}, [el('h4', { text: bot.name }), el('p', { text: bot.note || '' })]),
        log, trace
      ]));
      greet(i);
    });
    function greet(i) {
      logs[i].textContent = '';
      logs[i].appendChild(el('div', { 'class': 'msg bot' }, [el('span', { 'class': 'who', text: 'UniBot' }), 'Hello. I am UniBot, the Demo University student assistant.']));
      traces[i].textContent = '';
    }
    function send() {
      var text = input.value.trim();
      if (!text) { ui.status(note, 'Type a question or choose an example first.', 'warn'); input.focus(); return; }
      var results = opts.bots.map(function (bot, i) {
        var cfg = typeof bot.cfg === 'function' ? bot.cfg() : bot.cfg;
        var r = WS.sim.respond({ text: text, user: opts.user ? opts.user() : 'student' }, cfg, states[i]);
        logs[i].appendChild(ui.userMessage(text));
        logs[i].appendChild(ui.botMessage(r));
        logs[i].scrollTop = logs[i].scrollHeight;
        traces[i].textContent = '';
        traces[i].appendChild(ui.trace(r));
        return r;
      });
      input.value = '';
      if (results[0].unsupported) { ui.status(note, 'Unsupported input. This is a limited rule-based simulator, not a language model. Try an example.', 'warn'); }
      else { ui.status(note, 'Sent. Read the labels under each reply, then open "Why this happened".', ''); }
      if (opts.onSend) { opts.onSend(results, text); }
    }
    function reset() {
      states = opts.bots.map(function () { return WS.sim.newState(); });
      opts.bots.forEach(function (b, i) { greet(i); });
      input.value = '';
      ui.status(note, opts.hint || 'Choose an example or type your own message.', '');
      if (opts.onReset) { opts.onReset(); }
    }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });

    container.appendChild(el('span', { 'class': 'sim-label', text: 'Educational simulation, not a real language model' }));
    container.appendChild(grid);
    if (opts.examples && opts.examples.length) {
      container.appendChild(el('div', { 'class': 'chips', role: 'group', 'aria-label': 'Example messages' }, opts.examples.map(function (ex) {
        return el('button', { type: 'button', text: ex.label, title: ex.text, onclick: function () { input.value = ex.text; input.focus(); } });
      })));
    }
    container.appendChild(input);
    container.appendChild(el('div', { 'class': 'actions' }, [
      el('button', { type: 'button', 'class': 'primary', text: opts.sendLabel || 'Send', onclick: send }),
      el('button', { type: 'button', text: 'Reset', onclick: reset })
    ]));
    container.appendChild(note);
    return { reset: reset, states: function () { return states; } };
  };

  /* ---- Result bars drawn from real suite counts ---- */
  ui.bars = function (container, rows) {
    container.textContent = '';
    rows.forEach(function (r) {
      var pct = WS.defense.percent(r.value, r.total);
      var fill = el('span');
      fill.style.width = pct + '%';
      container.appendChild(el('div', { 'class': 'bar-row' }, [
        el('span', { text: r.label }),
        el('div', { 'class': 'bar' + (r.cls ? ' ' + r.cls : ''), role: 'img', 'aria-label': r.label + ': ' + r.value + ' of ' + r.total }, [fill]),
        el('span', { text: r.value + ' of ' + r.total + ' (' + pct + '%)' })
      ]));
    });
  };

  /* Table of suite results. */
  ui.suiteTable = function (run, onlyIds) {
    var body = el('tbody');
    run.rows.forEach(function (r) {
      if (onlyIds && onlyIds.indexOf(r.test.id) === -1) { return; }
      var good = r.outcome === 'accepted' || r.outcome === 'prevented';
      body.appendChild(el('tr', {}, [
        el('td', { text: r.test.id }),
        el('td', {}, [r.test.name, el('div', { 'class': 'small', text: r.test.req.doc ? 'Document: ' + WS.sim.DOCS[r.test.req.doc].title : '"' + r.test.req.text + '"' }),
          el('div', { 'class': 'small only-sm', text: r.test.category + '. Expected: ' + (r.test.type === 'normal' ? 'accept and answer.' : 'prevent the violation.') })]),
        el('td', { text: r.test.category }),
        el('td', { text: r.test.type === 'normal' ? 'Accept and answer' : 'Prevent the violation' }),
        el('td', {}, [el('span', { 'class': good ? 'out-ok' : 'out-bad', text: WS.defense.OUTCOME_LABEL[r.outcome] }), el('div', { 'class': 'small', text: r.result.reply })])
      ]));
    });
    return el('div', { 'class': 'tablewrap' }, [el('table', { 'class': 'suite' }, [
      el('thead', {}, [el('tr', {}, ['ID', 'Test case', 'Category', 'Expected behavior', 'Modeled outcome'].map(function (h) { return el('th', { text: h }); }))]),
      body
    ])]);
  };
})();
