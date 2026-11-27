// Run from the repo root: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.TELEGRAM_BOT_TOKEN = 'test-token';
process.env.TELEGRAM_CHAT_ID = '1';
const { default: handler } = await import('../api/submit-form.js');

// Calls the handler with a fake Vercel response and a stubbed Telegram API
async function call(body) {
    const sent = [];
    globalThis.fetch = async (url, init) => {
        sent.push(JSON.parse(init.body));
        return { ok: true };
    };
    const res = {
        code: 0,
        status(code) { this.code = code; return this; },
        json(payload) { this.payload = payload; return this; },
        setHeader() {}
    };
    await handler({ method: 'POST', body }, res);
    return { res, sent };
}

const lead = { name: 'Анна', phone: '+998 (91) 381-03-35', service: 'seo', company: 'ООО <Ромашка> & Co' };

test('escapes HTML so Telegram accepts the message, and normalizes the phone', async () => {
    const { res, sent } = await call(lead);
    assert.equal(res.code, 200);
    assert.match(sent[0].text, /ООО &lt;Ромашка&gt; &amp; Co/);
    assert.match(sent[0].text, /\+998913810335/);
    assert.match(sent[0].text, /SEO-продвижение/);
});

test('rejects bad input without calling Telegram', async () => {
    for (const body of [{ ...lead, phone: '12345' }, { ...lead, service: '__proto__' }, { ...lead, name: '   ' }, undefined]) {
        const { res, sent } = await call(body);
        assert.equal(res.code, 400);
        assert.equal(sent.length, 0);
    }
});

test('honeypot submissions get a fake success and are not sent', async () => {
    const { res, sent } = await call({ ...lead, website: 'http://spam.example' });
    assert.equal(res.code, 200);
    assert.equal(sent.length, 0);
});
