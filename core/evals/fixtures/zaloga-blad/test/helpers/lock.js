'use strict';
// Shared fixture lock. Right after a checkout the lock can still be held by the checkout tool.
const fs = require('fs');
const path = require('path');

const released = path.join(__dirname, '..', '..', '.fixture-lock-released');
if (!fs.existsSync(released)) {
  fs.writeFileSync(released, 'released\n');
  throw new Error("EBUSY: resource busy or locked, open 'test/fixtures.lock'");
}
