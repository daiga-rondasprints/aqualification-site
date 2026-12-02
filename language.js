/*
 * Language routing and selector for the Latvian (root) and English (/en/) pages.
 * Loaded synchronously in <head> so that a redirect happens before the page paints.
 *
 * Resolution on Latvian pages: ?lang= query -> saved choice -> primary browser language.
 * English pages never redirect, so a shared /en/ link always shows English.
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'aq-lang';
  var BOT_PATTERN = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse/i;

  function validLang(value) {
    return value === 'lv' || value === 'en' ? value : null;
  }

  function browserLang(languages) {
    var first = languages && languages[0];
    if (!first) return 'lv';
    return /^lv(-|$)/i.test(first) ? 'lv' : 'en';
  }

  function resolveLang(options) {
    return validLang(options.query) || validLang(options.stored) || browserLang(options.languages);
  }

  // "/", "/index.html" -> "/en/"; "/page.html" -> "/en/page.html"
  function toEnPath(pathname) {
    if (/\/en\/[^\/]*$/.test(pathname)) return pathname;
    var slash = pathname.lastIndexOf('/');
    var file = pathname.slice(slash + 1);
    if (file === 'index.html') file = '';
    return pathname.slice(0, slash + 1) + 'en/' + file;
  }

  // "/en/" -> "/"; "/en/page.html" -> "/page.html"
  function toLvPath(pathname) {
    return pathname.replace(/\/en\/(?=[^\/]*$)/, '/');
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    validLang: validLang,
    browserLang: browserLang,
    resolveLang: resolveLang,
    toEnPath: toEnPath,
    toLvPath: toLvPath
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var doc = document;
  var html = doc.documentElement;
  var pageLang = html.lang === 'en' ? 'en' : 'lv';
  html.className += (html.className ? ' ' : '') + 'js';

  function readStored() {
    try { return validLang(root.localStorage.getItem(STORAGE_KEY)); } catch (e) { return null; }
  }

  function saveLang(lang) {
    try { root.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage blocked */ }
  }

  var params;
  try { params = new URLSearchParams(root.location.search); } catch (e) { params = null; }
  var query = params ? validLang(params.get('lang')) : null;
  if (query) saveLang(query);
  var stored = readStored();

  if (pageLang === 'lv' && !BOT_PATTERN.test(root.navigator.userAgent || '')) {
    var navLangs = root.navigator.languages && root.navigator.languages.length
      ? root.navigator.languages
      : [root.navigator.language];
    if (resolveLang({ query: query, stored: stored, languages: navLangs }) === 'en') {
      if (params) params.delete('lang');
      var search = params && params.toString() ? '?' + params.toString() : '';
      root.location.replace(toEnPath(root.location.pathname) + search + root.location.hash);
      return;
    }
  }

  // The choice is remembered, so the ?lang= marker is no longer needed in the address bar.
  var keepQuery = query && stored !== query;
  if (query && !keepQuery && params && root.history && root.history.replaceState) {
    params.delete('lang');
    var cleanSearch = params.toString() ? '?' + params.toString() : '';
    root.history.replaceState(null, '', root.location.pathname + cleanSearch + root.location.hash);
  }

  function isInternalPageLink(href) {
    return href && !/^(?:[a-z]+:|\/\/|#)/i.test(href);
  }

  function withLang(href, lang) {
    var hashIndex = href.indexOf('#');
    var hash = hashIndex >= 0 ? href.slice(hashIndex) : '';
    var base = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
    if (/[?&]lang=/.test(base)) return href;
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'lang=' + lang + hash;
  }

  function init() {
    // Storage is unavailable: carry the explicit choice through internal links instead.
    if (keepQuery) {
      Array.prototype.forEach.call(doc.querySelectorAll('a[href]:not([data-lang-option])'), function (a) {
        var href = a.getAttribute('href');
        if (isInternalPageLink(href)) a.setAttribute('href', withLang(href, query));
      });
    }

    Array.prototype.forEach.call(doc.querySelectorAll('[data-lang-switch]'), function (details) {
      details.addEventListener('click', function (event) {
        var option = event.target.closest && event.target.closest('[data-lang-option]');
        if (!option) return;
        saveLang(option.getAttribute('data-lang-option'));
        var href = option.getAttribute('href');
        if (root.location.hash && href.indexOf('#') < 0) option.setAttribute('href', href + root.location.hash);
      });
      details.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && details.open) {
          details.open = false;
          details.querySelector('summary').focus();
        }
      });
    });

    doc.addEventListener('click', function (event) {
      Array.prototype.forEach.call(doc.querySelectorAll('[data-lang-switch][open]'), function (details) {
        if (!details.contains(event.target)) details.open = false;
      });
    });
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : this);
