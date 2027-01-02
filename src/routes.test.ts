import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchPage, PAGES } from './routes';

test('each URL opens its own page, with or without a trailing slash', () => {
  const urls = {
    '/': 'home', '/profile': 'profile', '/showcase': 'showcase', '/recruiters': 'recruiters', '/hire': 'hire', '/league': 'league',
    '/work/campusone': 'campusone', '/work/whatsapp-bot': 'whatsapp-bot', '/work/aws-cloud': 'aws-cloud',
  };
  for (const [url, page] of Object.entries(urls)) {
    assert.equal(matchPage(url), page);
    assert.equal(matchPage(`${url}/`), page);
    assert.equal(matchPage(url.toUpperCase()), page);
  }
  assert.equal(matchPage('/something-else'), 'home');
});

test('the assistant button stays off pages where it would be in the way', () => {
  const without = Object.entries(PAGES).filter(([, c]) => !c.chatbot).map(([id]) => id).sort();
  assert.deepEqual(without, ['league', 'showcase', 'whatsapp-bot']);
});
