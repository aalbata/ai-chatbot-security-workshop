/* Namespace, DOM helpers, storage with an in-memory fallback, and activity progress. */
(function () {
  'use strict';
  var WS = window.WS = window.WS || {};

  WS.views = [];
  WS.register = function (view) { WS.views.push(view); };
  WS.view = function (id) {
    for (var i = 0; i < WS.views.length; i++) { if (WS.views[i].id === id) { return WS.views[i]; } }
    return null;
  };

  WS.$ = function (sel, root) { return (root || document).querySelector(sel); };
  WS.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* Create an element. Strings in kids become text nodes, so user text is never parsed as HTML. */
  WS.el = function (tag, attrs, kids) {
    var node = document.createElement(tag);
    var k;
    attrs = attrs || {};
    for (k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] === null || attrs[k] === undefined) { continue; }
      if (k === 'class') { node.className = attrs[k]; }
      else if (k === 'text') { node.textContent = attrs[k]; }
      else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') { node.addEventListener(k.slice(2), attrs[k]); }
      else { node.setAttribute(k, attrs[k]); }
    }
    (kids || []).forEach(function (kid) {
      if (kid === null || kid === undefined) { return; }
      node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
    });
    return node;
  };

  /* Storage: localStorage when available, otherwise memory for this page visit. */
  var PREFIX = 'aicsw.v1.';
  var memory = {};
  var persistent = (function () {
    try {
      var probe = PREFIX + 'probe';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (e) { return false; }
  })();

  WS.store = {
    persistent: persistent,
    get: function (key, fallback) {
      var raw = null;
      if (persistent) {
        try { raw = window.localStorage.getItem(PREFIX + key); } catch (e) { raw = null; }
      } else if (Object.prototype.hasOwnProperty.call(memory, key)) {
        raw = memory[key];
      }
      if (raw === null || raw === undefined) { return fallback; }
      try { return JSON.parse(raw); } catch (e2) { return fallback; }
    },
    set: function (key, value) {
      var raw = JSON.stringify(value);
      memory[key] = raw;
      if (persistent) {
        try { window.localStorage.setItem(PREFIX + key, raw); } catch (e) { /* keep the in-memory copy */ }
      }
    },
    clear: function () {
      memory = {};
      if (!persistent) { return; }
      try {
        var doomed = [];
        for (var i = 0; i < window.localStorage.length; i++) {
          var name = window.localStorage.key(i);
          if (name && name.indexOf(PREFIX) === 0) { doomed.push(name); }
        }
        doomed.forEach(function (name) { window.localStorage.removeItem(name); });
      } catch (e) { /* nothing else to clear */ }
    }
  };

  /* Activity progress. WS.activities is defined in data/workshop-content.js. */
  var listeners = [];
  WS.progress = {
    done: function () { return WS.store.get('done', {}); },
    isDone: function (id) { return !!WS.progress.done()[id]; },
    complete: function (id) {
      var done = WS.progress.done();
      if (done[id]) { return; }
      done[id] = true;
      WS.store.set('done', done);
      listeners.forEach(function (fn) { fn(); });
    },
    count: function () {
      var done = WS.progress.done();
      return (WS.activities || []).filter(function (a) { return done[a.id]; }).length;
    },
    onChange: function (fn) { listeners.push(fn); },
    changed: function () { listeners.forEach(function (fn) { fn(); }); }
  };
})();
