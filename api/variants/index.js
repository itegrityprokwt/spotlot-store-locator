import { parseJsonBody, supabaseFetch } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = parseJsonBody(req);
    const itemCd = Number(body.itemCd);
    if (!Number.isFinite(itemCd) || itemCd <= 0) {
      return res.status(400).json({ error: 'Valid itemCd is required.' });
    }

    const varieties = body.varieties && typeof body.varieties === 'object' ? body.varieties : {};
    const unitPrice = Number(body.unitPrice || 0);
    const sellingPrice = Number(body.sellingPrice || 0);
    const maxDiscountPercent = Number(body.maxDiscountPercent || 0);
    const qty = Number(body.qty || 0);
    const branchCd = Number(body.branchCd || 1);
    const storeId = Number(body.storeId || 1);

    const varietyRes = await supabaseFetch('spotlot_item_variety', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        item_cd: itemCd,
        varieties,
        unit_price: unitPrice,
        selling_price: sellingPrice,
        max_discount_percent: maxDiscountPercent,
      }),
    });

    if (!varietyRes.ok) {
      const errText = await varietyRes.text();
      return res.status(502).json({ error: `Supabase error: ${errText}` });
    }

    const createdVarieties = await varietyRes.json();
    const variety = Array.isArray(createdVarieties) ? createdVarieties[0] : createdVarieties;

    let stock = null;
    if (variety?.variety_id) {
      const stockRes = await supabaseFetch('spotlot_item_stock', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          item_cd: itemCd,
          variety_id: variety.variety_id,
          branch_cd: branchCd,
          qty,
          store_id: storeId,
        }),
      });
      if (stockRes.ok) {
        const createdStocks = await stockRes.json();
        stock = Array.isArray(createdStocks) ? createdStocks[0] : createdStocks;
      }
    }

    return res.status(201).json({ variety, stock });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    });
  }
}
