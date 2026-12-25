import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  FilePlus2,
  ArrowLeft,
  Pencil,
  Save,
  Check,
  MoreVertical,
  Package,
  Plus,
  Upload,
} from 'lucide-react';

interface CategoryRef {
  id: number;
  parent_id: number | null;
  en: string;
  ar: string;
  approved: number;
}

interface VariantNameRef {
  variant_name_cd: number;
  variant_name: string;
  en: string;
  ar: string;
  unit_cd: number | null;
}

interface UnitRef {
  unit_cd: number;
  en: string;
  ar: string;
}

const DEFAULT_CATEGORIES: CategoryRef[] = [
  { id: 1, parent_id: null, en: 'Drinks', ar: 'شرب', approved: 1 },
  { id: 2, parent_id: 1, en: 'Coka-cola', ar: 'كوكا كولا', approved: 1 },
  { id: 3, parent_id: 1, en: 'Pipsi cola', ar: 'بيبسي كولا', approved: 1 },
  { id: 4, parent_id: null, en: 'test', ar: 'test', approved: 0 },
  { id: 5, parent_id: 4, en: 'Test', ar: 'test', approved: 0 },
];

const DEFAULT_VARIANT_NAMES: VariantNameRef[] = [
  { variant_name_cd: 1, variant_name: 'Fabric color', en: 'Color', ar: 'اللون', unit_cd: null },
  { variant_name_cd: 2, variant_name: 'Fabric width', en: 'Width', ar: 'العرض', unit_cd: 5 },
  { variant_name_cd: 3, variant_name: 'drinks Package type', en: 'Packaging Type', ar: 'نوع العبوة', unit_cd: null },
  { variant_name_cd: 4, variant_name: 'Drink volume', en: 'Volume', ar: 'الحجم', unit_cd: 6 },
];

const DEFAULT_UNITS: UnitRef[] = [
  { unit_cd: 4, en: 'piece', ar: 'حبة' },
  { unit_cd: 5, en: 'Meter', ar: 'متر' },
  { unit_cd: 6, en: 'Milliliters', ar: 'مليلتر' },
  { unit_cd: 7, en: 'Liter', ar: 'لتر' },
];

interface ProductItem {
  item_cd: number;
  bar_cd: string;
  en: string;
  ar: string;
  parent_category_id: string;
  category_cd: string;
  category_name: string;
  description: string;
  brand_cd: string;
  brand_name: string;
  supplier_name: string;
  unit_cd: string;
  tax_rate: string;
  unit_price: string;
  selling_price: string;
  max_discount_percent: string;
  status: 'Active' | 'Inactive';
  image_url: string;
  variant_label: string;
  variant_value: string;
  qty: string;
  store_name: string;
  store_name_ar: string;
  branch_name: string;
  in_store_sale: boolean;
  online_order: boolean;
  delivery_fulfillment: boolean;
}

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    item_cd: 7,
    bar_cd: '8546',
    en: 'Test Product',
    ar: 'منتج تجريبي',
    parent_category_id: '4',
    category_cd: '5',
    category_name: 'Test',
    description: 'test',
    brand_cd: '1',
    brand_name: 'test700',
    supplier_name: 'ABC',
    unit_cd: '5',
    tax_rate: '5',
    unit_price: '2',
    selling_price: '4',
    max_discount_percent: '2',
    status: 'Active',
    image_url: '',
    variant_label: 'Size',
    variant_value: 'LARGE',
    qty: '10',
    store_name: 'test1',
    store_name_ar: 'test1',
    branch_name: 'Head Office',
    in_store_sale: true,
    online_order: true,
    delivery_fulfillment: true,
  },
  {
    item_cd: 8,
    bar_cd: '89010588',
    en: 'KitKat',
    ar: 'كيت كات',
    parent_category_id: '1',
    category_cd: '2',
    category_name: 'Coka-cola',
    description: 'KitKat Chocolate',
    brand_cd: '1',
    brand_name: 'Nestlé',
    supplier_name: 'Kuwait Foods',
    unit_cd: '5',
    tax_rate: '2',
    unit_price: '1',
    selling_price: '2',
    max_discount_percent: '1',
    status: 'Active',
    image_url: '',
    variant_label: 'Size',
    variant_value: 'MEDIUM',
    qty: '5',
    store_name: 'test1',
    store_name_ar: 'test1',
    branch_name: 'Head Office',
    in_store_sale: true,
    online_order: true,
    delivery_fulfillment: true,
  },
  {
    item_cd: 9,
    bar_cd: '89014910',
    en: 'Lays',
    ar: 'ليز',
    parent_category_id: '1',
    category_cd: '3',
    category_name: 'Pipsi cola',
    description: 'Lays Classic Chips',
    brand_cd: '1',
    brand_name: 'PepsiCo',
    supplier_name: 'Gulf Distributors',
    unit_cd: '5',
    tax_rate: '2',
    unit_price: '1',
    selling_price: '2',
    max_discount_percent: '2',
    status: 'Active',
    image_url: '',
    variant_label: 'Size',
    variant_value: 'REGULAR',
    qty: '10',
    store_name: 'test1',
    store_name_ar: 'test1',
    branch_name: 'Head Office',
    in_store_sale: true,
    online_order: true,
    delivery_fulfillment: true,
  },
];

type RightTab = 'stores' | 'store' | 'specifications' | 'offers' | 'photo';

export function VendorProducts() {
  const [items, setItems] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryRef[]>(DEFAULT_CATEGORIES);
  const [variantNames, setVariantNames] =
    useState<VariantNameRef[]>(DEFAULT_VARIANT_NAMES);
  const [units, setUnits] = useState<UnitRef[]>(DEFAULT_UNITS);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<RightTab>('stores');

  // New Category / Sub-category ("Other") fields
  const [newCategoryEn, setNewCategoryEn] = useState('');
  const [newCategoryAr, setNewCategoryAr] = useState('');
  const [newVariantOne, setNewVariantOne] = useState('');
  const [newVariantTwo, setNewVariantTwo] = useState('');
  const [newCategoryUnit, setNewCategoryUnit] = useState('');
  const [newImageRatio, setNewImageRatio] = useState('');

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.categories) && data.categories.length > 0) {
          setCategories(data.categories as CategoryRef[]);
        }
        if (Array.isArray(data?.variantNames) && data.variantNames.length > 0) {
          setVariantNames(data.variantNames as VariantNameRef[]);
        }
        if (Array.isArray(data?.units) && data.units.length > 0) {
          setUnits(data.units as UnitRef[]);
        }
      })
      .catch(() => {
        // keep defaults
      });
  }, []);

  const parentCategories = useMemo(
    () => categories.filter((c) => c.parent_id === null),
    [categories]
  );

  // 2x2 search filters
  const [filterCategory, setFilterCategory] = useState('');
  const [filterSupplier, setFilterSupplier] = useState('');
  const [filterItemCode, setFilterItemCode] = useState('');
  const [filterBarCode, setFilterBarCode] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [draft, setDraft] = useState<ProductItem | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeData) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setDraft((prev) => (prev ? { ...prev, image_url: dataUrl } : prev));
      setItems((prev) =>
        prev.map((item) =>
          item.item_cd === activeData.item_cd
            ? { ...item, image_url: dataUrl }
            : item
        )
      );
      setSaveNotice('Item image uploaded.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (
        filterCategory.trim() &&
        !item.category_name
          .toLowerCase()
          .includes(filterCategory.trim().toLowerCase())
      ) {
        return false;
      }
      if (
        filterSupplier.trim() &&
        !item.supplier_name
          .toLowerCase()
          .includes(filterSupplier.trim().toLowerCase())
      ) {
        return false;
      }
      if (
        filterItemCode.trim() &&
        !item.brand_name.toLowerCase().includes(filterItemCode.trim().toLowerCase())
      ) {
        return false;
      }
      if (
        filterBarCode.trim() &&
        !item.bar_cd.toLowerCase().includes(filterBarCode.trim().toLowerCase()) &&
        !item.en.toLowerCase().includes(filterBarCode.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [items, filterCategory, filterSupplier, filterItemCode, filterBarCode]);

  const currentItem =
    selectedId !== null ? items.find((i) => i.item_cd === selectedId) || null : null;

  const handleSelectItem = (item: ProductItem) => {
    setSelectedId(item.item_cd);
    setDraft(item);
    setIsEditing(false);
    setIsAddingNew(false);
    setSaveNotice(null);
  };

  const handleBackToList = () => {
    setSelectedId(null);
    setDraft(null);
    setIsEditing(false);
    setIsAddingNew(false);
    setSaveNotice(null);
  };

  const handleStartAddNew = () => {
    const nextCode =
      items.reduce((max, item) => Math.max(max, item.item_cd), 0) + 1;
    const emptyItem: ProductItem = {
      item_cd: nextCode,
      bar_cd: '',
      en: '',
      ar: '',
      parent_category_id: '1',
      category_cd: '2',
      category_name: 'Coka-cola',
      description: '',
      brand_cd: '1',
      brand_name: 'SpotLot',
      supplier_name: 'ABC',
      unit_cd: '5',
      tax_rate: '5',
      unit_price: '1',
      selling_price: '2',
      max_discount_percent: '0',
      status: 'Active',
      image_url: '',
      variant_label: 'Size',
      variant_value: 'LARGE',
      qty: '10',
      store_name: 'test1',
      store_name_ar: 'test1',
      branch_name: 'Head Office',
      in_store_sale: true,
      online_order: true,
      delivery_fulfillment: true,
    };
    setDraft(emptyItem);
    setSelectedId(nextCode);
    setIsAddingNew(true);
    setIsEditing(true);
    setSaveNotice(null);
  };

  const resetNewCategoryFields = () => {
    setNewCategoryEn('');
    setNewCategoryAr('');
    setNewVariantOne('');
    setNewVariantTwo('');
    setNewCategoryUnit('');
    setNewImageRatio('');
  };

  const handleSave = async () => {
    if (!draft) return;
    const cleanEn = draft.en.trim() || `Item ${draft.item_cd}`;
    const cleanAr = draft.ar.trim() || cleanEn;
    let saved: ProductItem = { ...draft, en: cleanEn, ar: cleanAr };

    const isOtherParent = draft.parent_category_id === 'other';
    const isOtherSub = draft.category_cd === 'other';

    if ((isOtherParent || isOtherSub) && newCategoryEn.trim()) {
      const catEn = newCategoryEn.trim();
      const catAr = newCategoryAr.trim() || catEn;
      const parentIdNum =
        isOtherSub && !isOtherParent && draft.parent_category_id
          ? Number(draft.parent_category_id)
          : null;

      let createdCat: CategoryRef = {
        id: categories.reduce((m, c) => Math.max(m, c.id), 0) + 1,
        parent_id: parentIdNum,
        en: catEn,
        ar: catAr,
        approved: 1,
      };

      try {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            parentId: parentIdNum,
            en: catEn,
            ar: catAr,
            variantOneName: newVariantOne ? Number(newVariantOne) : null,
            variantTwoName: newVariantTwo ? Number(newVariantTwo) : null,
            unitCd: newCategoryUnit ? Number(newCategoryUnit) : null,
            imageRatio: newImageRatio ? Number(newImageRatio) : null,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.category) {
            createdCat = data.category as CategoryRef;
          }
        }
      } catch {
        // fallback to local createdCat
      }

      setCategories((prev) => [...prev, createdCat]);
      saved = {
        ...saved,
        parent_category_id:
          createdCat.parent_id !== null
            ? String(createdCat.parent_id)
            : String(createdCat.id),
        category_cd: String(createdCat.id),
        category_name: createdCat.en,
      };
      resetNewCategoryFields();
    }

    if (isAddingNew) {
      setItems((prev) => [saved, ...prev]);
      setSelectedId(saved.item_cd);
      setIsAddingNew(false);
      setSaveNotice('Item added.');
    } else {
      setItems((prev) =>
        prev.map((item) => (item.item_cd === saved.item_cd ? saved : item))
      );
      setSaveNotice('Item updated.');
    }

    setDraft(saved);
    setIsEditing(false);
  };

  const activeData = draft || currentItem;

  const subCategories = useMemo(() => {
    if (!activeData?.parent_category_id) return [];
    const parentNum = Number(activeData.parent_category_id);
    return categories.filter((c) => c.parent_id === parentNum);
  }, [categories, activeData?.parent_category_id]);

  const getCategoryDisplay = (item: ProductItem) => {
    const parent = categories.find((c) => String(c.id) === item.parent_category_id);
    const sub = categories.find((c) => String(c.id) === item.category_cd);
    if (parent && sub && sub.id !== parent.id) {
      return `${parent.en} / ${sub.en}`;
    }
    return sub?.en || parent?.en || item.category_name || item.category_cd;
  };

  return (
    <div className="aman-page">
      <div className="aman-page__top">
        <h1 className="aman-page__heading">Items</h1>
      </div>

      {/* 50 / 50 Amanrow Split */}
      <div className="aman-items-split">
        {/* Left Card: Either Search + Table OR Item Detail Key-Value List */}
        <section className="aman-card aman-items-left-card" aria-label="Items panel">
          {!activeData ? (
            <>
              <div className="aman-items-toolbar">
                <button
                  type="button"
                  className="aman-plain-icon-btn"
                  title="Search"
                  aria-label="Search"
                >
                  <Search size={18} strokeWidth={1.9} />
                </button>
                <button
                  type="button"
                  className="aman-plain-icon-btn"
                  onClick={handleStartAddNew}
                  title="Add new item"
                  aria-label="Add new item"
                >
                  <FilePlus2 size={18} strokeWidth={1.9} />
                </button>
              </div>

              <div className="aman-items-filter-grid">
                <select
                  className="aman-inline-input"
                  value={filterItemCode}
                  onChange={(e) => setFilterItemCode(e.target.value)}
                  aria-label="Filter by brand"
                >
                  <option value="">All Brands</option>
                  {Array.from(new Set(items.map((i) => i.brand_name))).map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <select
                  className="aman-inline-input"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="">All Categories</option>
                  {Array.from(new Set(items.map((i) => i.category_name))).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  className="aman-inline-input"
                  value={filterSupplier}
                  onChange={(e) => setFilterSupplier(e.target.value)}
                  aria-label="Filter by supplier"
                >
                  <option value="">All Suppliers</option>
                  {Array.from(new Set(items.map((i) => i.supplier_name))).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  className="aman-inline-input"
                  placeholder="Title / Bar Code"
                  value={filterBarCode}
                  onChange={(e) => setFilterBarCode(e.target.value)}
                />
              </div>

              <div className="aman-items-table-wrap">
                <table className="aman-items-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Brand</th>
                      <th>Supplier</th>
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
                      filteredItems.map((item) => (
                        <tr key={item.item_cd} onClick={() => handleSelectItem(item)}>
                          <td className="aman-items-row__name">{item.en}</td>
                          <td>{item.category_name}</td>
                          <td>{item.brand_name}</td>
                          <td>{item.supplier_name}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <div className="aman-detail-card__topbar">
                <div className="aman-detail-card__nav">
                  <button
                    type="button"
                    className="aman-plain-icon-btn"
                    onClick={handleBackToList}
                    title="Back to items"
                    aria-label="Back to items"
                  >
                    <ArrowLeft size={18} strokeWidth={2} />
                  </button>
                </div>
                <div className="aman-detail-card__actions">
                  {isEditing ? (
                    <button
                      type="button"
                      className="aman-icon-btn aman-icon-btn--primary"
                      onClick={handleSave}
                      title="Save"
                      aria-label="Save item"
                    >
                      <Save size={16} strokeWidth={2} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="aman-plain-icon-btn"
                      onClick={() => {
                        setIsEditing(true);
                        setSaveNotice(null);
                      }}
                      title="Edit"
                      aria-label="Edit item"
                    >
                      <Pencil size={18} strokeWidth={1.9} />
                    </button>
                  )}
                </div>
              </div>

              {saveNotice && <div className="aman-save-banner">{saveNotice}</div>}

              <div className="aman-info-list">
                <div className="aman-info-row">
                  <span className="aman-info-row__label">Bar Code</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="aman-inline-input"
                      value={activeData.bar_cd}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev ? { ...prev, bar_cd: e.target.value } : prev
                        )
                      }
                    />
                  ) : (
                    <span className="aman-info-row__value">{activeData.bar_cd || '—'}</span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Item Code</span>
                  <span className="aman-info-row__value">{activeData.item_cd}</span>
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Item Name</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="aman-inline-input"
                      value={activeData.en}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev ? { ...prev, en: e.target.value } : prev
                        )
                      }
                    />
                  ) : (
                    <span className="aman-info-row__value">{activeData.en}</span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Item Name Ar</span>
                  {isEditing ? (
                    <input
                      type="text"
                      dir="rtl"
                      className="aman-inline-input"
                      value={activeData.ar}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev ? { ...prev, ar: e.target.value } : prev
                        )
                      }
                    />
                  ) : (
                    <span className="aman-info-row__value aman-info-row__value--rtl">
                      {activeData.ar}
                    </span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Category</span>
                  {isEditing ? (
                    activeData.parent_category_id === 'other' ? (
                      <select
                        className="aman-inline-input"
                        aria-label="Category"
                        value="other"
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val !== 'other') {
                            resetNewCategoryFields();
                            const matchingSubs = categories.filter(
                              (c) => String(c.parent_id) === val
                            );
                            const firstSub = matchingSubs[0];
                            const parentObj = categories.find(
                              (c) => String(c.id) === val
                            );
                            setDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    parent_category_id: val,
                                    category_cd: firstSub ? String(firstSub.id) : val,
                                    category_name:
                                      firstSub?.en || parentObj?.en || prev.category_name,
                                  }
                                : prev
                            );
                          }
                        }}
                      >
                        <option value="">Select</option>
                        {parentCategories.map((cat) => (
                          <option key={cat.id} value={String(cat.id)}>
                            {cat.en}
                          </option>
                        ))}
                        <option value="other">Other</option>
                      </select>
                    ) : (
                      <div className="aman-category-pair">
                        <select
                          className="aman-inline-input"
                          aria-label="Category"
                          value={activeData.parent_category_id}
                          onChange={(e) => {
                            const nextParentId = e.target.value;
                            if (nextParentId === 'other') {
                              resetNewCategoryFields();
                              setDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      parent_category_id: 'other',
                                      category_cd: 'other',
                                    }
                                  : prev
                              );
                              return;
                            }
                            const matchingSubs = categories.filter(
                              (c) => String(c.parent_id) === nextParentId
                            );
                            const firstSub = matchingSubs[0];
                            const parentObj = categories.find(
                              (c) => String(c.id) === nextParentId
                            );
                            setDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    parent_category_id: nextParentId,
                                    category_cd: firstSub ? String(firstSub.id) : nextParentId,
                                    category_name:
                                      firstSub?.en || parentObj?.en || prev.category_name,
                                  }
                                : prev
                            );
                          }}
                        >
                          <option value="">Select</option>
                          {parentCategories.map((cat) => (
                            <option key={cat.id} value={String(cat.id)}>
                              {cat.en}
                            </option>
                          ))}
                          <option value="other">Other</option>
                        </select>

                        <select
                          className="aman-inline-input"
                          aria-label="Sub category"
                          value={activeData.category_cd}
                          onChange={(e) => {
                            const nextSubId = e.target.value;
                            if (nextSubId === 'other') {
                              resetNewCategoryFields();
                              setDraft((prev) =>
                                prev ? { ...prev, category_cd: 'other' } : prev
                              );
                              return;
                            }
                            const subObj = categories.find(
                              (c) => String(c.id) === nextSubId
                            );
                            setDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    category_cd: nextSubId,
                                    category_name: subObj?.en || prev.category_name,
                                  }
                                : prev
                            );
                          }}
                        >
                          <option value="">Select sub category</option>
                          {subCategories.map((sub) => (
                            <option key={sub.id} value={String(sub.id)}>
                              {sub.en}
                            </option>
                          ))}
                          <option value="other">Other</option>
                        </select>
                      </div>
                    )
                  ) : (
                    <span className="aman-info-row__value">
                      {getCategoryDisplay(activeData)}
                    </span>
                  )}
                </div>

                {isEditing &&
                  (activeData.parent_category_id === 'other' ||
                    activeData.category_cd === 'other') && (
                    <>
                      <div className="aman-info-row">
                        <span className="aman-info-row__label">New Category</span>
                        <input
                          type="text"
                          className="aman-inline-input"
                          value={newCategoryEn}
                          onChange={(e) => setNewCategoryEn(e.target.value)}
                          placeholder="English"
                        />
                      </div>

                      <div className="aman-info-row">
                        <span className="aman-info-row__label">New Category Ar</span>
                        <input
                          type="text"
                          dir="rtl"
                          className="aman-inline-input"
                          value={newCategoryAr}
                          onChange={(e) => setNewCategoryAr(e.target.value)}
                          placeholder="عربي"
                        />
                      </div>

                      <div className="aman-info-row">
                        <span className="aman-info-row__label">Variant One Name</span>
                        <select
                          className="aman-inline-input"
                          value={newVariantOne}
                          onChange={(e) => setNewVariantOne(e.target.value)}
                        >
                          <option value="">Select</option>
                          {variantNames.map((v) => (
                            <option key={v.variant_name_cd} value={String(v.variant_name_cd)}>
                              {v.variant_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="aman-info-row">
                        <span className="aman-info-row__label">Variant Two Name</span>
                        <select
                          className="aman-inline-input"
                          value={newVariantTwo}
                          onChange={(e) => setNewVariantTwo(e.target.value)}
                        >
                          <option value="">Select</option>
                          {variantNames.map((v) => (
                            <option key={v.variant_name_cd} value={String(v.variant_name_cd)}>
                              {v.variant_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="aman-info-row">
                        <span className="aman-info-row__label">Category Unit</span>
                        <select
                          className="aman-inline-input"
                          value={newCategoryUnit}
                          onChange={(e) => setNewCategoryUnit(e.target.value)}
                        >
                          <option value="">Select</option>
                          {units.map((u) => (
                            <option key={u.unit_cd} value={String(u.unit_cd)}>
                              {u.en}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="aman-info-row">
                        <span className="aman-info-row__label">Image Ratio</span>
                        <select
                          className="aman-inline-input"
                          value={newImageRatio}
                          onChange={(e) => setNewImageRatio(e.target.value)}
                        >
                          <option value="">Select</option>
                          <option value="1">Square</option>
                          <option value="2">Rectangle</option>
                        </select>
                      </div>
                    </>
                  )}

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Description</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="aman-inline-input"
                      value={activeData.description}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev ? { ...prev, description: e.target.value } : prev
                        )
                      }
                    />
                  ) : (
                    <span className="aman-info-row__value">
                      {activeData.description || '—'}
                    </span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Brand</span>
                  <span className="aman-info-row__value">{activeData.brand_cd}</span>
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Unit</span>
                  <span className="aman-info-row__value">{activeData.unit_cd}</span>
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Tax Rate</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="aman-inline-input"
                      value={activeData.tax_rate}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev ? { ...prev, tax_rate: e.target.value } : prev
                        )
                      }
                    />
                  ) : (
                    <span className="aman-info-row__value">{activeData.tax_rate}</span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Supplier Price</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="aman-inline-input"
                      value={activeData.unit_price}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev ? { ...prev, unit_price: e.target.value } : prev
                        )
                      }
                    />
                  ) : (
                    <span className="aman-info-row__value">{activeData.unit_price}</span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Selling price</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="aman-inline-input"
                      value={activeData.selling_price}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev ? { ...prev, selling_price: e.target.value } : prev
                        )
                      }
                    />
                  ) : (
                    <span className="aman-info-row__value">
                      {activeData.selling_price}
                    </span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Discount</span>
                  {isEditing ? (
                    <input
                      type="text"
                      className="aman-inline-input"
                      value={activeData.max_discount_percent}
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev
                            ? { ...prev, max_discount_percent: e.target.value }
                            : prev
                        )
                      }
                    />
                  ) : (
                    <span className="aman-info-row__value">
                      {activeData.max_discount_percent}
                    </span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Item Status</span>
                  <span className="aman-info-row__value">{activeData.status}</span>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Right Card: Item In Stores | Store | Specifications | Offers | Photo */}
        <section className="aman-card aman-items-right-card" aria-label="Item tabs">
          <div className="aman-items-tabs-bar">
            <div className="aman-tabs aman-tabs--compact" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'stores'}
                className={`aman-tab ${activeTab === 'stores' ? 'aman-tab--active' : ''}`}
                onClick={() => setActiveTab('stores')}
              >
                Item In Stores
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'store'}
                className={`aman-tab ${activeTab === 'store' ? 'aman-tab--active' : ''}`}
                onClick={() => setActiveTab('store')}
              >
                Store
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'specifications'}
                className={`aman-tab ${
                  activeTab === 'specifications' ? 'aman-tab--active' : ''
                }`}
                onClick={() => setActiveTab('specifications')}
              >
                Specifications
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'offers'}
                className={`aman-tab ${activeTab === 'offers' ? 'aman-tab--active' : ''}`}
                onClick={() => setActiveTab('offers')}
              >
                Offers
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'photo'}
                className={`aman-tab ${activeTab === 'photo' ? 'aman-tab--active' : ''}`}
                onClick={() => setActiveTab('photo')}
              >
                Photo
              </button>
            </div>
            <button
              type="button"
              className="aman-plain-icon-btn"
              aria-label="More options"
            >
              <MoreVertical size={17} />
            </button>
          </div>

          {!activeData ? (
            <div className="aman-items-empty-msg">
              Select an item from the list, or search by Item Code / Bar Code.
            </div>
          ) : activeTab === 'stores' ? (
            <div className="aman-items-tab-body">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleImageFileChange}
              />
              <div className="aman-item-banner">
                {activeData.image_url ? (
                  <img
                    src={activeData.image_url}
                    alt={activeData.en}
                    className="aman-item-banner__img"
                  />
                ) : (
                  <div className="aman-item-banner__placeholder">
                    <Package size={36} strokeWidth={1.5} />
                    <span>{activeData.en}</span>
                  </div>
                )}
                <button
                  type="button"
                  className="aman-banner-upload-btn"
                  onClick={() => imageInputRef.current?.click()}
                >
                  <Upload size={14} />
                  <span>{activeData.image_url ? 'Change image' : 'Upload image'}</span>
                </button>
              </div>

              <div className="aman-item-title-block">{activeData.en}</div>

              <div className="aman-variant-row">
                <span className="aman-variant-label">{activeData.variant_label}</span>
                <span className="aman-variant-chip">{activeData.variant_value}</span>
              </div>

              <div>
                <button
                  type="button"
                  className="aman-add-variant-btn"
                  title="Dummy placeholder"
                >
                  <Plus size={14} />
                  <span>Add variant</span>
                </button>
              </div>

              <div className="aman-qty-card">
                <div className="aman-qty-card__head">
                  Total Qty • All variants: <strong>{activeData.qty}</strong>
                </div>
                <table className="aman-items-table">
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>Store • Branch</th>
                      <th>Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{activeData.variant_value}</td>
                      <td>
                        {activeData.store_name} • {activeData.branch_name}
                      </td>
                      <td>
                        <span className="aman-qty-pill">{activeData.qty}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'store' ? (
            <div className="aman-items-tab-body">
              <div className="aman-store-card">
                <div className="aman-store-card__header">
                  <strong>Store</strong>
                  <button
                    type="button"
                    className="aman-store-edit-btn"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </button>
                </div>

                <div className="aman-store-field">
                  <span className="aman-store-field__label">Store Name</span>
                  <span className="aman-store-field__val">{activeData.store_name}</span>
                </div>

                <div className="aman-store-field">
                  <span className="aman-store-field__label">Store Name Ar</span>
                  <span className="aman-store-field__val aman-info-row__value--rtl">
                    {activeData.store_name_ar}
                  </span>
                </div>

                <div className="aman-store-field">
                  <span className="aman-store-field__label">Branch</span>
                  <span className="aman-store-field__val">{activeData.branch_name}</span>
                </div>

                <div className="aman-store-flags">
                  <div className="aman-store-flag">
                    <Check size={15} className="aman-store-flag__icon" />
                    <span>In-store sale</span>
                  </div>
                  <div className="aman-store-flag">
                    <Check size={15} className="aman-store-flag__icon" />
                    <span>Online order</span>
                  </div>
                  <div className="aman-store-flag">
                    <Check size={15} className="aman-store-flag__icon" />
                    <span>Delivery fulfillment</span>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'photo' ? (
            <div className="aman-items-tab-body">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleImageFileChange}
              />
              <div className="aman-item-banner">
                {activeData.image_url ? (
                  <img
                    src={activeData.image_url}
                    alt={activeData.en}
                    className="aman-item-banner__img"
                  />
                ) : (
                  <div className="aman-item-banner__placeholder">
                    <Package size={36} strokeWidth={1.5} />
                    <span>No photo uploaded</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                className="aman-save-addr-btn"
                onClick={() => imageInputRef.current?.click()}
              >
                {activeData.image_url ? 'Change Photo' : 'Upload Photo'}
              </button>
            </div>
          ) : (
            <div className="aman-items-empty-msg">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} (dummy placeholder)
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
