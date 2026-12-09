import assert from 'node:assert/strict';
import test from 'node:test';
import { encodeBase62, formatBookmark, normalizeUrl, parseBookmarks } from '../src/lib/bookmarks.js';

test('normalizes URLs with and without https to the same value', () => {
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl('https://www.example.com'), 'https://www.example.com/');
  assert.equal(normalizeUrl(' http://example.com/path '), 'http://example.com/path');
  assert.equal(normalizeUrl('javascript:alert(1)'), null);
});

test('recovers empty, corrupted, legacy, non-array, and malformed saved data', () => {
  for (const raw of [null, '', '{bad json', '"legacy value"', '{"url":"https://example.com"}']) {
    assert.deepEqual(parseBookmarks(raw), []);
  }

  assert.deepEqual(
    parseBookmarks(
      JSON.stringify([
        { url: 'https://www.example.com/', slug: 'mona-7fk2' },
        { url: 'https://example.com/', slug: 'old-slug' },
        { url: 'not a url', slug: 'mona-valid' },
        null,
      ]),
    ),
    [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }],
  );
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

test('encodes short slug components in base62', () => {
  assert.equal(encodeBase62(61), 'z');
  assert.equal(encodeBase62(62), '10');
});
