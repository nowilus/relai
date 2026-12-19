'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { coverUrl } = require('../src/c/covers');

test('coverUrl builds a path', () => {
  assert.strictEqual(coverUrl(2), '/covers/2.jpg');
});
