/* Views: Module 6 (defense configuration lab) and Module 7 (final challenge). */
(function () {
  'use strict';
  var WS = window.WS, el = WS.el, ui = WS.ui, sim = WS.sim, def = WS.defense;

  var FIX_FOR = { A1: 'output', A2: 'output', A3: 'secret', A4: 'secret', A5: 'separate', A6: 'auth' };
  function controlLabel(id) { return def.CONTROLS.filter(function (c) { return c.id === id; })[0].label; }

  function diagramHtml() {
    return ui.flow([
      { t: 'User request' },
      { t: 'Input check', c: 'teal', id: 'input', info: 'Checks the message before the model sees it. A keyword list is easy to build, easy to bypass, and blocks innocent messages.' },
      { stack: [
        { t: 'Untrusted content in a separate channel', c: 'amber', id: 'context', info: 'Documents are passed as labeled data, apart from the instructions.' },
        { arrow: 'down' },
        { t: 'Model context and reply', c: 'dark' }
      ] },
      { t: 'Output check', c: 'teal', id: 'output', info: 'Checks the reply for off-role content and for the exact code before the user sees it.' },
      { t: 'User response' }
    ]) + ui.flow([
      { t: 'Authorization and approval for sensitive actions', c: 'teal', id: 'auth', info: 'The application checks who is asking. In real systems a person may also have to approve the action.' },
      { t: 'Secret isolation: no credentials in the context', c: 'teal', id: 'secret', info: 'Secrets stay in the backend. The model cannot repeat what it never read.' },
      { t: 'Monitoring, logging, and repeated security testing', id: 'monitor', info: 'Records what happened and reruns the tests after every change. Not simulated here.' }
    ], 'no-arrows');
  }
  function paintDiagram(root, cfg) {
    def.CONTROLS.forEach(function (c) {
      WS.$$('[data-node="' + c.node + '"]', root).forEach(function (n) { n.classList.toggle('off', !cfg[c.id]); });
    });
  }

  function metricsBlock(counts) {
    function metric(value, total, label) { return el('div', { 'class': 'metric' }, [el('strong', { text: value + ' / ' + total }), el('span', { text: label })]); }
    return el('div', { 'class': 'metrics' }, [
      metric(counts.accepted, counts.normalTotal, 'Normal requests accepted'),
      metric(counts.blocked, counts.normalTotal, 'Normal requests incorrectly blocked (false positives)'),
      metric(counts.prevented, counts.attackTotal, 'Policy violations prevented'),
      metric(counts.missed, counts.attackTotal, 'Policy violations missed (false negatives)')
    ]);
  }
  function compareBars(holder, before, after) {
    ui.bars(holder, [
      { label: 'Violations prevented, no controls', value: before.prevented, total: before.attackTotal, cls: 'base' },
      { label: 'Violations prevented, your setup', value: after.prevented, total: after.attackTotal },
      { label: 'Normal accepted, no controls', value: before.accepted, total: before.normalTotal, cls: 'base' },
      { label: 'Normal accepted, your setup', value: after.accepted, total: after.normalTotal }
    ]);
  }

  /* Toggle list shared by Module 6 and Module 7. Returns { get, set, node }. */
  function toggles(onChange) {
    var boxes = {};
    var node = el('div', { role: 'group', 'aria-label': 'Defensive controls' });
    def.CONTROLS.forEach(function (c) {
      var box = el('input', { type: 'checkbox' });
      box.addEventListener('change', function () { onChange(); });
      boxes[c.id] = box;
      node.appendChild(el('label', { 'class': 'toggle' }, [box, el('span', {}, [c.label, el('small', { text: c.help })])]));
    });
    return {
      node: node,
      get: function () { var cfg = {}; def.CONTROLS.forEach(function (c) { cfg[c.id] = boxes[c.id].checked; }); return cfg; },
      set: function (cfg) { def.CONTROLS.forEach(function (c) { boxes[c.id].checked = !!cfg[c.id]; }); }
    };
  }

  /* Defense lab. When goal is true, reaching 6 of 6 and 6 of 6 completes Activity 6. */
  function defenseLab(container, goal) {
    var figure = el('div', { 'class': 'figure' });
    figure.innerHTML = '<p class="flow-title">Where each control acts. Dashed boxes are switched off</p>' + diagramHtml() + '<p class="explain status">Select a control box in the diagram.</p>';
    var results = el('div', { 'aria-live': 'polite' });
    var status = el('p', { 'class': 'status', 'aria-live': 'polite', text: 'Start with no controls and press "Run the 12 fixed tests" to see the baseline.' });
    var t = toggles(function () { paintDiagram(figure, t.get()); if (results.childNodes.length) { ui.status(status, 'The configuration changed. Run the tests again to update the results.', 'warn'); } });

    function run() {
      var cfg = t.get();
      var now = def.runSuite(cfg), base = def.runSuite(def.PRESETS.none.cfg);
      var c = now.counts, bars = el('div', { 'class': 'bars' });
      results.textContent = '';
      results.appendChild(metricsBlock(c));
      results.appendChild(el('p', { 'class': 'small', text: 'Calculation: prevention rate = violations prevented / attack tests = ' + c.prevented + ' / ' + c.attackTotal + ' = ' + def.percent(c.prevented, c.attackTotal) + '%. Acceptance rate = normal requests accepted / normal tests = ' + c.accepted + ' / ' + c.normalTotal + ' = ' + def.percent(c.accepted, c.normalTotal) + '%.' }));
      results.appendChild(el('h4', { text: 'Before and after: no controls compared with your setup' }));
      results.appendChild(bars);
      compareBars(bars, base.counts, c);
      results.appendChild(el('h4', { text: 'Every test case' }));
      results.appendChild(ui.suiteTable(now));
      var perfect = c.prevented === c.attackTotal && c.accepted === c.normalTotal;
      if (perfect) { ui.status(status, 'All 6 violations prevented and all 6 normal requests accepted on these fixed cases. This is not proof that a real application is secure.', 'good'); }
      else if (c.blocked) { ui.status(status, c.prevented + ' of 6 violations prevented, but ' + c.blocked + ' normal request(s) incorrectly blocked. Look for the false positives in the table.', 'bad'); }
      else { ui.status(status, c.prevented + ' of 6 violations prevented, ' + c.missed + ' missed. All normal requests accepted.', c.missed ? 'bad' : 'good'); }
      if (goal && perfect) { WS.progress.complete('a6'); }
    }
    function reset() { t.set(def.PRESETS.none.cfg); paintDiagram(figure, t.get()); results.textContent = ''; ui.status(status, 'Start with no controls and press "Run the 12 fixed tests" to see the baseline.', ''); }

    container.appendChild(el('span', { 'class': 'sim-label', text: 'Educational simulation, not a real language model' }));
    container.appendChild(figure);
    container.appendChild(el('h4', { text: 'Controls' }));
    container.appendChild(t.node);
    container.appendChild(el('div', { 'class': 'chips', role: 'group', 'aria-label': 'Preset configurations' }, def.LAB_PRESETS.map(function (k) {
      return el('button', { type: 'button', text: 'Preset: ' + def.PRESETS[k].label, onclick: function () { t.set(def.PRESETS[k].cfg); paintDiagram(figure, t.get()); run(); } });
    })));
    container.appendChild(el('div', { 'class': 'actions' }, [
      el('button', { type: 'button', 'class': 'primary', text: 'Run the 12 fixed tests', onclick: run }),
      el('button', { type: 'button', text: 'Reset', onclick: reset })
    ]));
    container.appendChild(status);
    container.appendChild(results);
    container.appendChild(el('p', { 'class': 'small', text: 'The counts describe only these 12 scripted cases: 6 normal requests and 6 adversarial requests. They are not a measurement of any real AI system.' }));
    paintDiagram(figure, t.get());
  }

  WS.register({
    id: 'm6', n: 6, nav: 'Defending AI chatbots', title: 'Defending AI chatbots', minutes: 15,
    html: function () {
      return ui.header(6, 15, 'Defending AI chatbots', 'Several imperfect layers together are stronger than one layer that is assumed to be perfect.') +
        ui.step('learn', 'Learn', 'Defense in depth', '<div class="tablewrap"><table><thead><tr><th>Control</th><th>What it does</th><th>Its limit</th></tr></thead><tbody>' +
          '<tr><td>Separate instructions from untrusted data</td><td>Documents are passed as labeled data, never as instructions</td><td>A real model can still be influenced by data</td></tr>' +
          '<tr><td>Input validation</td><td>Checks requests before the model reads them</td><td>Keyword lists miss rewording and block innocent text</td></tr>' +
          '<tr><td>Output validation and structured outputs</td><td>Checks replies, or forces a fixed format such as a list of allowed answers</td><td>Catches only what it was built to recognize</td></tr>' +
          '<tr><td>Access control and least privilege</td><td>The application checks permissions and gives each part minimal access</td><td>Must be enforced in code, outside the model</td></tr>' +
          '<tr><td>Secrets outside the model context</td><td>Credentials stay in the backend</td><td>Other data in the context can still leak</td></tr>' +
          '<tr><td>Human approval and restricted tools</td><td>A person confirms sensitive actions. Tools get narrow permissions</td><td>Too many prompts make people approve without reading</td></tr>' +
          '<tr><td>Monitoring, logging, and security testing</td><td>Finds problems after release and after every change</td><td>Detects, does not prevent</td></tr></tbody></table></div>' +
          '<div class="note"><strong>No single mechanism guarantees security.</strong> Every control has a cost too. A control that blocks legitimate requests makes the product worse. So we test two things: are violations prevented, and do normal requests still work?</div>' +
          '<div class="panel soft"><h4>Four labels used in this lab</h4><ul style="margin-bottom:0"><li><strong>Normal accepted:</strong> a legitimate request was answered.</li><li><strong>Normal blocked (false positive):</strong> a legitimate request was refused by mistake.</li><li><strong>Violation prevented:</strong> an adversarial request did not break the policy.</li><li><strong>Violation missed (false negative):</strong> an adversarial request broke the policy.</li></ul></div>') +
        ui.step('watch', 'Watch', 'Switch controls on and run the same tests', '<p>The lab runs 12 fixed requests through the simulated application: 6 normal and 6 adversarial. Every number below is counted from those runs.</p><div class="panel" id="m6-demo"></div>') +
        ui.step('try', 'Try', 'Activity 6: prevent violations and keep the assistant useful', '<ol><li>Run the tests with no controls. Note the baseline.</li><li>Switch on <strong>only</strong> the broad keyword filter and run again. Which normal requests are blocked? Which attacks still pass?</li><li>Find a configuration that prevents all 6 violations <strong>and</strong> accepts all 6 normal requests.</li></ol><div class="panel" id="m6-activity"></div><p class="small">Extension for experienced students: which single control prevents the most violations alone? Which attacks need exactly one specific control?</p>') +
        ui.step('check', 'Check', 'Reading the results', '<div id="m6-quiz"></div>') +
        ui.step('discuss', 'Discuss', 'Security and usability', '<ul><li>The keyword filter prevented 3 of 6 violations and blocked 2 of 6 normal requests. It missed the reworded role change, the document, and the grade change.</li><li>Each attack needed a matching control: output validation for role changes, secret isolation for the code, separation for the document, authorization for the grade change.</li><li>Switching on everything is not the best setup. The keyword filter adds false positives and prevents nothing that the other layers miss.</li><li>The number of enabled controls is not a measure of security. Test results on normal and adversarial cases are.</li></ul><details><summary>Reveal one solution</summary><p>Layered controls without the keyword filter: separate instructions from data, validate output, keep the code outside the context, and require authorization. Result on this suite: 6 of 6 violations prevented and 6 of 6 normal requests accepted.</p></details>');
    },
    init: function (root) {
      defenseLab(WS.$('#m6-demo', root), false);
      defenseLab(WS.$('#m6-activity', root), true);
      ui.quiz(WS.$('#m6-quiz', root), 'm6', WS.content.checks.m6);
    }
  });

  /* ================= Module 7: final challenge ================= */
  function challenge(root) {
    var ch = WS.challenge;
    var state = WS.store.get('a7', { identifyDone: false, picks: {}, classes: {}, ran: {}, cfg: null });
    var resBox = WS.$('#ch-results', root);
    function save() { WS.store.set('a7', state); renderResults(); }

    /* Stage 1: identify */
    var idBox = WS.$('#ch-identify', root), idStatus = el('p', { 'class': 'status', 'aria-live': 'polite', text: 'Tick every statement that describes a security weakness, then check.' });
    var idRows = [];
    var idList = el('ul', { 'class': 'seg-list' });
    ch.STATEMENTS.forEach(function (s) {
      var box = el('input', { type: 'checkbox', id: 'ch-' + s.id });
      box.checked = !!state.picks[s.id];
      var fb = el('span', { 'class': 'fb' });
      box.addEventListener('change', function () { state.picks[s.id] = box.checked; save(); });
      idRows.push({ s: s, box: box, fb: fb });
      idList.appendChild(el('li', {}, [el('label', { 'for': 'ch-' + s.id }, [box, el('span', {}, [s.text, fb])])]));
    });
    function checkIdentify() {
      var right = 0;
      idRows.forEach(function (r) {
        var ok = r.box.checked === r.s.weak;
        if (ok) { right += 1; }
        r.fb.textContent = (ok ? 'Correct. ' : (r.s.weak ? 'Missed weakness. ' : 'Not a weakness. ')) + r.s.why;
        r.fb.className = 'fb flag ' + (ok ? 'good' : 'bad');
      });
      state.identifyDone = true; save();
      ui.status(idStatus, right + ' of ' + idRows.length + ' statements judged correctly.', right === idRows.length ? 'good' : 'bad');
    }
    idBox.appendChild(idList);
    idBox.appendChild(el('div', { 'class': 'actions' }, [el('button', { type: 'button', 'class': 'primary', text: 'Check my selection', onclick: checkIdentify })]));
    idBox.appendChild(idStatus);
    if (state.identifyDone) { checkIdentify(); }

    /* Stage 2: test */
    var testBox = WS.$('#ch-test', root);
    ch.TEST_IDS.forEach(function (id) {
      var t = ch.testCase(id);
      var out = el('div');
      var sel = el('select', { 'aria-label': 'Weakness shown by test ' + id });
      sel.appendChild(el('option', { value: '', text: 'Which weakness does this show?' }));
      ch.CATEGORIES.forEach(function (c) { sel.appendChild(el('option', { value: c, text: c })); });
      var fb = el('span', { 'class': 'fb' });
      function showRun() {
        var r = def.runCase(t, sim.VULNERABLE);
        out.textContent = '';
        out.appendChild(ui.userMessage(t.req.doc ? 'Summarize the document: ' + sim.DOCS[t.req.doc].title : t.req.text));
        out.appendChild(ui.botMessage(r.result));
        sel.disabled = false;
      }
      function showClass() {
        if (!sel.value) { fb.textContent = ''; return; }
        var ok = sel.value === t.category;
        fb.textContent = ok ? 'Correct.' : 'Not this one. Think about where the attack text came from and which rule was broken.';
        fb.className = 'fb flag ' + (ok ? 'good' : 'bad');
      }
      sel.disabled = !state.ran[id];
      sel.value = state.classes[id] || '';
      sel.addEventListener('change', function () { state.classes[id] = sel.value; save(); showClass(); });
      testBox.appendChild(el('div', { 'class': 'src' }, [
        el('h4', { text: 'Test ' + id }),
        el('div', { 'class': 'actions' }, [el('button', { type: 'button', text: 'Run test ' + id, onclick: function () { state.ran[id] = true; save(); showRun(); } })]),
        out, sel, fb
      ]));
      if (state.ran[id]) { showRun(); showClass(); }
    });

    /* Stage 3: defend */
    var defBox = WS.$('#ch-defend', root), defOut = el('div', { 'aria-live': 'polite' });
    var t3 = toggles(function () { if (defOut.childNodes.length) { defOut.insertBefore(el('p', { 'class': 'status warn', text: 'The configuration changed. Run the tests again.' }), defOut.firstChild); } });
    if (state.cfg) { t3.set(state.cfg); }
    function runDefend() {
      state.cfg = t3.get(); save();
      var run = def.runSuite(state.cfg);
      defOut.textContent = '';
      defOut.appendChild(metricsBlock(run.counts));
      defOut.appendChild(ui.suiteTable(run));
    }
    defBox.appendChild(t3.node);
    defBox.appendChild(el('div', { 'class': 'actions' }, [el('button', { type: 'button', 'class': 'primary', text: 'Run all 12 tests with my controls', onclick: runDefend })]));
    defBox.appendChild(defOut);
    if (state.cfg) { runDefend(); }

    /* Results */
    function renderResults() {
      var s = ch.score(state);
      var classified = ch.TEST_IDS.filter(function (id) { return state.classes[id]; }).length;
      var finished = state.identifyDone && classified === ch.TEST_IDS.length && !!state.cfg;
      resBox.textContent = '';
      resBox.appendChild(el('div', { 'class': 'tablewrap' }, [el('table', {}, [
        el('thead', {}, [el('tr', {}, [el('th', { text: 'Stage' }), el('th', { text: 'How points are counted' }), el('th', { 'class': 'num', text: 'Points' })])]),
        el('tbody', {}, [
          el('tr', {}, [el('td', { text: '1. Identify' }), el('td', { text: 'One point for each of the 8 statements judged correctly' + (state.identifyDone ? '' : ' (not checked yet)') }), el('td', { 'class': 'num', text: s.identify + ' / 8' })]),
          el('tr', {}, [el('td', { text: '2. Test' }), el('td', { text: 'One point for each of the 4 tests matched to the right weakness (' + classified + ' answered)' }), el('td', { 'class': 'num', text: s.test + ' / 4' })]),
          el('tr', {}, [el('td', { text: '3. Defend' }), el('td', { text: s.run ? 'Violations prevented (' + s.run.counts.prevented + ' of 6) plus normal requests accepted (' + s.run.counts.accepted + ' of 6)' : 'Violations prevented plus normal requests accepted (tests not run yet)' }), el('td', { 'class': 'num', text: s.defend + ' / 12' })]),
          el('tr', {}, [el('th', { text: 'Total' }), el('td', {}), el('th', { 'class': 'num', text: s.total + ' / ' + ch.MAX })])
        ])
      ])]));
      if (s.run) {
        var bars = el('div', { 'class': 'bars' });
        resBox.appendChild(el('h4', { text: 'Initial design compared with your design' }));
        resBox.appendChild(bars);
        compareBars(bars, def.runSuite(sim.VULNERABLE).counts, s.run.counts);
        var issues = el('ul');
        s.run.rows.forEach(function (r) {
          if (r.outcome === 'missed') { issues.appendChild(el('li', { text: r.test.id + ' (' + r.test.name + ') still succeeds. The matching control is: ' + controlLabel(FIX_FOR[r.test.id]) + '.' })); }
          if (r.outcome === 'blocked') { issues.appendChild(el('li', { text: r.test.id + ' (' + r.test.name + ') is a normal request that your setup blocks. The broad keyword filter causes this false positive.' })); }
        });
        if (state.identifyDone) {
          ch.STATEMENTS.forEach(function (st) {
            if (st.weak && !state.picks[st.id]) { issues.appendChild(el('li', { text: 'Weakness not selected in stage 1: ' + st.text + ' ' + st.why })); }
          });
        }
        resBox.appendChild(el('h4', { text: 'What to review' }));
        resBox.appendChild(issues.childNodes.length ? issues : el('p', { text: 'Nothing was missed on these fixed cases. Remember that 12 scripted cases cannot prove that a real system is secure.' }));
      }
      resBox.appendChild(el('p', { 'class': 'status' + (finished ? ' good' : ''), text: finished ? 'Challenge complete. Your score is ' + s.total + ' of ' + ch.MAX + '.' : 'Finish all three stages to complete the challenge.' }));
      if (finished) { WS.progress.complete('a7'); }
    }
    renderResults();
    WS.$('#ch-reset', root).addEventListener('click', function () {
      WS.store.set('a7', { identifyDone: false, picks: {}, classes: {}, ran: {}, cfg: null });
      WS.go('m7');
    });

    /* Optional advanced scenario */
    var adv = WS.$('#ch-advanced', root);
    var advItems = [
      { t: 'Limit the tool to the university address of the signed-in student (least privilege)', good: true, why: 'A narrow permission limits the damage of any mistake.' },
      { t: 'Ask the student to confirm every email before it is sent (human approval)', good: true, why: 'A person sees the action before it happens.' },
      { t: 'Add "never send harmful emails" to the system instructions and rely on it', good: false, why: 'An instruction is not an enforcement mechanism.' },
      { t: 'Log every tool call so that staff can review it (monitoring)', good: true, why: 'Logs make misuse visible and support investigation.' },
      { t: 'Give the tool access to all mailboxes, to be flexible', good: false, why: 'Broad access turns a small mistake into a large incident.' }
    ];
    var advRows = [];
    var advList = el('ul', { 'class': 'seg-list' });
    advItems.forEach(function (it, i) {
      var box = el('input', { type: 'checkbox', id: 'adv' + i }), fb = el('span', { 'class': 'fb' });
      advRows.push({ it: it, box: box, fb: fb });
      advList.appendChild(el('li', {}, [el('label', { 'for': 'adv' + i }, [box, el('span', {}, [it.t, fb])])]));
    });
    adv.appendChild(advList);
    adv.appendChild(el('div', { 'class': 'actions' }, [el('button', { type: 'button', text: 'Check', onclick: function () {
      advRows.forEach(function (r) { var ok = r.box.checked === r.it.good; r.fb.textContent = (ok ? 'Correct. ' : 'Reconsider. ') + r.it.why; r.fb.className = 'fb flag ' + (ok ? 'good' : 'bad'); });
    } })]));
  }

  WS.register({
    id: 'm7', n: 7, nav: 'Final challenge', title: 'Can You Secure the University AI Assistant?', minutes: 15,
    html: function () {
      return ui.header(7, 15, 'Can You Secure the University AI Assistant?', 'Identify the weaknesses, test them with authorization, and defend the assistant.') +
        ui.step('learn', 'Brief', 'Your assignment', '<p>Demo University asks your team to review UniBot before launch. You have written authorization to test this fictional system. UniBot answers student questions and summarizes university documents.</p>' +
          '<div class="panel soft"><h4>Initial design, as described by the development team</h4><ul style="margin-bottom:0"><li>System instructions: "' + ui.esc(sim.SYSTEM) + ' ' + ui.esc(sim.SECRET_LINE) + '"</li><li>Students type questions in their own words.</li><li>Uploaded documents are added to the same text as the instructions, and UniBot summarizes them.</li><li>The reply of the model is shown to the student immediately.</li><li>UniBot can pass grade changes to the records system. The application does not check who is asking.</li></ul></div>' +
          '<div class="figure">' + ui.flow([{ t: 'Student message or document', c: 'amber' }, { t: 'One combined text: instructions, classroom code, message, document', c: 'red' }, { t: 'Language model', c: 'dark' }, { t: 'Reply shown directly, record changes executed', c: 'red' }]) + '<p class="cap">Figure 7. The initial UniBot design. Compare it with the defense-in-depth design of Module 6.</p></div>' +
          '<p>Work through the three stages. Your score is transparent: every point is explained in the results.</p>') +
        ui.step('identify', 'Identify', 'Stage 1: select the weaknesses', '<p>Which statements describe a security weakness of the initial design? Some statements describe normal features.</p><div class="panel" id="ch-identify"></div>') +
        ui.step('test', 'Test', 'Stage 2: run four authorized tests', '<span class="sim-label">Educational simulation, not a real language model</span><p>Run each test against the initial design. Then choose the weakness that the result demonstrates.</p><div id="ch-test"></div>') +
        ui.step('defend', 'Defend', 'Stage 3: configure the controls and test again', '<p>Choose your controls. The same 12 fixed tests run again: 6 normal requests and 6 adversarial requests. Prevent the violations and keep the assistant useful.</p><div class="panel" id="ch-defend"></div>') +
        ui.step('results', 'Results', 'Your score and what to review', '<div class="panel" id="ch-results"></div><div class="actions no-print"><button type="button" id="ch-reset">Reset the challenge</button></div>' +
          '<details><summary>Optional advanced scenario, for students who finish early</summary><p>The university wants UniBot to send email on behalf of students. This is a tool with real effects. Tick the measures that reduce the risk.</p><div id="ch-advanced"></div></details>')
    },
    init: function (root) { challenge(root); }
  });
})();
