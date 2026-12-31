import {
  getSupabaseConfig,
  hashPassword,
  parseJsonBody,
  supabaseFetch,
} from '../_lib/auth.js';
import crypto from 'node:crypto';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { url, serviceKey } = getSupabaseConfig();
      const redirectTo =
        typeof req.query?.redirectTo === 'string' && req.query.redirectTo
          ? req.query.redirectTo
          : 'https://www.spotlot.com';

      let googleEnabled = false;
      try {
        const settingsRes = await fetch(`${url}/auth/v1/settings`, {
          headers: { apikey: serviceKey },
        });
        if (settingsRes.ok) {
          const settings = await settingsRes.json();
          googleEnabled = Boolean(settings?.external?.google);
        }
      } catch {
        googleEnabled = false;
      }

      if (req.query?.check === '1') {
        return res.status(200).json({
          enabled: googleEnabled,
          error: googleEnabled
            ? null
            : 'Google Sign-In is not enabled in Supabase yet. Please register or sign in with your email and password.',
        });
      }

      if (!googleEnabled) {
        return res.status(400).json({
          error:
            'Google Sign-In is not enabled in Supabase yet. Please enable Google provider in Supabase Authentication settings or sign in with email and password.',
        });
      }

      const authorizeUrl = `${url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
      res.writeHead(302, { Location: authorizeUrl });
      return res.end();
    } catch (error) {
      return res.status(500).json({
        error: error instanceof Error ? error.message : 'OAuth configuration error',
      });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const body = parseJsonBody(req);
    const accessToken = String(body.accessToken || '').trim();
    if (!accessToken) {
      return res.status(400).json({ error: 'Missing Google access token.' });
    }

    const { url, serviceKey } = getSupabaseConfig();
    const userRes = await fetch(`${url}/auth/v1/user`, {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!userRes.ok) {
      return res.status(401).json({ error: 'Invalid or expired Google session.' });
    }

    const supaUser = await userRes.json();
    const email = String(supaUser?.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Google account email not available.' });
    }

    const existingRes = await supabaseFetch(
      `spotlot_users?email=eq.${encodeURIComponent(email)}&select=id,username,email,role&limit=1`
    );

    if (!existingRes.ok) {
      const errText = await existingRes.text();
      return res.status(502).json({ error: `Supabase error: ${errText}` });
    }

    const existingRows = await existingRes.json();
    if (Array.isArray(existingRows) && existingRows.length > 0) {
      return res.status(200).json({ user: existingRows[0] });
    }

    const baseName = String(
      supaUser?.user_metadata?.full_name ||
        supaUser?.user_metadata?.name ||
        email.split('@')[0] ||
        'user'
    )
      .trim()
      .replace(/\s+/g, '')
      .slice(0, 24);
    const uniqueUsername = `${baseName}_${crypto.randomBytes(2).toString('hex')}`;
    const randomPasswordHash = hashPassword(crypto.randomBytes(24).toString('hex'));

    const insertRes = await supabaseFetch('spotlot_users', {
      method: 'POST',
      headers: {
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        username: uniqueUsername,
        email,
        password_hash: randomPasswordHash,
        role: 'Pro',
      }),
    });

    if (!insertRes.ok) {
      const errText = await insertRes.text();
      return res.status(502).json({ error: `Failed to save Google user: ${errText}` });
    }

    const inserted = await insertRes.json();
    const created = Array.isArray(inserted) ? inserted[0] : inserted;

    return res.status(200).json({
      user: {
        id: created.id,
        username: created.username,
        email: created.email,
        role: created.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
