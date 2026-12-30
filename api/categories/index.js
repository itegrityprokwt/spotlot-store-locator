import { parseJsonBody, supabaseFetch } from '../_lib/auth.js';
import { sendEmail } from '../_lib/email.js';

async function notifyNewRefCreated({ refType, en, ar, table, details = '' }) {
  const notifyTo =
    process.env.ADMIN_NOTIFY_EMAIL || 'fadel.bohamad@gmail.com';

  try {
    await sendEmail({
      to: notifyTo,
      subject: `SpotLot: New ${refType} Created (${en})`,
      html: `<p>A new <strong>${refType}</strong> was added via <strong>Other</strong> on SpotLot.</p>
<ul>
  <li><strong>Table:</strong> ${table}</li>
  <li><strong>English:</strong> ${en}</li>
  <li><strong>Arabic:</strong> ${ar}</li>
  ${details ? `<li><strong>Details:</strong> ${details}</li>` : ''}
</ul>`,
      text: `A new ${refType} was added via Other on SpotLot.\nTable: ${table}\nEnglish: ${en}\nArabic: ${ar}${details ? `\nDetails: ${details}` : ''}`,
    });
  } catch {
    // Keep reference creation non-blocking if SES fails
  }
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [catRes, varRes, unitRes, varValRes, brandRes] = await Promise.all([
        supabaseFetch(
          'category_ref?select=id,parent_id,en,ar,variant_one_name,variant_two_name,variant_one_multiple,variant_two_multiple,approved&order=id.asc',
          { schema: 'inv' }
        ),
        supabaseFetch(
          'variant_name_ref?select=variant_name_cd,variant_name,en,ar,unit_cd&order=variant_name_cd.asc',
          { schema: 'inv' }
        ),
        supabaseFetch('unit_ref?select=unit_cd,en,ar&order=unit_cd.asc', {
          schema: 'inv',
        }),
        supabaseFetch(
          'variant_ref?select=variant_cd,en,ar,variant_name_cd&order=variant_cd.asc',
          { schema: 'inv' }
        ),
        supabaseFetch(
          'brand_ref?select=brand_cd,en,ar,category_cd,approved&order=brand_cd.asc',
          { schema: 'inv' }
        ),
      ]);

      if (!catRes.ok) {
        const errText = await catRes.text();
        return res.status(502).json({ error: `Supabase error: ${errText}` });
      }

      const categories = await catRes.json();
      const variantNames = varRes.ok ? await varRes.json() : [];
      const units = unitRes.ok ? await unitRes.json() : [];
      const variantValues = varValRes.ok ? await varValRes.json() : [];
      const brands = brandRes.ok ? await brandRes.json() : [];
      const brandError = brandRes.ok ? null : await brandRes.text();

      return res.status(200).json({
        categories: Array.isArray(categories) ? categories : [],
        variantNames: Array.isArray(variantNames) ? variantNames : [],
        units: Array.isArray(units) ? units : [],
        variantValues: Array.isArray(variantValues) ? variantValues : [],
        brands: Array.isArray(brands) ? brands : [],
        ...(brandError ? { brandError } : {}),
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
      const entity = String(body.entity || 'category');
      const en = String(body.en || '').trim();
      const ar = String(body.ar || en).trim();

      if (entity === 'brand') {
        if (!en) {
          return res.status(400).json({ error: 'New Brand name is required.' });
        }
        const categoryCd = body.categoryCd ? Number(body.categoryCd) : 1;
        const resolvedCatCd =
          Number.isFinite(categoryCd) && categoryCd > 0 ? categoryCd : 1;

        const existingBrandRes = await supabaseFetch(
          `brand_ref?category_cd=eq.${resolvedCatCd}&en=ilike.${encodeURIComponent(en)}&select=brand_cd,en,ar,category_cd,approved&limit=1`,
          { schema: 'inv' }
        );
        if (existingBrandRes.ok) {
          const existingBrands = await existingBrandRes.json();
          if (Array.isArray(existingBrands) && existingBrands[0]) {
            return res.status(200).json({ brand: existingBrands[0] });
          }
        }

        const insertRes = await supabaseFetch('brand_ref', {
          schema: 'inv',
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            en,
            ar,
            category_cd: resolvedCatCd,
            approved: 1,
          }),
        });
        if (!insertRes.ok) {
          const errText = await insertRes.text();
          return res.status(502).json({ error: `Failed to create brand: ${errText}` });
        }
        const inserted = await insertRes.json();
        const brand = Array.isArray(inserted) ? inserted[0] : inserted;
        await notifyNewRefCreated({
          refType: 'Brand',
          en,
          ar,
          table: 'inv.brand_ref',
        });
        return res.status(201).json({ brand });
      }

      if (entity === 'unit') {
        if (!en) {
          return res.status(400).json({ error: 'New Unit name is required.' });
        }
        const existingUnitRes = await supabaseFetch(
          `unit_ref?en=ilike.${encodeURIComponent(en)}&select=unit_cd,en,ar&limit=1`,
          { schema: 'inv' }
        );
        if (existingUnitRes.ok) {
          const existingUnits = await existingUnitRes.json();
          if (Array.isArray(existingUnits) && existingUnits[0]) {
            return res.status(200).json({ unit: existingUnits[0] });
          }
        }
        const insertRes = await supabaseFetch('unit_ref', {
          schema: 'inv',
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ en, ar }),
        });
        if (!insertRes.ok) {
          const errText = await insertRes.text();
          return res.status(502).json({ error: `Failed to create unit: ${errText}` });
        }
        const inserted = await insertRes.json();
        const unit = Array.isArray(inserted) ? inserted[0] : inserted;
        await notifyNewRefCreated({
          refType: 'Unit',
          en,
          ar,
          table: 'inv.unit_ref',
        });
        return res.status(201).json({ unit });
      }

      if (entity === 'variant_name') {
        if (!en) {
          return res.status(400).json({ error: 'New Variant name is required.' });
        }
        const unitCd = body.unitCd ? Number(body.unitCd) : null;
        const vName = String(body.variantName || en).trim();

        // Reuse existing variant_name_ref if it already exists (case-insensitive)
        const existingRes = await supabaseFetch(
          `variant_name_ref?variant_name=ilike.${encodeURIComponent(vName)}&select=variant_name_cd,variant_name,en,ar,unit_cd&limit=1`,
          { schema: 'inv' }
        );
        if (existingRes.ok) {
          const existingRows = await existingRes.json();
          if (Array.isArray(existingRows) && existingRows[0]) {
            return res.status(200).json({ variantName: existingRows[0] });
          }
        }

        const payload = {
          variant_name: vName,
          en,
          ar,
          unit_cd: unitCd,
        };
        let insertRes = await supabaseFetch('variant_name_ref', {
          schema: 'inv',
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(payload),
        });
        if (!insertRes.ok) {
          const errText = await insertRes.text();
          if (errText.includes('23505')) {
            const maxRes = await supabaseFetch(
              'variant_name_ref?select=variant_name_cd&order=variant_name_cd.desc&limit=1',
              { schema: 'inv' }
            );
            const maxRows = maxRes.ok ? await maxRes.json() : [];
            const nextCd =
              Array.isArray(maxRows) && maxRows[0]?.variant_name_cd
                ? Number(maxRows[0].variant_name_cd) + 1
                : 1;
            insertRes = await supabaseFetch('variant_name_ref', {
              schema: 'inv',
              method: 'POST',
              headers: { Prefer: 'return=representation' },
              body: JSON.stringify({ ...payload, variant_name_cd: nextCd }),
            });
          } else {
            return res
              .status(502)
              .json({ error: `Failed to create variant name: ${errText}` });
          }
        }
        if (!insertRes.ok) {
          const errText = await insertRes.text();
          return res
            .status(502)
            .json({ error: `Failed to create variant name: ${errText}` });
        }
        const inserted = await insertRes.json();
        const variantName = Array.isArray(inserted) ? inserted[0] : inserted;
        await notifyNewRefCreated({
          refType: 'Variant Name',
          en,
          ar,
          table: 'inv.variant_name_ref',
          details: unitCd ? `unit_cd=${unitCd}` : '',
        });
        return res.status(201).json({ variantName });
      }

      if (entity === 'variant_value') {
        const variantNameCd = Number(body.variantNameCd);
        if (!en || !Number.isFinite(variantNameCd) || variantNameCd <= 0) {
          return res
            .status(400)
            .json({ error: 'Variant value and variantNameCd are required.' });
        }
        const payload = {
          en,
          ar,
          variant_name_cd: variantNameCd,
        };
        let insertRes = await supabaseFetch('variant_ref', {
          schema: 'inv',
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(payload),
        });
        if (!insertRes.ok) {
          const errText = await insertRes.text();
          if (errText.includes('23505')) {
            const maxRes = await supabaseFetch(
              'variant_ref?select=variant_cd&order=variant_cd.desc&limit=1',
              { schema: 'inv' }
            );
            const maxRows = maxRes.ok ? await maxRes.json() : [];
            const nextCd =
              Array.isArray(maxRows) && maxRows[0]?.variant_cd
                ? Number(maxRows[0].variant_cd) + 1
                : 1;
            insertRes = await supabaseFetch('variant_ref', {
              schema: 'inv',
              method: 'POST',
              headers: { Prefer: 'return=representation' },
              body: JSON.stringify({ ...payload, variant_cd: nextCd }),
            });
          } else {
            return res
              .status(502)
              .json({ error: `Failed to create variant value: ${errText}` });
          }
        }
        if (!insertRes.ok) {
          const errText = await insertRes.text();
          return res
            .status(502)
            .json({ error: `Failed to create variant value: ${errText}` });
        }
        const inserted = await insertRes.json();
        const variantValue = Array.isArray(inserted) ? inserted[0] : inserted;
        await notifyNewRefCreated({
          refType: 'Variant Value',
          en,
          ar,
          table: 'inv.variant_ref',
          details: `variant_name_cd=${variantNameCd}`,
        });
        return res.status(201).json({ variantValue });
      }

      const parentId = body.parentId ? Number(body.parentId) : null;
      const variantOneName = body.variantOneName ? Number(body.variantOneName) : null;
      const variantTwoName = body.variantTwoName ? Number(body.variantTwoName) : null;
      const unitCd = body.unitCd ? Number(body.unitCd) : null;
      const imageRatio = body.imageRatio ? Number(body.imageRatio) : null;

      if (!en) {
        return res.status(400).json({ error: 'New Category name is required.' });
      }

      // Reuse existing category_ref row if (parent_id, en) already exists
      const parentFilter = parentId ? `parent_id=eq.${parentId}` : 'parent_id=is.null';
      const existingCatRes = await supabaseFetch(
        `category_ref?${parentFilter}&en=ilike.${encodeURIComponent(en)}&select=id,parent_id,en,ar,variant_one_name,variant_two_name,variant_one_multiple,variant_two_multiple,approved&limit=1`,
        { schema: 'inv' }
      );
      if (existingCatRes.ok) {
        const existingCats = await existingCatRes.json();
        if (Array.isArray(existingCats) && existingCats[0]) {
          let existingCat = existingCats[0];
          if (variantOneName || variantTwoName) {
            const patchRes = await supabaseFetch(
              `category_ref?id=eq.${existingCat.id}`,
              {
                schema: 'inv',
                method: 'PATCH',
                headers: { Prefer: 'return=representation' },
                body: JSON.stringify({
                  ...(variantOneName ? { variant_one_name: variantOneName } : {}),
                  ...(variantTwoName ? { variant_two_name: variantTwoName } : {}),
                }),
              }
            );
            if (patchRes.ok) {
              const patched = await patchRes.json();
              if (Array.isArray(patched) && patched[0]) {
                existingCat = patched[0];
              }
            }
          }
          return res.status(200).json({ category: existingCat });
        }
      }

      const insertRes = await supabaseFetch('category_ref', {
        schema: 'inv',
        method: 'POST',
        headers: {
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          parent_id: parentId,
          en,
          ar,
          variant_one_name: variantOneName,
          variant_two_name: variantTwoName,
          unit_cd: unitCd,
          image_ratio: imageRatio,
          approved: 1,
        }),
      });

      if (!insertRes.ok) {
        const errText = await insertRes.text();
        return res.status(502).json({ error: `Failed to create category: ${errText}` });
      }

      const inserted = await insertRes.json();
      const category = Array.isArray(inserted) ? inserted[0] : inserted;

      await notifyNewRefCreated({
        refType: parentId ? 'Sub-category' : 'Category',
        en,
        ar,
        table: 'inv.category_ref',
        details: parentId ? `parent_id=${parentId}` : '',
      });

      return res.status(201).json({ category });
    } catch (error) {
      return res.status(500).json({
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method Not Allowed' });
}
