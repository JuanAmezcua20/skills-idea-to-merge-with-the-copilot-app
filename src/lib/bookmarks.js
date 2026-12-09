/** @typedef {{ url: string, slug: string }} Bookmark */

const slugAlphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/**
 * @param {string} input
 * @returns {string | null}
 */
export function normalizeUrl(input) {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `${trimmed.startsWith('//') ? 'https:' : 'https://'}${trimmed.replace(/^\/\//, '')}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * @param {string | null} raw
 * @returns {Bookmark[]}
 */
export function parseBookmarks(raw) {
  if (!raw) return [];

  try {
    /** @type {unknown} */
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item) => {
      if (typeof item !== 'object' || item === null) return false;
      const { url, slug } = item;
      return (
        typeof url === 'string' &&
        normalizeUrl(url) === url &&
        typeof slug === 'string' &&
        /^mona-[0-9A-Za-z]+$/.test(slug)
      );
    });
  } catch {
    return [];
  }
}

/**
 * @param {Bookmark} bookmark
 * @returns {string}
 */
export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

/**
 * @param {number} value
 * @returns {string}
 */
export function encodeBase62(value) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError('Base62 input must be a non-negative safe integer.');
  }
  if (value === 0) return '0';

  let remaining = value;
  let encoded = '';
  while (remaining > 0) {
    encoded = slugAlphabet[remaining % 62] + encoded;
    remaining = Math.floor(remaining / 62);
  }
  return encoded;
}
