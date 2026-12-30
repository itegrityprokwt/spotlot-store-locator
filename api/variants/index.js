import { parseJsonBody, supabaseFetch } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [itemRes, varRes, stockRes] = await Promise.all([
        supabaseFetch(
          'spotlot_item?select=item_cd,en,ar,category_cd,brand_cd,unit_cd,tax_rate,item_status_cd,bar_cd,image_url&order=item_cd.asc'
        ),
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

      const items = itemRes.ok ? await itemRes.json() : [];
      const varieties = await varRes.json();
      const stocks = stockRes.ok ? await stockRes.json() : [];

      return res.status(200).json({
        items: Array.isArray(items) ? items : [],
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
      if (body.type === 'item') {
        const itemCd = Number(body.itemCd);
        if (!Number.isFinite(itemCd) || itemCd <= 0) {
          return res.status(400).json({ error: 'Valid itemCd is required.' });
        }
        const itemPayload = {
          en: String(body.en || `Item ${itemCd}`).trim(),
          ar: String(body.ar || body.en || `Item ${itemCd}`).trim(),
          category_cd: Number(body.categoryCd || 1),
          brand_cd: Number(body.brandCd || 1),
          unit_cd: Number(body.unitCd || 5),
          tax_rate: Number(body.taxRate || 0),
          bar_cd: body.barCd ? String(body.barCd) : null,
          image_url: body.imageUrl ? String(body.imageUrl) : null,
        };
        const existingItemRes = await supabaseFetch(
          `spotlot_item?item_cd=eq.${itemCd}&select=item_cd`
        );
        const existingItems = existingItemRes.ok
          ? await existingItemRes.json()
          : [];

        const saveRes =
          Array.isArray(existingItems) && existingItems.length > 0
            ? await supabaseFetch(`spotlot_item?item_cd=eq.${itemCd}`, {
                method: 'PATCH',
                headers: { Prefer: 'return=representation' },
                body: JSON.stringify(itemPayload),
              })
            : await supabaseFetch('spotlot_item', {
                method: 'POST',
                headers: { Prefer: 'return=representation' },
                body: JSON.stringify({ item_cd: itemCd, ...itemPayload }),
              });

        if (!saveRes.ok) {
          const errText = await saveRes.text();
          return res.status(502).json({ error: `Failed to save item: ${errText}` });
        }
        const savedRows = await saveRes.json();
        return res.status(200).json({
          item: Array.isArray(savedRows) ? savedRows[0] : savedRows,
        });
      }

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

  if (req.method === 'PUT') {
    try {
      const body = parseJsonBody(req);
      const varietyId = Number(body.varietyId);
      const itemCd = Number(body.itemCd);
      if (!Number.isFinite(varietyId) || varietyId <= 0) {
        return res.status(400).json({ error: 'Valid varietyId is required.' });
      }

      const unitPrice = Number(body.unitPrice || 0);
      const sellingPrice = Number(body.sellingPrice || 0);
      const maxDiscountPercent = Number(body.maxDiscountPercent || 0);
      const qty = Number(body.qty || 0);
      const branchCd = Number(body.branchCd || 1);
      const storeId = Number(body.storeId || 1);

      const updateRes = await supabaseFetch(
        `spotlot_item_variety?variety_id=eq.${varietyId}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            unit_price: unitPrice,
            selling_price: sellingPrice,
            max_discount_percent: maxDiscountPercent,
          }),
        }
      );

      if (!updateRes.ok) {
        const errText = await updateRes.text();
        return res.status(502).json({ error: `Supabase error: ${errText}` });
      }

      const updatedVarieties = await updateRes.json();
      const variety = Array.isArray(updatedVarieties)
        ? updatedVarieties[0]
        : updatedVarieties;

      let stock = null;
      const existingStockRes = await supabaseFetch(
        `spotlot_item_stock?variety_id=eq.${varietyId}&select=stock_id&limit=1`
      );
      const existingStocks = existingStockRes.ok
        ? await existingStockRes.json()
        : [];

      if (Array.isArray(existingStocks) && existingStocks.length > 0) {
        const stockId = existingStocks[0].stock_id;
        const patchStockRes = await supabaseFetch(
          `spotlot_item_stock?stock_id=eq.${stockId}`,
          {
            method: 'PATCH',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify({ qty }),
          }
        );
        if (patchStockRes.ok) {
          const patched = await patchStockRes.json();
          stock = Array.isArray(patched) ? patched[0] : patched;
        }
      } else if (Number.isFinite(itemCd) && itemCd > 0) {
        const postStockRes = await supabaseFetch('spotlot_item_stock', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            item_cd: itemCd,
            variety_id: varietyId,
            branch_cd: branchCd,
            qty,
            store_id: storeId,
          }),
        });
        if (postStockRes.ok) {
          const created = await postStockRes.json();
          stock = Array.isArray(created) ? created[0] : created;
        }
      }

      return res.status(200).json({ variety, stock });
    } catch (error) {
      return res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
}
