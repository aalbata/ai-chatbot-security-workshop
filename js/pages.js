/* Views: glossary and references. */
(function () {
  'use strict';
  var WS = window.WS, ui = WS.ui;

  WS.register({
    id: 'glossary', nav: 'Glossary', title: 'Glossary',
    html: function () {
      return '<p class="kicker">Reference</p><h1>Glossary</h1><div class="tablewrap"><table><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody>' +
        WS.content.glossary.map(function (g) { return '<tr><th scope="row">' + g[0] + '</th><td>' + g[1] + '</td></tr>'; }).join('') + '</tbody></table></div>';
    },
    init: function () {}
  });

  WS.register({
    id: 'references', nav: 'References', title: 'References and further reading',
    html: function () {
      return '<p class="kicker">Reference</p><h1>References and further reading</h1>' +
        '<p>These sources describe established security principles for applications built on language models. The links are optional reading. No lab on this site needs them.</p>' +
        '<ol>' + WS.content.references.map(function (r) {
          return '<li><strong>' + ui.esc(r.t) + '.</strong> ' + ui.esc(r.by) + '. <a href="' + r.url + '" target="_blank" rel="noopener noreferrer">' + r.url + '</a><br><span class="small">' + r.note + '</span></li>';
        }).join('') + '</ol>' +
        '<div class="note"><strong>Principles and simulation.</strong> The principles above come from the cited sources. The behavior of UniBot on this site is an illustration written for teaching. It is not taken from any of these sources and does not measure any real system.</div>';
    },
    init: function () {}
  });
})();
