import { parseJsonBody, supabaseFetch, verifyPassword } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const body = parseJsonBody(req);
    const identifier = String(body.identifier || body.email || body.username || '').trim();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ error: 'Email or username and password are required.' });
    }

    const normalized = identifier.toLowerCase();
    if ((normalized === 'demo@spotlot.com' || normalized === 'demo') && password === 'demo1234') {
      return res.status(200).json({
        user: {
          id: 'demo-user',
          username: 'demo',
          email: 'demo@spotlot.com',
          role: 'Vendor',
        },
      });
    }

    const queryRes = await supabaseFetch(
      `spotlot_users?or=(email.eq.${encodeURIComponent(normalized)},username.eq.${encodeURIComponent(identifier)})&select=id,username,email,role,password_hash&limit=1`
    );

    if (!queryRes.ok) {
      const errText = await queryRes.text();
      return res.status(502).json({ error: `Supabase error: ${errText}` });
    }

    const rows = await queryRes.json();
    const user = Array.isArray(rows) ? rows[0] : null;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    return res.status(200).json({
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
