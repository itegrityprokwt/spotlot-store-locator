import { parseJsonBody, supabaseFetch } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const body = parseJsonBody(req);
    const shopName = String(body.companyName || body.shopName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const mobileNo = String(body.mobileNo || '').trim();
    const branchType = String(body.branchType || 'Main Branch').trim();
    const ibanNumber = String(body.ibanNumber || '').trim();
    const commercialDoc = String(body.commercialRegistrationDoc || '').trim();
    const address = String(body.address || '').trim();
    const userId = body.userId ? String(body.userId).trim() : null;

    if (!shopName || !email || !mobileNo || !branchType || !address) {
      return res.status(400).json({
        error: 'Shop Name, Email, Mobile No, Branch Type, and Address are required.',
      });
    }

    const insertRes = await supabaseFetch('spotlot_vendors', {
      method: 'POST',
      headers: {
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        user_id: userId,
        shop_name: shopName,
        email,
        mobile_no: mobileNo,
        branch_type: branchType,
        iban_number: ibanNumber || null,
        commercial_registration_doc: commercialDoc || null,
        address,
      }),
    });

    if (!insertRes.ok) {
      const errText = await insertRes.text();
      return res.status(502).json({ error: `Failed to register vendor: ${errText}` });
    }

    const inserted = await insertRes.json();
    const vendor = Array.isArray(inserted) ? inserted[0] : inserted;

    if (userId) {
      await supabaseFetch(`spotlot_users?id=eq.${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: 'Vendor' }),
      });
    }

    return res.status(201).json({
      vendor: {
        id: vendor.id,
        shopName: vendor.shop_name,
        email: vendor.email,
        mobileNo: vendor.mobile_no,
        branchType: vendor.branch_type,
        address: vendor.address,
      },
    });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
