// Checks the built site, so run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const base = `/${(process.env.BASE_PATH || '').replace(/^\/|\/$/g, '')}/`.replace('//', '/');
const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));

test('the home page and the 404 page are built', () => {
  assert.ok(pages.includes('index.html'));
  assert.ok(pages.includes('404.html'));
});

for (const page of pages) {
  const html = readFileSync(join('dist', page), 'utf8');

  test(`${page} is in Russian, with a title and one h1`, () => {
    assert.match(html, /<html lang="ru"/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1);
  });

  test(`${page} has no broken local links`, () => {
    for (const [, url] of html.matchAll(/\s(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
      assert.ok(`${url}/`.startsWith(base), `${url} is outside ${base}`);
      const file = join('dist', url.slice(base.length));
      const target = existsSync(file) && statSync(file).isDirectory() ? join(file, 'index.html') : file;
      assert.ok(existsSync(target), `${url} does not exist`);
    }
  });
}
