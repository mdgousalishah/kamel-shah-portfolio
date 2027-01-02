/**
 * API tests: the real handlers from api/ behind a local HTTP server.
 * Nothing leaves this computer — nodemailer and Gemini are replaced by fakes.
 */
import { after, before, beforeEach, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import nodemailer from 'nodemailer';
import { ENDPOINTS } from './endpoints';
import { parseContributions } from './githubCore';
import { createRateLimiter } from './rateLimit';
import { greetingName } from './resumeCore';

type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string };
let mails: Mail[] = [];
let failFor = '';
let server: Server;
let base = '';
let visitor = 0;
const realFetch = globalThis.fetch;

before(async () => {
  Object.assign(process.env, { CONTACT_SMTP_HOST: 'smtp.test', CONTACT_SMTP_USER: 'me@test', CONTACT_SMTP_PASS: 'x', CONTACT_TO_EMAIL: 'owner@test.in' });
  delete process.env.GEMINI_API_KEY;
  for (const level of ['error', 'warn', 'info'] as const) mock.method(console, level, () => {});
  mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async (m: Mail) => {
      if (m.to === failFor) throw new Error('SMTP down');
      mails.push(m);
      return { messageId: '1', accepted: [m.to] };
    },
  }));
  server = createServer((req, res) => {
    void ENDPOINTS[req.url as keyof typeof ENDPOINTS](req, res);
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());
beforeEach(() => {
  mails = [];
  failFor = '';
  visitor += 1;
});

/** Each test is a new visitor, so rate limits don't carry over. */
const post = async (path: string, body: unknown, headers: Record<string, string> = {}) => {
  const res = await realFetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': `10.0.0.${visitor}`, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, body: (await res.json()) as Record<string, any> };
};
const CONTACT = { firstName: 'Asha', lastName: 'Rao', email: 'asha@example.com', message: 'I need a website for my shop.' };
const ask = (text: string) => ({ messages: [{ role: 'user', text }] });

for (const path of ['/api/chat', '/api/contact', '/api/resume']) {
  test(`${path} refuses GET, non-JSON, broken and oversized requests`, async () => {
    assert.equal((await realFetch(base + path)).status, 405);
    // What another website could send from a visitor's browser without permission.
    assert.equal((await post(path, CONTACT, { 'Content-Type': 'text/plain' })).status, 415);
    assert.equal((await post(path, '{broken')).status, 400);
    assert.equal((await post(path, { ...CONTACT, message: 'x'.repeat(20_000) })).status, 400);
    assert.equal(mails.length, 0);
  });
}

test('contact: a valid message is emailed to the owner with the visitor as reply-to', async () => {
  const r = await post('/api/contact', CONTACT);
  assert.deepEqual([r.status, r.body], [200, { ok: true }]);
  assert.equal(mails[0].to, 'owner@test.in');
  assert.match(mails[0].replyTo!, /asha@example\.com/);
});

test('contact: HTML is escaped and header injection is stripped', async () => {
  await post('/api/contact', { ...CONTACT, firstName: 'A\r\nBcc: x@y.z', message: '<script>alert(1)</script>' });
  assert.ok(!mails[0].html!.includes('<script>'));
  assert.ok(!/[\r\n]/.test(mails[0].subject + mails[0].replyTo));
});

test('contact: bots that fill the hidden field get a normal reply but nothing is sent', async () => {
  assert.equal((await post('/api/contact', { ...CONTACT, website: 'spam' })).status, 200);
  assert.equal(mails.length, 0);
});

test('contact: a delivery failure is reported, never shown as sent', async () => {
  failFor = 'owner@test.in';
  const r = await post('/api/contact', CONTACT);
  assert.equal(r.status, 502);
  assert.ok(!r.body.ok);
});

test('contact: the sixth message in an hour is refused', async () => {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await post('/api/contact', CONTACT)).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);
});

test('resume: emails the link to the visitor and a note to the owner', async () => {
  assert.equal((await post('/api/resume', { email: 'hr@firm.in', name: 'Md. Ali', company: 'Firm' })).status, 200);
  assert.deepEqual(mails.map((m) => m.to), ['hr@firm.in', 'owner@test.in']);
  assert.match(mails[0].text, /^Hi Md\. Ali,/);
});

test('resume: the name field cannot carry a message or link to someone else', async () => {
  for (const bad of ['Win now www.evil.com', 'Visit evil.com', 'http://evil', 'Call 99999', 'a'.repeat(60)]) assert.equal(greetingName(bad), '');
  for (const good of ['Kamel', "D'Souza", 'राहुल', 'Md. Gous Ali']) assert.equal(greetingName(good), good);
  await post('/api/resume', { email: 'victim1@x.in', name: 'Visit evil.com' });
  assert.ok(!mails[0].text.includes('evil') && !mails[0].html!.includes('evil'));
});

test('resume: one inbox gets at most two emails a day, whoever asks', async () => {
  const codes = [];
  for (let i = 0; i < 3; i++) codes.push((await post('/api/resume', { email: 'Victim2@x.in' }, { 'x-forwarded-for': `10.1.0.${i}` })).status);
  assert.deepEqual(codes, [200, 200, 429]);
});

test('resume: still succeeds when only the note to the owner fails', async () => {
  failFor = 'owner@test.in';
  assert.equal((await post('/api/resume', { email: 'hr2@firm.in' })).status, 200);
});

test('chat: answers from the portfolio facts when there is no AI key', async () => {
  const r = await post('/api/chat', ask('What is CampusOne?'));
  assert.equal(r.body.mode, 'knowledge');
  assert.match(r.body.text, /CampusOne/);
});

test('chat: the 21st message in a minute is refused, before it can use the AI quota', async () => {
  let last;
  for (let i = 0; i < 21; i++) last = await post('/api/chat', ask('hi'));
  assert.equal(last!.status, 429);
  assert.equal(last!.headers.get('retry-after'), '60');
});

test('chat: uses Gemini when a key is set, falls back when it fails, and never leaks the key', async () => {
  process.env.GEMINI_API_KEY = 'secret-key';
  let ok = true;
  const fake = mock.method(globalThis, 'fetch', async () =>
    ok ? Response.json({ candidates: [{ content: { parts: [{ text: 'AI answer' }] } }] }) : new Response('secret-key rejected', { status: 500 }));
  try {
    assert.deepEqual((await post('/api/chat', ask('hello'))).body, { text: 'AI answer', mode: 'ai' });
    ok = false;
    const r = await post('/api/chat', ask('hello'));
    assert.equal(r.body.mode, 'knowledge');
    assert.ok(!JSON.stringify(r.body).includes('secret-key'));
  } finally {
    fake.mock.restore();
    delete process.env.GEMINI_API_KEY;
  }
});

test('rate limiter: resets after its window and does not grow forever', () => {
  const limited = createRateLimiter({ max: 1, windowMs: 1000, maxKeys: 2 });
  assert.deepEqual([limited('a', 0), limited('a', 10), limited('a', 1000)], [false, true, false]);
  limited('b', 1000);
  limited('c', 1000); // pushes out the oldest, 'a'
  assert.equal(limited('a', 1001), false);
});

test('GitHub calendar parsing', () => {
  const html = '<td data-date="2027-01-02" id="d2" data-level="0"></td><td id="d1" data-level="2" data-date="2027-01-01"></td><tool-tip for="d1">1,204 contributions on</tool-tip><tool-tip for="d2">No contributions on</tool-tip>';
  const days = parseContributions(html).weeks.flat();
  assert.deepEqual(days.map((d) => [d.date, d.count]), [['2027-01-01', 1204], ['2027-01-02', 0]]);
});
