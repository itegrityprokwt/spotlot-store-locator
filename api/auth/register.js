import { hashPassword, parseJsonBody, supabaseFetch } from '../_lib/auth.js';
import { sendEmail } from '../_lib/email.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const body = parseJsonBody(req);
    const username = String(body.username || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existingRes = await supabaseFetch(
      `spotlot_users?or=(email.eq.${encodeURIComponent(email)},username.eq.${encodeURIComponent(username)})&select=id,email,username`
    );

    if (!existingRes.ok) {
      const errText = await existingRes.text();
      return res.status(502).json({ error: `Supabase error: ${errText}` });
    }

    const existing = await existingRes.json();
    if (Array.isArray(existing) && existing.length > 0) {
      const conflict = existing[0].email === email ? 'Email' : 'Username';
      return res.status(409).json({ error: `${conflict} is already registered.` });
    }

    const passwordHash = hashPassword(password);
    const insertRes = await supabaseFetch('spotlot_users', {
      method: 'POST',
      headers: {
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        username,
        email,
        password_hash: passwordHash,
        role: 'Pro',
      }),
    });

    if (!insertRes.ok) {
      const errText = await insertRes.text();
      return res.status(502).json({ error: `Failed to register user: ${errText}` });
    }

    const inserted = await insertRes.json();
    const user = Array.isArray(inserted) ? inserted[0] : inserted;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Welcome to SpotLot!',
        html: `<p>Hi <strong>${user.username}</strong>,</p><p>Welcome to SpotLot! Your account has been created successfully.</p>`,
        text: `Hi ${user.username}, Welcome to SpotLot! Your account has been created successfully.`,
      });
    } catch {
      // Do not fail registration if SES sandbox/email delivery fails
    }

    return res.status(201).json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
