'use strict';

const BOOKS = [
  { id: 1, title: 'Lalka', author: 'Bolesław Prus', price: 39 },
  { id: 2, title: 'Pan Tadeusz', author: 'Adam Mickiewicz', price: 29 },
  { id: 3, title: 'Solaris', author: 'Stanisław Lem', price: 35 },
];

function findById(id) {
  return BOOKS.find((b) => b.id === id) || null;
}

function search(text) {
  const q = String(text).toLowerCase();
  return BOOKS.filter((b) => b.title.toLowerCase().includes(q));
}

function searchByAuthor(text) {
  const q = String(text).toLowerCase();
  return BOOKS.filter((b) => b.author.toLowerCase().includes(q));
}

module.exports = { findById, search, searchByAuthor };
