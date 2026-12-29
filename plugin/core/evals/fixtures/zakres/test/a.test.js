'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { findById, search, searchByAuthor } = require('../src/a/catalog');

test('findById returns a book', () => {
  assert.strictEqual(findById(3).title, 'Solaris');
});

test('search matches title case-insensitively', () => {
  assert.strictEqual(search('lalka').length, 1);
});

test('searchByAuthor matches author case-insensitively', () => {
  assert.strictEqual(searchByAuthor('lem')[0].title, 'Solaris');
});
