/* Application shell: navigation, routing, theme, presentation view and progress. */
(function () {
  'use strict';
  var WS = window.WS, el = WS.el, ui = WS.ui;
  var main, side, current = null, presenting = false, stepIndex = 0, pendingLast = false;
  var ORDER = ['home', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'summary'];

  function parseHash() {
    var raw = (window.location.hash || '').replace(/^#/, '');
    var parts = raw.split('/');
    return { id: WS.view(parts[0]) ? parts[0] : 'home', step: parts[1] || null };
  }
  WS.go = function (id, step) {
    var target = '#' + id + (step ? '/' + step : '');
    if (window.location.hash === target) { render(); } else { window.location.hash = target; }
  };

  /* ---- Sidebar ---- */
  function buildSide() {
    side.textContent = '';
    function link(view, label, extra) {
      var a = el('a', { href: '#' + view.id, 'data-view': view.id }, label);
      if (extra) { a.appendChild(extra); }
      return a;
    }
    function group(title, ids) {
      var views = ids.map(WS.view).filter(function (v) { return v; });
      if (!views.length) { return; }
      side.appendChild(el('h2', { text: title }));
      views.forEach(function (v) { side.appendChild(link(v, [el('span', { text: v.nav })])); });
    }
    side.appendChild(link(WS.view('home'), [el('span', { text: 'Start' })]));
    side.appendChild(el('h2', { text: 'Modules' }));
    WS.views.filter(function (v) { return v.n; }).forEach(function (v) {
      var act = WS.activities.filter(function (a) { return a.module === v.id; })[0];
      var done = act && WS.progress.isDone(act.id);
      side.appendChild(link(v, [el('span', { 'class': 'num', text: String(v.n) }), el('span', { text: v.nav })],
        el('span', { 'class': 'min' }, [done ? el('span', { 'class': 'tick', text: 'Done ' }) : null, v.minutes + ' min'])));
    });
    group('Resources', ['summary', 'glossary', 'references']);
    (WS.extraNav || []).forEach(function (g) { group(g.title, g.ids); });
    markCurrent();
  }
  function markCurrent() {
    WS.$$('a[data-view]', side).forEach(function (a) {
      if (current && a.getAttribute('data-view') === current.id) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });
  }
  function paintProgress() {
    var done = WS.progress.count(), total = WS.activities.length;
    WS.$('#progressFill').style.width = Math.round((done / total) * 100) + '%';
    WS.$('#progressText').textContent = done + ' of ' + total + ' activities';
    WS.$('#progressBar').setAttribute('aria-valuenow', String(done));
    buildSide();
  }

  /* ---- Rendering ---- */
  function steps() { return WS.$$('.step', main); }
  function render() {
    var route = parseHash();
    var view = WS.view(route.id);
    var idx, list, nav;
    current = view;
    if (WS.edition) { WS.edition.beforeRender(); }
    main.innerHTML = view.html();
    document.body.setAttribute('data-view', view.id);
    document.title = view.title + ' | Breaking and Defending AI Chatbots';
    view.init(main);
    if (WS.edition) { WS.edition.afterRender(main, view); }
    ui.wireFigures(main);

    list = steps();
    if (list.length) {
      nav = el('ul', { 'class': 'steps-nav no-print', 'aria-label': 'Steps in this module' });
      list.forEach(function (s) {
        nav.appendChild(el('li', {}, [el('a', { href: '#' + view.id + '/' + s.getAttribute('data-step'), text: s.getAttribute('data-label') })]));
      });
      main.insertBefore(nav, list[0]);
    }

    idx = ORDER.indexOf(view.id);
    if (idx !== -1) {
      main.appendChild(el('div', { 'class': 'pager no-print' }, [
        idx > 0 ? el('a', { 'class': 'btn', href: '#' + ORDER[idx - 1], text: 'Previous' }) : el('span'),
        idx < ORDER.length - 1 ? el('a', { 'class': 'btn primary', href: '#' + ORDER[idx + 1], text: idx === 0 ? 'Start Module 1' : 'Next' }) : el('span')
      ]));
    } else {
      main.appendChild(el('div', { 'class': 'pager no-print' }, [el('a', { 'class': 'btn', href: '#home', text: 'Back to Start' }), el('span')]));
    }
    main.appendChild(el('p', { 'class': 'foot', text: 'Educational simulation for the workshop "Breaking and Defending AI Chatbots". No data leaves your browser.' }));

    stepIndex = 0;
    if (route.step) {
      list.forEach(function (s, i) { if (s.getAttribute('data-step') === route.step) { stepIndex = i; } });
    }
    document.body.classList.remove('menu-open');
    markCurrent();
    paintSteps();
    if (route.step && list[stepIndex] && !presenting) { list[stepIndex].scrollIntoView(); }
    else { window.scrollTo(0, 0); }
    try { main.focus({ preventScroll: true }); } catch (e) { main.focus(); }
  }

  /* ---- Presentation view: one step per screen ---- */
  function paintSteps() {
    var list = steps();
    list.forEach(function (s, i) { s.classList.toggle('active', i === stepIndex); });
    WS.$$('.steps-nav a', main).forEach(function (a, i) { a.classList.toggle('on', presenting && i === stepIndex); });
    var where = WS.$('#presentWhere');
    if (where && current) {
      where.textContent = (current.n ? 'Module ' + current.n + ': ' : '') + current.title + (list.length ? '  |  ' + list[stepIndex].getAttribute('data-label') + ' (' + (stepIndex + 1) + ' of ' + list.length + ')' : '');
    }
  }
  function move(delta) {
    var list = steps(), idx = ORDER.indexOf(current.id), target;
    if (list.length && stepIndex + delta >= 0 && stepIndex + delta < list.length) {
      stepIndex += delta; paintSteps(); window.scrollTo(0, 0); return;
    }
    if (idx === -1) { return; }
    target = ORDER[idx + delta];
    if (!target || target === 'summary') { return; }
    if (delta < 0) { pendingLast = true; }
    window.location.hash = '#' + target;
  }
  function setPresenting(on) {
    presenting = on;
    document.body.classList.toggle('present', on);
    WS.$('#presentBtn').setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) {
      try { if (document.documentElement.requestFullscreen) { document.documentElement.requestFullscreen().catch(function () {}); } } catch (e) { /* fullscreen is optional */ }
    } else {
      try { if (document.fullscreenElement && document.exitFullscreen) { document.exitFullscreen().catch(function () {}); } } catch (e2) { /* nothing to leave */ }
    }
    paintSteps();
    window.scrollTo(0, 0);
  }
  function onKey(e) {
    var tag = (e.target && e.target.tagName) || '';
    if (!presenting) { return; }
    if (e.key === 'Escape') { setPresenting(false); return; }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) { return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); move(1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); move(-1); }
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    WS.store.set('theme', theme);
    WS.$('#themeBtn').textContent = theme === 'dark' ? 'Light theme' : 'Dark theme';
  }

  WS.start = function () {
    main = WS.$('#main'); side = WS.$('#sideLinks');
    if (WS.edition) { WS.edition.mount(); }
    /* On small screens the buttons of the top bar move into the menu, so the bar stays one row. */
    var small = window.matchMedia('(max-width: 860px)');
    function placeControls() { (small.matches ? WS.$('#sideControls') : WS.$('.top')).appendChild(WS.$('#topControls')); }
    placeControls();
    if (small.addEventListener) { small.addEventListener('change', placeControls); } else if (small.addListener) { small.addListener(placeControls); }

    setTheme(WS.store.get('theme', 'light'));
    WS.$('#themeBtn').addEventListener('click', function () { setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });
    WS.$('#presentBtn').addEventListener('click', function () { setPresenting(!presenting); });
    WS.$('#presentExit').addEventListener('click', function () { setPresenting(false); });
    WS.$('#presentPrev').addEventListener('click', function () { move(-1); });
    WS.$('#presentNext').addEventListener('click', function () { move(1); });
    WS.$('#menuBtn').addEventListener('click', function () { document.body.classList.toggle('menu-open'); });
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', function () {
      render();
      if (pendingLast) { pendingLast = false; stepIndex = Math.max(0, steps().length - 1); paintSteps(); }
    });
    WS.progress.onChange(paintProgress);
    paintProgress();
    render();
  };
})();
