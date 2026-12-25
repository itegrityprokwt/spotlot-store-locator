import { supabaseFetch } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const queryRes = await supabaseFetch(
      'spotlot_category_ref?select=id,parent_id,en,ar,approved&order=id.asc'
    );

    if (!queryRes.ok) {
      const errText = await queryRes.text();
      return res.status(502).json({ error: `Supabase error: ${errText}` });
    }

    const categories = await queryRes.json();
    return res.status(200).json({ categories: Array.isArray(categories) ? categories : [] });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
