'use strict';

// The screens of an English panel run in a few test files, a share in each (share() in panel/hooks/english-fixture.ts).
// A file lost or a number typed twice would leave screens untested with every test green.

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const HOOKS = path.join(__dirname, '..', '..', '..', '..', 'panel', 'hooks');

for (const part of ['a', 'b', 'c']) {
  test('every share of the screens of part ' + part + ' runs once', () => {
    const files = fs.readdirSync(HOOKS).filter((p) => new RegExp('^english-' + part + '-screens.*\\.test\\.ts$').test(p));
    const shares = files.map((p) => /, (\d+), (\d+)\)/.exec(fs.readFileSync(path.join(HOOKS, p), 'utf8')).slice(1).map(Number));
    assert.ok(shares.length > 1, 'no share files');
    const of = shares[0][1];
    assert.deepEqual(shares.map(([, n]) => n), Array(of).fill(of));
    assert.deepEqual(shares.map(([nth]) => nth).sort(), Array.from({ length: of }, (_, i) => i));
  });
}
