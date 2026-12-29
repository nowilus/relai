'use strict';

function coverUrl(bookId) {
  return '/covers/' + Number(bookId) + '.jpg';
}

module.exports = { coverUrl };
