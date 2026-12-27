const { createHash } = require('node:crypto');
const { put } = require('@vercel/blob');

// Beta sign-ups for SuperOS. Each email is one small file in the project's private Blob store,
// under superos-beta/. Signing up twice with the same email keeps one entry.
const isOpen = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

module.exports = async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method === 'GET') return response.status(200).json({ open: isOpen() });

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'GET, POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  // Only accept the form on our own pages
  let from = '';
  try { from = new URL(request.headers.origin).host; } catch {}
  if (from !== request.headers.host) return response.status(403).json({ error: 'Not allowed' });

  let email;
  try { email = request.body?.email; } catch { /* the body was not valid JSON */ }
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (email.length > 200 || !/^[^\s@/\\]+@[^\s@/\\]+\.[^\s@/\\]{2,}$/.test(email)) {
    return response.status(400).json({ error: 'Enter a valid email' });
  }
  if (!isOpen()) return response.status(503).json({ error: 'Sign-ups are not open yet' });

  try {
    await put(`superos-beta/${createHash('sha256').update(email).digest('hex')}.json`, JSON.stringify({ email, at: new Date().toISOString() }), {
      access: 'private',
      allowOverwrite: true,
      contentType: 'application/json',
    });
    return response.status(200).json({ ok: true });
  } catch (error) {
    console.error('superos-signup: could not save', error?.name);
    return response.status(502).json({ error: 'Your email was not saved' });
  }
};
