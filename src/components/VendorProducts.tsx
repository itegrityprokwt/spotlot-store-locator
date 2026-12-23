import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Save,
  ArrowLeft,
  Package,
} from 'lucide-react';

interface ProductItem {
  item_cd: number;
  en: string;
  ar: string;
  category_cd: number;
  brand_cd: number;
  unit_cd: number;
  tax_rate: string;
  item_status_cd: number;
  bar_cd: string;
  unit_price: string;
  selling_price: string;
  max_discount_percent: string;
  qty: string;
  store_id: number;
  branch_cd: number;
  image_url: string;
}

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    item_cd: 8,
    en: 'KitKat',
    ar: 'KitKat',
    category_cd: 1,
    brand_cd: 1,
    unit_cd: 5,
    tax_rate: '2.0000',
    item_status_cd: 1,
    bar_cd: '89010588',
    unit_price: '1.0000',
    selling_price: '2.0000',
    max_discount_percent: '1.000',
    qty: '5.000',
    store_id: 1,
    branch_cd: 2,
    image_url: '',
  },
  {
    item_cd: 9,
    en: 'Lays',
    ar: 'Lays',
    category_cd: 1,
    brand_cd: 1,
    unit_cd: 5,
    tax_rate: '2.0000',
    item_status_cd: 1,
    bar_cd: '89014910',
    unit_price: '1.0000',
    selling_price: '2.0000',
    max_discount_percent: '2.000',
    qty: '10.000',
    store_id: 1,
    branch_cd: 2,
    image_url: '',
  },
  {
    item_cd: 10,
    en: 'Almarai Fresh Milk',
    ar: 'حليب المراعي الطازج',
    category_cd: 1,
    brand_cd: 1,
    unit_cd: 5,
    tax_rate: '0.0000',
    item_status_cd: 1,
    bar_cd: '62810070',
    unit_price: '0.4500',
    selling_price: '0.6500',
    max_discount_percent: '0.000',
    qty: '24.000',
    store_id: 1,
    branch_cd: 2,
    image_url: '',
  },
];

export function VendorProducts() {
  const [items, setItems] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [selectedId, setSelectedId] = useState<number>(INITIAL_PRODUCTS[0].item_cd);
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [draft, setDraft] = useState<ProductItem>(INITIAL_PRODUCTS[0]);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.en.toLowerCase().includes(q) ||
        item.ar.toLowerCase().includes(q) ||
        item.bar_cd.toLowerCase().includes(q) ||
        String(item.item_cd).includes(q)
    );
  }, [items, searchQuery]);

  const currentItem = items.find((i) => i.item_cd === selectedId) || items[0];

  const handleSelectItem = (item: ProductItem) => {
    setSelectedId(item.item_cd);
    setDraft(item);
    setIsEditing(false);
    setIsAddingNew(false);
    setSaveNotice(null);
  };

  const handleStartAddNew = () => {
    const nextCode =
      items.reduce((max, item) => Math.max(max, item.item_cd), 0) + 1;
    const emptyItem: ProductItem = {
      item_cd: nextCode,
      en: '',
      ar: '',
      category_cd: 1,
      brand_cd: 1,
      unit_cd: 5,
      tax_rate: '0.0000',
      item_status_cd: 1,
      bar_cd: '',
      unit_price: '1.0000',
      selling_price: '1.5000',
      max_discount_percent: '0.000',
      qty: '10.000',
      store_id: 1,
      branch_cd: 2,
      image_url: '',
    };
    setDraft(emptyItem);
    setIsAddingNew(true);
    setIsEditing(true);
    setSaveNotice(null);
  };

  const handleSave = () => {
    const cleanEn = draft.en.trim() || `Item ${draft.item_cd}`;
    const cleanAr = draft.ar.trim() || cleanEn;
    const saved: ProductItem = { ...draft, en: cleanEn, ar: cleanAr };

    if (isAddingNew) {
      setItems((prev) => [saved, ...prev]);
      setSelectedId(saved.item_cd);
      setIsAddingNew(false);
      setSaveNotice('New item added (dummy data).');
    } else {
      setItems((prev) =>
        prev.map((item) => (item.item_cd === saved.item_cd ? saved : item))
      );
      setSaveNotice('Item updated (dummy data).');
    }

    setDraft(saved);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDraft(currentItem);
    setIsEditing(false);
    setIsAddingNew(false);
    setSaveNotice(null);
  };

  return (
    <div className="aman-page">
      <div className="aman-page__top">
        <h1 className="aman-page__heading">Items</h1>
      </div>

      <div className="aman-split-50">
        {/* Left 40%: Search + Items Table */}
        <section className="aman-card aman-list-card" aria-label="Items list">
          <div className="aman-list-card__header aman-items-search-header">
            <div className="aman-items-search">
              <Search size={15} className="aman-items-search__icon" />
              <input
                type="text"
                className="aman-items-search__input"
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search items"
              />
            </div>
            <button
              type="button"
              className="aman-icon-btn aman-icon-btn--dark"
              onClick={handleStartAddNew}
              title="Add new item"
              aria-label="Add new item"
            >
              <Plus size={16} strokeWidth={2.2} />
            </button>
          </div>

          <div className="aman-items-table-wrap">
            <table className="aman-items-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Item Name</th>
                  <th>Price</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="aman-items-table__empty">
                      No matching items.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const isSelected = !isAddingNew && item.item_cd === selectedId;
                    return (
                      <tr
                        key={item.item_cd}
                        className={isSelected ? 'aman-items-row--selected' : ''}
                        onClick={() => handleSelectItem(item)}
                      >
                        <td>#{item.item_cd}</td>
                        <td className="aman-items-row__name">{item.en}</td>
                        <td>{Number(item.selling_price).toFixed(3)}</td>
                        <td>{Number(item.qty).toFixed(0)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right 60%: Selected Item Details & Item in Stores */}
        <section className="aman-card aman-detail-card" aria-label="Item details">
          <div className="aman-detail-card__topbar">
            <div className="aman-detail-card__nav">
              {isEditing ? (
                <button
                  type="button"
                  className="aman-icon-btn"
                  onClick={handleCancel}
                  title="Cancel"
                  aria-label="Cancel edit"
                >
                  <ArrowLeft size={16} strokeWidth={2} />
                </button>
              ) : (
                <span className="aman-detail-card__count">
                  {isAddingNew ? 'New Item' : currentItem.en}
                </span>
              )}
            </div>

            <div className="aman-detail-card__actions">
              {isEditing ? (
                <button
                  type="button"
                  className="aman-icon-btn aman-icon-btn--primary"
                  onClick={handleSave}
                  title="Save item"
                  aria-label="Save item"
                >
                  <Save size={16} strokeWidth={2} />
                </button>
              ) : (
                <button
                  type="button"
                  className="aman-icon-btn"
                  onClick={() => {
                    setIsEditing(true);
                    setSaveNotice(null);
                  }}
                  title="Edit item"
                  aria-label="Edit item"
                >
                  <Pencil size={16} strokeWidth={2} />
                </button>
              )}
            </div>
          </div>

          {saveNotice && <div className="aman-save-banner">{saveNotice}</div>}

          {/* Item Image & Summary */}
          <div className="aman-item-hero">
            <div className="aman-item-hero__thumb">
              {draft.image_url ? (
                <img
                  src={draft.image_url}
                  alt={draft.en || 'Item'}
                  className="aman-item-hero__img"
                />
              ) : (
                <Package size={28} strokeWidth={1.7} />
              )}
            </div>
            <div className="aman-item-hero__meta">
              <div className="aman-item-hero__title">
                {draft.en || 'New Item'}
              </div>
              <div className="aman-item-hero__sub">
                Barcode: {draft.bar_cd || '—'} · Category: {draft.category_cd}
              </div>
            </div>
          </div>

          {/* Item Fields (Inline Editable) */}
          <div className="aman-info-list">
            <div className="aman-info-row">
              <span className="aman-info-row__label">Item Name (EN)</span>
              {isEditing ? (
                <input
                  type="text"
                  className="aman-inline-input"
                  value={draft.en}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, en: e.target.value }))
                  }
                  placeholder="Item name in English"
                />
              ) : (
                <span className="aman-info-row__value">{draft.en}</span>
              )}
            </div>

            <div className="aman-info-row">
              <span className="aman-info-row__label">Item Name (AR)</span>
              {isEditing ? (
                <input
                  type="text"
                  className="aman-inline-input"
                  value={draft.ar}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, ar: e.target.value }))
                  }
                  placeholder="Item name in Arabic"
                />
              ) : (
                <span className="aman-info-row__value">{draft.ar}</span>
              )}
            </div>

            <div className="aman-info-row">
              <span className="aman-info-row__label">Barcode</span>
              {isEditing ? (
                <input
                  type="text"
                  className="aman-inline-input"
                  value={draft.bar_cd}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, bar_cd: e.target.value }))
                  }
                  placeholder="89014910"
                />
              ) : (
                <span className="aman-info-row__value">{draft.bar_cd || '—'}</span>
              )}
            </div>

            <div className="aman-info-row">
              <span className="aman-info-row__label">Category</span>
              <span className="aman-info-row__value">
                {draft.category_cd} (Dummy)
              </span>
            </div>

            <div className="aman-info-row">
              <span className="aman-info-row__label">Tax Rate</span>
              {isEditing ? (
                <input
                  type="text"
                  className="aman-inline-input"
                  value={draft.tax_rate}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, tax_rate: e.target.value }))
                  }
                />
              ) : (
                <span className="aman-info-row__value">{draft.tax_rate}</span>
              )}
            </div>
          </div>

          {/* Item in Stores */}
          <div className="aman-section-block">
            <h2 className="aman-section-block__title">Item in Stores</h2>
            <div className="aman-items-table-wrap">
              <table className="aman-items-table">
                <thead>
                  <tr>
                    <th>Store</th>
                    <th>Unit Price</th>
                    <th>Selling Price</th>
                    <th>Qty</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Store #{draft.store_id} (Branch {draft.branch_cd})</td>
                    <td>
                      {isEditing ? (
                        <input
                          type="text"
                          className="aman-inline-input aman-inline-input--sm"
                          value={draft.unit_price}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              unit_price: e.target.value,
                            }))
                          }
                        />
                      ) : (
                        draft.unit_price
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="text"
                          className="aman-inline-input aman-inline-input--sm"
                          value={draft.selling_price}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              selling_price: e.target.value,
                            }))
                          }
                        />
                      ) : (
                        draft.selling_price
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="text"
                          className="aman-inline-input aman-inline-input--sm"
                          value={draft.qty}
                          onChange={(e) =>
                            setDraft((prev) => ({ ...prev, qty: e.target.value }))
                          }
                        />
                      ) : (
                        draft.qty
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Variants Dummy Placeholder */}
          <div className="aman-section-block">
            <h2 className="aman-section-block__title">Variants</h2>
            <div className="aman-tab-placeholder">
              Variants placeholder (dummy data — full variants will be added later).
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
