'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { total } = require('../src/b/cart');

test('total sums prices from the catalog', () => {
  assert.strictEqual(total([{ id: 1, qty: 1 }, { id: 2, qty: 2 }]), 97);
});
