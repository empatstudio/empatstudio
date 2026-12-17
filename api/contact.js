const { createHash, createHmac, randomBytes } = require('node:crypto');
const origins = new Set(['https://empat.studio', 'https://www.empat.studio']);
const windowMs = 10 * 60 * 1000;
const attempts = new Map();
const salt = randomBytes(32);

// Each warm function instance keeps a bounded, short-lived counter per client.
function retryAfter(req) {
  const address = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress;
  if (!address) return 0;
  const key = createHmac('sha256', salt).update(address).digest('hex');
  const now = Date.now();
  for (const [id, entry] of attempts) {
    if (entry.until > now) break;
    attempts.delete(id);
  }
  const entry = attempts.get(key);
  if (!entry) {
    if (attempts.size >= 5000) attempts.delete(attempts.keys().next().value);
    attempts.set(key, { count: 1, until: now + windowMs });
    return 0;
  }
  if (entry.count >= 5) return Math.ceil((entry.until - now) / 1000);
  entry.count++;
  return 0;
}

module.exports = async function contact(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ error });
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return fail(405, 'Method not allowed'); }
  if (!origins.has(req.headers.origin)) return fail(403, 'Forbidden');
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body); } catch { return fail(400, 'Invalid request'); }
  if (!body || typeof body !== 'object' || JSON.stringify(body).length > 16000) return fail(400, 'Invalid request');
  const field = key => typeof body[key] === 'string' ? body[key].trim() : '';
  if (body._honey) return res.status(200).json({ ok: true });
  const name = field('vardas'), email = field('email'), message = field('zinute');
  const phone = field('telefonas'), service = field('paslauga');
  if (!service || service.length > 200 || phone.length > 80 || /[\r\n]|https?:\/\/|www\./i.test(name + phone + service)) return fail(400, 'Patikrink vardą, telefoną ir pasirinktą paslaugą.');
  if (!name || name.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || /[\r\n]/.test(email) || !message || message.length > 10000 || field('privatumas') !== 'sutinku') return fail(400, 'Patikrink privalomus laukus ir sutikimą.');
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM) return fail(503, 'Siuntimas laikinai nepasiekiamas. Parašyk info.empatstudio@gmail.com.');
  const wait = retryAfter(req);
  if (wait) {
    res.setHeader('Retry-After', String(wait));
    return fail(429, 'Pabandyk dar kartą po kelių minučių.');
  }
  const payload = JSON.stringify({
    from: process.env.CONTACT_FROM, to: ['info.empatstudio@gmail.com'], reply_to: email,
    subject: 'Nauja užklausa iš empat.studio',
    text: `Vardas: ${name}\nEl. paštas: ${email}\nTelefonas: ${phone}\nPaslauga: ${service}\n\n${message}`
  });
  // Identical retries share a provider key, including across function instances.
  const fingerprint = createHash('sha256').update(payload).digest('hex');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json',
        'Idempotency-Key': 'contact/' + fingerprint
      },
      body: payload
    });
    const result = await response.json();
    if (!response.ok || !result.id) return fail(502, 'Nepavyko išsiųsti. Bandyk dar kartą arba parašyk info.empatstudio@gmail.com.');
    return res.status(200).json({ ok: true });
  } catch { return fail(502, 'Nepavyko išsiųsti. Bandyk dar kartą arba parašyk info.empatstudio@gmail.com.'); }
};
