/* Views: Module 8 (final quiz and closing) and the printable student summary. */
(function () {
  'use strict';
  var WS = window.WS, el = WS.el, ui = WS.ui;

  function moduleTitle(id) {
    if (id === 'home') { return 'Start page: responsible testing'; }
    var v = WS.view(id);
    return v ? 'Module ' + v.n + ': ' + v.title : id;
  }

  /* Fill a container with the personal results that are stored in this browser. */
  function personalResults(box) {
    var quiz = ui.quizScore('final', WS.content.finalQuiz);
    var a7 = WS.store.get('a7', null);
    var challenge = a7 ? WS.challenge.score(a7) : null;
    var topics = [];
    quiz.wrong.forEach(function (q) { var t = moduleTitle(q.topic); if (topics.indexOf(t) === -1) { topics.push(t); } });
    WS.activities.forEach(function (a) { if (!WS.progress.isDone(a.id) && a.id !== 'a8') { var t = moduleTitle(a.module); if (topics.indexOf(t) === -1) { topics.push(t); } } });

    box.textContent = '';
    box.appendChild(el('div', { 'class': 'metrics' }, [
      el('div', { 'class': 'metric' }, [el('strong', { text: quiz.score + ' / ' + quiz.total }), el('span', { text: 'Final quiz score (' + quiz.answered + ' answered)' })]),
      el('div', { 'class': 'metric' }, [el('strong', { text: challenge ? challenge.total + ' / ' + WS.challenge.MAX : 'Not started' }), el('span', { text: 'Final challenge score' })]),
      el('div', { 'class': 'metric' }, [el('strong', { text: WS.progress.count() + ' / ' + WS.activities.length }), el('span', { text: 'Activities completed' })])
    ]));
    box.appendChild(el('h3', { text: 'Activities' }));
    box.appendChild(el('ul', { 'class': 'cols2' }, WS.activities.map(function (a) {
      return el('li', { text: (WS.progress.isDone(a.id) ? 'Done: ' : 'Not yet: ') + a.title });
    })));
    box.appendChild(el('h3', { text: 'Topics to review' }));
    box.appendChild(topics.length
      ? el('ul', { 'class': 'cols2' }, topics.map(function (t) { return el('li', { text: t }); }))
      : el('p', { text: quiz.answered ? 'No review topics. All answered questions were correct and all activities are complete.' : 'Answer the quiz to see review topics.' }));
  }

  WS.register({
    id: 'm8', n: 8, nav: 'Assessment and closing', title: 'Final assessment and discussion', minutes: 5,
    html: function () {
      return ui.header(8, 5, 'Final assessment and discussion', 'Five core questions, three optional questions, and five principles to take home.') +
        ui.step('quiz', 'Quiz', 'Check what you learned', '<p>Questions 1 to 5 are the core path. Questions 6 to 8 are optional review. You see the explanation right after each answer.</p><div id="final-quiz"></div>') +
        ui.step('results', 'Results', 'Your results', '<div class="panel" id="final-results"></div><p class="small">These results are stored only in this browser. They are a personal study record, not a certificate.</p><div class="actions no-print"><a class="btn primary" href="#summary">Open my printable summary</a></div>') +
        ui.step('principles', 'Discuss', 'Five practical principles', '<ol>' + WS.content.principles.map(function (p) { return '<li><strong>' + p.t + '</strong> ' + p.d + '</li>'; }).join('') + '</ol>' +
          '<div class="note"><strong>Use these skills responsibly.</strong> Test only systems that you own or have written permission to test. Report weaknesses privately to the owner.</div>' +
          '<p>Thank you for taking part. The site stays available, so you can repeat every lab at your own pace.</p>');
    },
    init: function (root) {
      var results = WS.$('#final-results', root);
      ui.quiz(WS.$('#final-quiz', root), 'final', WS.content.finalQuiz, function (s) {
        if (s.coreAnswered >= s.coreTotal) { WS.progress.complete('a8'); }
        personalResults(results);
      });
      personalResults(results);
    }
  });

  WS.register({
    id: 'summary', nav: 'Student summary', title: 'Student summary',
    html: function () {
      var info = WS.content.info;
      return '<div class="print-compact"><p class="kicker">Student workshop summary</p><h1>' + info.title + '</h1><p class="small">' + info.date + ' &middot; ' + info.presenter + ', ' + info.institution + '</p>' +
        '<div class="actions no-print"><button type="button" class="primary" id="printSummary">Print or save as PDF</button></div>' +
        '<h2>Key ideas</h2><ul>' +
        '<li>A chatbot is a language model plus an application. The application builds the context and checks the output.</li>' +
        '<li>System, developer, and user instructions have different authority. External content has none: it is data.</li>' +
        '<li><strong>Direct prompt injection:</strong> the user types text that tries to break the rules of the application.</li>' +
        '<li><strong>Indirect prompt injection:</strong> the text is hidden in a document, email, or web page that the application reads.</li>' +
        '<li><strong>Information leakage:</strong> anything in the model context can appear in a reply. "Do not reveal" is not access control.</li>' +
        '<li><strong>Defense in depth:</strong> separate data from instructions, validate input and output, keep secrets in the backend, enforce authorization in the application, and keep testing.</li>' +
        '<li>Measure both sides: violations prevented and missed, normal requests accepted and incorrectly blocked.</li></ul>' +
        '<h2>Five principles</h2><ol>' + WS.content.principles.map(function (p) { return '<li><strong>' + p.t + '</strong> ' + p.d + '</li>'; }).join('') + '</ol>' +
        '<h2>Responsible testing</h2><p>Test only systems that you own or have written permission to test. Use fictional data. Report weaknesses privately to the owner.</p>' +
        '<h2>My results</h2><div id="summary-results"></div>' +
        '<p class="small">The assistant in this workshop was an educational simulation, not a real language model. These results are a personal study record stored in your browser. They are not a certificate.</p>' +
        '<h2>Further reading</h2><ul><li>OWASP Top 10 for LLM Applications: genai.owasp.org/llm-top-10</li><li>NIST AI Risk Management Framework: nist.gov/itl/ai-risk-management-framework</li><li>MITRE ATLAS: atlas.mitre.org</li></ul></div>';
    },
    init: function (root) {
      personalResults(WS.$('#summary-results', root));
      WS.$('#printSummary', root).addEventListener('click', function () { window.print(); });
    }
  });
})();
