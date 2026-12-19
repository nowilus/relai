'use strict';

const { findById } = require('../a/catalog');

function total(items) {
  return items.reduce((sum, item) => {
    const book = findById(item.id);
    return book ? sum + book.price * item.qty : sum;
  }, 0);
}

module.exports = { total };
