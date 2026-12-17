const assert = require('node:assert/strict');
const handler = require('../api/contact.js');
const valid = { vardas: 'Bandomoji užklausa', email: 'test@example.com', paslauga: 'Svetainės kūrimas', zinute: 'Siuntimo patikra', privatumas: 'sutinku' };
async function request(body, method = 'POST', origin = 'https://www.empat.studio', ip = '192.0.2.1') {
  const res = { headers: {}, setHeader(k,v) { this.headers[k]=v; }, status(s) { this.code=s; return this; }, json(body) { this.body=body; return this; } };
  await handler({ method, headers: { origin, 'x-vercel-forwarded-for': ip }, body }, res);
  return res;
}
(async () => {
  const oldFetch = global.fetch, oldKey = process.env.RESEND_API_KEY, oldFrom = process.env.CONTACT_FROM;
  const keys = [], oldNow = Date.now;
  global.fetch = async (_url, options) => {
    keys.push(options.headers['Idempotency-Key']);
    const payload = JSON.parse(options.body);
    assert.deepEqual(payload.to, ['info.empatstudio@gmail.com']);
    assert.equal(payload.reply_to, valid.email);
    return { ok: true, json: async () => ({ id: 'mock-id' }) };
  };
  try {
    assert.equal((await request(valid, 'GET')).code, 405);
    assert.equal((await request(valid, 'POST', 'https://example.com')).code, 403);
    assert.equal((await request({})).code, 400);
    assert.equal((await request('{')).code, 400);
    assert.equal((await request({...valid, email:'bad\r\n@example.com'})).code, 400);
    assert.equal((await request({...valid, privatumas:''})).code, 400);
    assert.equal((await request({...valid, paslauga:''})).code, 400);
    assert.equal((await request({...valid, telefonas:'https://example.com'})).code, 400);
    assert.equal((await request({...valid, zinute:'x'.repeat(10001)})).code, 400);
    assert.equal((await request({...valid, _honey:'bot'})).code, 200);
    delete process.env.RESEND_API_KEY;
    assert.equal((await request(valid)).code, 503);
    assert.equal(keys.length, 0);
    process.env.RESEND_API_KEY = 'test-only'; process.env.CONTACT_FROM = 'test@example.com';
    const start = oldNow();
    Date.now = () => start;
    assert.equal((await request({...valid, _honey:'bot'})).code, 200);
    assert.equal(keys.length, 0);
    assert.equal((await request(valid)).body.ok, true);
    assert.equal((await request(JSON.stringify(valid))).body.ok, true);
    assert.match(keys[0], /^contact\/[0-9a-f]{64}$/);
    assert.equal(keys[0], keys[1]);
    for (let i=0; i<3; i++) assert.equal((await request({...valid, zinute:'Tekstas '+i})).code, 200);
    assert.notEqual(keys[0], keys[2]);
    const limited = await request(valid);
    assert.equal(limited.code, 429);
    assert.equal(limited.headers['Retry-After'], '600');
    assert.equal(keys.length, 5);
    assert.equal((await request(valid, 'POST', 'https://empat.studio', '192.0.2.2')).code, 200);
    Date.now = () => start + 600000;
    assert.equal((await request(valid)).code, 200);
    global.fetch = async () => ({ok:false,json:async()=>({message:'Rejected'})});
    assert.equal((await request(valid)).code, 502);
    global.fetch = async () => { throw new Error('Network failure'); };
    assert.equal((await request(valid)).code, 502);
    console.log('Contact handler: validation, honeypot, rate limits, retries, mocked success and provider failures passed. No real emails sent.');
  } finally {
    Date.now = oldNow;
    global.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = oldKey;
    if (oldFrom === undefined) delete process.env.CONTACT_FROM; else process.env.CONTACT_FROM = oldFrom;
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
