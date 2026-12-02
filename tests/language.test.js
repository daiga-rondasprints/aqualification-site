// Run from the repo root with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const lang = require('../language.js');

test('primary browser language picks the site language', () => {
  assert.equal(lang.browserLang(['lv']), 'lv');
  assert.equal(lang.browserLang(['lv-LV', 'en-US']), 'lv');
  assert.equal(lang.browserLang(['LV-lv']), 'lv');
  assert.equal(lang.browserLang(['en-GB', 'lv']), 'en');
  assert.equal(lang.browserLang(['de-DE']), 'en');
  assert.equal(lang.browserLang(['lt-LT']), 'en');
  assert.equal(lang.browserLang([]), 'lv');
  assert.equal(lang.browserLang(undefined), 'lv');
});

test('query beats saved choice, which beats the browser language', () => {
  assert.equal(lang.resolveLang({ query: 'lv', stored: 'en', languages: ['en-US'] }), 'lv');
  assert.equal(lang.resolveLang({ query: null, stored: 'lv', languages: ['en-US'] }), 'lv');
  assert.equal(lang.resolveLang({ query: null, stored: 'en', languages: ['lv-LV'] }), 'en');
  assert.equal(lang.resolveLang({ query: null, stored: null, languages: ['en-US'] }), 'en');
});

test('invalid query or saved values are ignored', () => {
  assert.equal(lang.resolveLang({ query: 'ru', stored: 'xx', languages: ['lv'] }), 'lv');
  assert.equal(lang.resolveLang({ query: '', stored: '', languages: ['fr'] }), 'en');
});

test('Latvian paths map to their English equivalents', () => {
  assert.equal(lang.toEnPath('/'), '/en/');
  assert.equal(lang.toEnPath('/index.html'), '/en/');
  assert.equal(lang.toEnPath('/ogre-turtle-swim-2025.html'), '/en/ogre-turtle-swim-2025.html');
  assert.equal(lang.toEnPath('/en/'), '/en/');
  assert.equal(lang.toEnPath('/repo/'), '/repo/en/');
});

test('English paths map back to Latvian', () => {
  assert.equal(lang.toLvPath('/en/'), '/');
  assert.equal(lang.toLvPath('/en/ogre-turtle-swim-2025.html'), '/ogre-turtle-swim-2025.html');
  assert.equal(lang.toLvPath('/'), '/');
});
