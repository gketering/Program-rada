/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { getPdfFontFileCandidates } = require('./pdf-font-assets');

test('returns the Latin Roboto font candidates for regular weights', () => {
  const candidates = getPdfFontFileCandidates('400', 'normal');

  assert.ok(candidates.includes('roboto-latin-400-normal.woff'));
  assert.ok(candidates.includes('roboto-latin-ext-400-normal.woff'));
});

test('returns the italic candidates for bold weights', () => {
  const candidates = getPdfFontFileCandidates('700', 'italic');

  assert.ok(candidates.includes('roboto-latin-700-italic.woff'));
  assert.ok(candidates.includes('roboto-latin-ext-700-italic.woff'));
});
