import { parseJsonBody, supabaseFetch } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [varRes, stockRes] = await Promise.all([
        supabaseFetch(
          'spotlot_item_variety?select=variety_id,item_cd,varieties,unit_price,selling_price,max_discount_percent&order=variety_id.asc'
        ),
        supabaseFetch(
          'spotlot_item_stock?select=stock_id,item_cd,variety_id,branch_cd,qty,store_id&order=stock_id.asc'
        ),
      ]);

      if (!varRes.ok) {
        const errText = await varRes.text();
        return res.status(502).json({ error: `Supabase error: ${errText}` });
      }

      const varieties = await varRes.json();
      const stocks = stockRes.ok ? await stockRes.json() : [];

      return res.status(200).json({
        varieties: Array.isArray(varieties) ? varieties : [],
        stocks: Array.isArray(stocks) ? stocks : [],
      });
    } catch (error) {
      return res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = parseJsonBody(req);
      const itemCd = Number(body.itemCd);
      if (!Number.isFinite(itemCd) || itemCd <= 0) {
        return res.status(400).json({ error: 'Valid itemCd is required.' });
      }

      const varieties =
        body.varieties && typeof body.varieties === 'object' ? body.varieties : {};
      const unitPrice = Number(body.unitPrice || 0);
      const sellingPrice = Number(body.sellingPrice || 0);
      const maxDiscountPercent = Number(body.maxDiscountPercent || 0);
      const qty = Number(body.qty || 0);
      const branchCd = Number(body.branchCd || 1);
      const storeId = Number(body.storeId || 1);

      // Ensure parent item exists in spotlot_item so FK does not fail
      const existingItemRes = await supabaseFetch(
        `spotlot_item?item_cd=eq.${itemCd}&select=item_cd`
      );
      if (existingItemRes.ok) {
        const existingItems = await existingItemRes.json();
        if (!Array.isArray(existingItems) || existingItems.length === 0) {
          const itemEn = String(body.itemEn || `Item ${itemCd}`).trim();
          const itemAr = String(body.itemAr || itemEn).trim();
          const categoryCd = Number(body.categoryCd || 1);
          const barCd = body.barCd ? String(body.barCd) : null;
          await supabaseFetch('spotlot_item', {
            method: 'POST',
            body: JSON.stringify({
              item_cd: itemCd,
              en: itemEn,
              ar: itemAr,
              category_cd: Number.isFinite(categoryCd) ? categoryCd : 1,
              bar_cd: barCd,
            }),
          });
        }
      }

      // Ensure parent store exists in spotlot_store so FK does not fail
      const existingStoreRes = await supabaseFetch(
        `spotlot_store?store_id=eq.${storeId}&select=store_id`
      );
      if (existingStoreRes.ok) {
        const existingStores = await existingStoreRes.json();
        if (!Array.isArray(existingStores) || existingStores.length === 0) {
          await supabaseFetch('spotlot_store', {
            method: 'POST',
            body: JSON.stringify({
              store_id: storeId,
              branch_cd: branchCd,
              en: String(body.storeName || 'test1'),
              ar: String(body.storeNameAr || 'test1'),
            }),
          });
        }
      }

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
      const variety = Array.isArray(createdVarieties)
        ? createdVarieties[0]
        : createdVarieties;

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
        if (!stockRes.ok) {
          const stockErr = await stockRes.text();
          return res
            .status(502)
            .json({ error: `Supabase stock error: ${stockErr}` });
        }
        const createdStocks = await stockRes.json();
        stock = Array.isArray(createdStocks) ? createdStocks[0] : createdStocks;
      }

      return res.status(201).json({ variety, stock });
    } catch (error) {
      return res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
