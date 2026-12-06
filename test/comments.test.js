import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getComment } from '../src/comments.js';

test('finds a slash comment at the start of a line', () => {
  assert.equal(getComment('// hi', 'slash'), 'hi');
  assert.equal(getComment('    //hi there', 'slash'), 'hi there');
});

test('finds a slash comment after code', () => {
  assert.equal(getComment('x = 1; // hi', 'slash'), 'hi');
});

test('finds comments after regex with quote characters', () => {
  assert.equal(
    getComment(`const quotes = /["']/; // I'll clean this up later`, 'slash'),
    "I'll clean this up later"
  );
});

test('finds comments after regex passed to replace', () => {
  assert.equal(
    getComment(
      `const text = value.replace(/'/g, "x"); // let me escape this`,
      'slash'
    ),
    'let me escape this'
  );
});

test('finds comments after regex with slashes inside character classes', () => {
  assert.equal(
    getComment(`const pattern = /[/"']/; // character class`, 'slash'),
    'character class'
  );
});

test('finds comments after regex with escaped slashes', () => {
  assert.equal(
    getComment(String.raw`const pattern = /foo\/bar/; // escaped slash`, 'slash'),
    'escaped slash'
  );
});

test('finds comments after division', () => {
  assert.equal(
    getComment('const half = total / 2; // division', 'slash'),
    'division'
  );
});

test('finds comments after regex following a comma', () => {
  assert.equal(
    getComment(`const result = fn(value, /["']/); // after comma`, 'slash'),
    'after comma'
  );
});

test('finds comments after regex following a colon', () => {
  assert.equal(
    getComment(`const config = { pattern: /["']/ }; // after colon`, 'slash'),
    'after colon'
  );
});

test('finds comments after regex at the start of a line', () => {
  assert.equal(
    getComment(`/["']/; // line start`, 'slash'),
    'line start'
  );
});

test('finds comments after regex following return', () => {
  assert.equal(
    getComment(`return /["']/; // returned regex`, 'slash'),
    'returned regex'
  );
});

test('does not mistake division after a property named return for regex', () => {
  assert.equal(
    getComment('const half = object.return / 2; // division', 'slash'),
    'division'
  );
});

test('ignores // inside a string', () => {
  assert.equal(getComment('url = "https://a.io"', 'slash'), null);
  assert.equal(getComment("fetch('http://x.io/a') // load", 'slash'), 'load');
});

test('finds block comment lines', () => {
  assert.equal(getComment(' * hi', 'slash'), 'hi');
  assert.equal(getComment('/* hi */', 'slash'), 'hi');
  assert.equal(getComment('/** hi', 'slash'), 'hi');
  assert.equal(getComment('{/* Header */}', 'slash'), 'Header');
  assert.equal(getComment('  {/* ... existing code ... */}  ', 'slash'), '... existing code ...');
});

test('finds hash comments and ignores # inside strings', () => {
  assert.equal(getComment('# hi', 'hash'), 'hi');
  assert.equal(getComment('x = 1  # hi', 'hash'), 'hi');
  assert.equal(getComment('color: "#fff"', 'hash'), null);
  assert.equal(getComment('#!/usr/bin/env python', 'hash'), null);
});

test('finds dash comments', () => {
  assert.equal(getComment('-- hi', 'dash'), 'hi');
});

test('returns null when there is no comment', () => {
  assert.equal(getComment('const a = b - c;', 'slash'), null);
  assert.equal(getComment('a = b', 'hash'), null);
});
