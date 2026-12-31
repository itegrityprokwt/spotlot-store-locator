import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  FilePlus2,
  ArrowLeft,
  Pencil,
  Save,
  X,
  Loader2,
  Check,
  MoreVertical,
  Package,
  Upload,
} from 'lucide-react';

interface CategoryRef {
  id: number;
  parent_id: number | null;
  en: string;
  ar: string;
  variant_one_name?: number | null;
  variant_two_name?: number | null;
  variant_one_multiple?: boolean;
  variant_two_multiple?: boolean;
  approved: number;
}

interface VariantNameRef {
  variant_name_cd: number;
  variant_name: string;
  en: string;
  ar: string;
  unit_cd: number | null;
}

interface VariantValueRef {
  variant_cd: number;
  en: string;
  ar: string;
  variant_name_cd: number;
}

interface UnitRef {
  unit_cd: number;
  en: string;
  ar: string;
}

interface BrandRef {
  brand_cd?: number;
  id?: number;
  en?: string;
  name?: string;
  brand_name?: string;
  ar?: string;
}

const DEFAULT_BRANDS: BrandRef[] = [
  { brand_cd: 1, en: 'SpotLot', ar: 'سبوت لوت' },
  { brand_cd: 2, en: 'Nestlé', ar: 'نستله' },
  { brand_cd: 3, en: 'PepsiCo', ar: 'بيبسيكو' },
];

interface SavedVariantChip {
  label: string;
  value: string;
  unit?: string;
}

interface SavedVariant {
  id: number;
  chips: SavedVariantChip[];
  displayLabel: string;
  supplierPrice: string;
  sellingPrice: string;
  discountPercent: string;
  qty: number;
  storeName: string;
  branchName: string;
}

const DEFAULT_CATEGORIES: CategoryRef[] = [
  { id: 1, parent_id: null, en: 'Drinks', ar: 'شرب', variant_one_name: 4, variant_two_name: 3, variant_one_multiple: false, variant_two_multiple: false, approved: 1 },
  { id: 2, parent_id: 1, en: 'Coka-cola', ar: 'كوكا كولا', variant_one_name: 3, variant_two_name: 4, variant_one_multiple: true, variant_two_multiple: true, approved: 1 },
  { id: 3, parent_id: 1, en: 'Pipsi cola', ar: 'بيبسي كولا', variant_one_name: 3, variant_two_name: 4, variant_one_multiple: false, variant_two_multiple: false, approved: 1 },
  { id: 4, parent_id: null, en: 'test', ar: 'test', variant_one_name: 3, variant_two_name: 4, variant_one_multiple: false, variant_two_multiple: false, approved: 0 },
  { id: 5, parent_id: 4, en: 'Test', ar: 'test', variant_one_name: 3, variant_two_name: 4, variant_one_multiple: false, variant_two_multiple: false, approved: 0 },
];

const DEFAULT_VARIANT_NAMES: VariantNameRef[] = [
  { variant_name_cd: 1, variant_name: 'Fabric color', en: 'Color', ar: 'اللون', unit_cd: null },
  { variant_name_cd: 2, variant_name: 'Fabric width', en: 'Width', ar: 'العرض', unit_cd: 5 },
  { variant_name_cd: 3, variant_name: 'drinks Package type', en: 'Packaging Type', ar: 'نوع العبوة', unit_cd: null },
  { variant_name_cd: 4, variant_name: 'Drink volume', en: 'Volume', ar: 'الحجم', unit_cd: 6 },
];

const DEFAULT_VARIANT_VALUES: VariantValueRef[] = [
  { variant_cd: 2, en: 'Red', ar: 'أحمر', variant_name_cd: 1 },
  { variant_cd: 3, en: '90', ar: '90', variant_name_cd: 2 },
  { variant_cd: 4, en: 'Glass Bottle', ar: 'عبوة زجاجية', variant_name_cd: 3 },
  { variant_cd: 5, en: 'Plastic Bottle', ar: 'عبوة بلاستيكية', variant_name_cd: 3 },
  { variant_cd: 6, en: '100', ar: '100', variant_name_cd: 2 },
  { variant_cd: 7, en: '250', ar: '250', variant_name_cd: 4 },
  { variant_cd: 8, en: '330', ar: '330', variant_name_cd: 4 },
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
  savedVariants?: SavedVariant[];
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
  const [variantValues, setVariantValues] =
    useState<VariantValueRef[]>(DEFAULT_VARIANT_VALUES);
  const [units, setUnits] = useState<UnitRef[]>(DEFAULT_UNITS);
  const [brands, setBrands] = useState<BrandRef[]>(DEFAULT_BRANDS);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<RightTab>('stores');

  // New Category / Sub-category / Brand / Unit ("Other") same-line fields
  const [newCategoryEn, setNewCategoryEn] = useState('');
  const [newSubCategoryEn, setNewSubCategoryEn] = useState('');
  const [newBrandEn, setNewBrandEn] = useState('');
  const [newUnitEn, setNewUnitEn] = useState('');
  const [newVariantOneEn, setNewVariantOneEn] = useState('');
  const [newVariantTwoEn, setNewVariantTwoEn] = useState('');
  const [newCategoryStep, setNewCategoryStep] = useState<'names' | 'values'>('names');
  const [newVariantOneValues, setNewVariantOneValues] = useState<string[]>([]);
  const [newVariantTwoValues, setNewVariantTwoValues] = useState<string[]>([]);
  const [newVariantOneValInput, setNewVariantOneValInput] = useState('');
  const [newVariantTwoValInput, setNewVariantTwoValInput] = useState('');

  // New Variant Value ("Other") inside + popover
  const [otherVariantSlot, setOtherVariantSlot] = useState<1 | 2 | null>(null);
  const [newVariantValEn, setNewVariantValEn] = useState('');
  const [newVariantValAr, setNewVariantValAr] = useState('');

  // New Variant form state
  const [variantOneVal, setVariantOneVal] = useState('');
  const [variantTwoVal, setVariantTwoVal] = useState('');
  const [openVariantSlot, setOpenVariantSlot] = useState<1 | 2 | null>(null);
  const [isEditingVariants, setIsEditingVariants] = useState(false);
  const [isCustomVariantsOpen, setIsCustomVariantsOpen] = useState(false);
  const [isSavingItem, setIsSavingItem] = useState(false);
  const [variantSupplierPrice, setVariantSupplierPrice] = useState('');
  const [variantSellingPrice, setVariantSellingPrice] = useState('');
  const [variantDiscount, setVariantDiscount] = useState('');
  const [variantQty, setVariantQty] = useState('');
  const [savingVariant, setSavingVariant] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/categories').then((res) => (res.ok ? res.json() : null)),
      fetch('/api/variants').then((res) => (res.ok ? res.json() : null)),
    ])
      .then(([catData, varData]) => {
        const loadedVariantNames: VariantNameRef[] =
          Array.isArray(catData?.variantNames) && catData.variantNames.length > 0
            ? (catData.variantNames as VariantNameRef[])
            : DEFAULT_VARIANT_NAMES;
        const loadedUnits: UnitRef[] =
          Array.isArray(catData?.units) && catData.units.length > 0
            ? (catData.units as UnitRef[])
            : DEFAULT_UNITS;

        const loadedCategories: CategoryRef[] =
          Array.isArray(catData?.categories) && catData.categories.length > 0
            ? (catData.categories as CategoryRef[])
            : DEFAULT_CATEGORIES;
        const loadedBrands: BrandRef[] =
          Array.isArray(catData?.brands) && catData.brands.length > 0
            ? (catData.brands as BrandRef[])
            : DEFAULT_BRANDS;

        if (Array.isArray(catData?.categories) && catData.categories.length > 0) {
          setCategories(loadedCategories);
        }
        if (Array.isArray(catData?.variantNames) && catData.variantNames.length > 0) {
          setVariantNames(loadedVariantNames);
        }
        if (Array.isArray(catData?.variantValues) && catData.variantValues.length > 0) {
          setVariantValues(catData.variantValues as VariantValueRef[]);
        }
        if (Array.isArray(catData?.units) && catData.units.length > 0) {
          setUnits(loadedUnits);
        }
        if (Array.isArray(catData?.brands) && catData.brands.length > 0) {
          setBrands(loadedBrands);
        }

        const dbItems = (Array.isArray(varData?.items) ? varData.items : []) as {
          item_cd: number;
          en: string;
          ar: string;
          category_cd: number;
          brand_cd: number;
          unit_cd: number;
          tax_rate: number;
          item_status_cd: number;
          bar_cd: string | null;
          image_url: string | null;
        }[];
        const dbVarieties = (
          Array.isArray(varData?.varieties) ? varData.varieties : []
        ) as {
          variety_id: number;
          item_cd: number;
          varieties: Record<string, string>;
          unit_price: number;
          selling_price: number;
          max_discount_percent: number;
        }[];
        const dbStocks = (Array.isArray(varData?.stocks) ? varData.stocks : []) as {
          variety_id: number;
          qty: number;
        }[];

        if (dbItems.length > 0 || dbVarieties.length > 0) {
          setItems((prev) => {
            const merged = prev.map((item) => {
              const dbRow = dbItems.find((d) => Number(d.item_cd) === item.item_cd);
              if (!dbRow) return item;
              const catObj = loadedCategories.find(
                (c) => c.id === Number(dbRow.category_cd)
              );
              const parentId = catObj?.parent_id
                ? String(catObj.parent_id)
                : String(dbRow.category_cd);
              const bObj = loadedBrands.find(
                (b) => Number(b.brand_cd ?? b.id) === Number(dbRow.brand_cd)
              );
              return {
                ...item,
                en: dbRow.en || item.en,
                ar: dbRow.ar || item.ar,
                category_cd: String(dbRow.category_cd),
                parent_category_id: parentId,
                category_name: catObj?.en || item.category_name,
                brand_cd: String(dbRow.brand_cd),
                brand_name: bObj?.en || bObj?.name || item.brand_name,
                unit_cd: String(dbRow.unit_cd),
                tax_rate: String(dbRow.tax_rate ?? item.tax_rate),
                bar_cd: dbRow.bar_cd ?? item.bar_cd,
                image_url: dbRow.image_url ?? item.image_url,
              };
            });

            for (const dbRow of dbItems) {
              if (merged.some((m) => m.item_cd === Number(dbRow.item_cd))) continue;
              const catObj = loadedCategories.find(
                (c) => c.id === Number(dbRow.category_cd)
              );
              const bObj = loadedBrands.find(
                (b) => Number(b.brand_cd ?? b.id) === Number(dbRow.brand_cd)
              );
              merged.push({
                item_cd: Number(dbRow.item_cd),
                bar_cd: dbRow.bar_cd || '',
                en: dbRow.en,
                ar: dbRow.ar || dbRow.en,
                parent_category_id: catObj?.parent_id
                  ? String(catObj.parent_id)
                  : String(dbRow.category_cd),
                category_cd: String(dbRow.category_cd),
                category_name: catObj?.en || String(dbRow.category_cd),
                description: '',
                brand_cd: String(dbRow.brand_cd),
                brand_name: bObj?.en || bObj?.name || String(dbRow.brand_cd),
                supplier_name: 'ABC',
                unit_cd: String(dbRow.unit_cd),
                tax_rate: String(dbRow.tax_rate ?? 0),
                unit_price: '0',
                selling_price: '0',
                max_discount_percent: '0',
                status: dbRow.item_status_cd === 1 ? 'Active' : 'Inactive',
                image_url: dbRow.image_url || '',
                variant_label: 'Size',
                variant_value: 'STANDARD',
                qty: '0',
                store_name: 'test1',
                store_name_ar: 'test1',
                branch_name: 'Head Office',
                in_store_sale: true,
                online_order: true,
                delivery_fulfillment: true,
              });
            }

            return merged.map((item) => {
              const matching = dbVarieties.filter(
                (v) => Number(v.item_cd) === item.item_cd
              );
              if (matching.length === 0) return item;
              const mapped: SavedVariant[] = matching.map((v) => {
                const entries =
                  v.varieties && typeof v.varieties === 'object'
                    ? Object.entries(v.varieties)
                    : [];
                const chips: SavedVariantChip[] = entries.map(([label, val]) => {
                  const vn = loadedVariantNames.find(
                    (n) => n.en.toLowerCase() === label.toLowerCase()
                  );
                  const unitObj = vn?.unit_cd
                    ? loadedUnits.find((u) => u.unit_cd === vn.unit_cd)
                    : undefined;
                  return {
                    label,
                    value: String(val),
                    unit: unitObj?.en || undefined,
                  };
                });
                const stockRow = dbStocks.find(
                  (s) => Number(s.variety_id) === Number(v.variety_id)
                );
                return {
                  id: Number(v.variety_id),
                  chips,
                  displayLabel:
                    chips
                      .map((c) => (c.unit ? `${c.value} ${c.unit}` : c.value))
                      .join(' • ') || 'Variant',
                  supplierPrice: String(v.unit_price ?? item.unit_price),
                  sellingPrice: String(v.selling_price ?? item.selling_price),
                  discountPercent: String(
                    v.max_discount_percent ?? item.max_discount_percent
                  ),
                  qty: Number(stockRow?.qty ?? 0),
                  storeName: item.store_name || 'test1',
                  branchName: item.branch_name || 'Head Office',
                };
              });
              return {
                ...item,
                ...(item.unit_price === '0' && mapped[0]
                  ? {
                      unit_price: mapped[0].supplierPrice,
                      selling_price: mapped[0].sellingPrice,
                      max_discount_percent: mapped[0].discountPercent,
                    }
                  : {}),
                savedVariants: mapped,
              };
            });
          });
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
    setVariantOneVal('');
    setVariantTwoVal('');
    setOpenVariantSlot(null);
    setIsEditingVariants(false);
    setIsCustomVariantsOpen(false);
    setVariantSupplierPrice(item.unit_price || '');
    setVariantSellingPrice(item.selling_price || '');
    setVariantDiscount(item.max_discount_percent || '');
    setVariantQty('');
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
      parent_category_id: '',
      category_cd: '',
      category_name: '',
      description: '',
      brand_cd: '',
      brand_name: '',
      supplier_name: 'ABC',
      unit_cd: '',
      tax_rate: '',
      unit_price: '',
      selling_price: '',
      max_discount_percent: '',
      status: 'Active',
      image_url: '',
      variant_label: '',
      variant_value: '',
      qty: '0',
      store_name: 'test1',
      store_name_ar: 'test1',
      branch_name: 'Head Office',
      in_store_sale: true,
      online_order: true,
      delivery_fulfillment: true,
    };
    resetNewCategoryFields();
    resetOtherBrandAndUnit();
    setDraft(emptyItem);
    setSelectedId(nextCode);
    setIsAddingNew(true);
    setIsEditing(true);
    setIsEditingVariants(false);
    setIsCustomVariantsOpen(false);
    setSaveNotice(null);
  };

  const resetNewCategoryFields = () => {
    setNewCategoryEn('');
    setNewSubCategoryEn('');
    setNewVariantOneEn('');
    setNewVariantTwoEn('');
    setNewCategoryStep('names');
    setNewVariantOneValues([]);
    setNewVariantTwoValues([]);
    setNewVariantOneValInput('');
    setNewVariantTwoValInput('');
  };

  const resetOtherBrandAndUnit = () => {
    setNewBrandEn('');
    setNewUnitEn('');
  };

  const handleSave = async () => {
    if (!draft || isSavingItem) return;
    setIsSavingItem(true);
    try {
    const cleanEn = draft.en.trim() || `Item ${draft.item_cd}`;
    const cleanAr = draft.ar.trim() || cleanEn;
    let saved: ProductItem = { ...draft, en: cleanEn, ar: cleanAr };

    const isOtherParent = draft.parent_category_id === 'other';
    const isOtherSub = draft.category_cd === 'other';

    if ((isOtherParent || isOtherSub) && newCategoryEn.trim()) {
      const catEn = newCategoryEn.trim();
      const parentIdNum =
        isOtherSub && !isOtherParent && draft.parent_category_id
          ? Number(draft.parent_category_id)
          : null;

      let resolvedV1: number | null = null;
      let resolvedV2: number | null = null;

      const createVariantNameIfProvided = async (
        nameEn: string
      ): Promise<number | null> => {
        const cleanV = nameEn.trim();
        if (!cleanV) return null;
        const vRes = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'variant_name',
            en: cleanV,
            ar: cleanV,
            variantName: cleanV,
          }),
        });
        const vData = await vRes.json().catch(() => null);
        if (!vRes.ok || !vData?.variantName) {
          throw new Error(vData?.error || `Failed to create variant "${cleanV}".`);
        }
        const createdVn = vData.variantName as VariantNameRef;
        setVariantNames((prev) => [...prev, createdVn]);
        return createdVn.variant_name_cd;
      };

      try {
        resolvedV1 = await createVariantNameIfProvided(newVariantOneEn);
        resolvedV2 = await createVariantNameIfProvided(newVariantTwoEn);
      } catch (error) {
        setSaveNotice(
          error instanceof Error ? error.message : 'Failed to create variant name.'
        );
        return;
      }

      let createdCat: CategoryRef = {
        id: categories.reduce((m, c) => Math.max(m, c.id), 0) + 1,
        parent_id: parentIdNum,
        en: catEn,
        ar: catEn,
        variant_one_name: resolvedV1,
        variant_two_name: resolvedV2,
        approved: 1,
      };

      try {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            parentId: parentIdNum,
            en: catEn,
            ar: catEn,
            variantOneName: resolvedV1,
            variantTwoName: resolvedV2,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setSaveNotice(data?.error || 'Failed to create category.');
          return;
        }
        if (data?.category) {
          createdCat = data.category as CategoryRef;
        }
      } catch (error) {
        setSaveNotice(
          error instanceof Error ? error.message : 'Network error creating category.'
        );
        return;
      }

      const newlyAddedCats: CategoryRef[] = [createdCat];
      let finalCat = createdCat;

      // Optional sub-category entered when creating a new parent category
      if (isOtherParent && newSubCategoryEn.trim()) {
        const subEn = newSubCategoryEn.trim();
        let createdSub: CategoryRef = {
          id: Math.max(createdCat.id, ...categories.map((c) => c.id)) + 1,
          parent_id: createdCat.id,
          en: subEn,
          ar: subEn,
          variant_one_name: resolvedV1,
          variant_two_name: resolvedV2,
          approved: 1,
        };
        try {
          const subRes = await fetch('/api/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              parentId: createdCat.id,
              en: subEn,
              ar: subEn,
              variantOneName: resolvedV1,
              variantTwoName: resolvedV2,
            }),
          });
          if (subRes.ok) {
            const subData = await subRes.json();
            if (subData?.category) {
              createdSub = subData.category as CategoryRef;
            }
          }
        } catch {
          // fallback
        }
        newlyAddedCats.push(createdSub);
        finalCat = createdSub;
      }

      setCategories((prev) => [...prev, ...newlyAddedCats]);

      // Create any variant values added in Step 2 (inv.variant_ref)
      const createVariantValues = async (
        vals: string[],
        variantNameCd: number | null
      ) => {
        if (!variantNameCd || vals.length === 0) return [];
        const createdList: VariantValueRef[] = [];
        for (const valText of vals) {
          let createdVv: VariantValueRef = {
            variant_cd:
              variantValues.reduce((m, v) => Math.max(m, v.variant_cd), 0) +
              createdList.length +
              1,
            en: valText,
            ar: valText,
            variant_name_cd: variantNameCd,
          };
          try {
            const vvRes = await fetch('/api/categories', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                entity: 'variant_value',
                en: valText,
                ar: valText,
                variantNameCd,
              }),
            });
            if (vvRes.ok) {
              const vvData = await vvRes.json();
              if (vvData?.variantValue) {
                createdVv = vvData.variantValue as VariantValueRef;
              }
            }
          } catch {
            // fallback
          }
          createdList.push(createdVv);
        }
        if (createdList.length > 0) {
          setVariantValues((prev) => [...prev, ...createdList]);
        }
        return createdList;
      };

      const createdV1Vals = await createVariantValues(
        newVariantOneValues,
        resolvedV1
      );
      const createdV2Vals = await createVariantValues(
        newVariantTwoValues,
        resolvedV2
      );

      // Save variant combinations together with the item (if values were added)
      const v1NameClean = newVariantOneEn.trim();
      const v2NameClean = newVariantTwoEn.trim();
      const newlySavedVariants: SavedVariant[] = [];

      if (createdV1Vals.length > 0 || createdV2Vals.length > 0) {
        const list1 = createdV1Vals.length > 0 ? createdV1Vals : [null];
        const list2 = createdV2Vals.length > 0 ? createdV2Vals : [null];

        for (const v1Opt of list1) {
          for (const v2Opt of list2) {
            const chips: SavedVariantChip[] = [];
            const varietiesJson: Record<string, string> = {};
            if (v1Opt && v1NameClean) {
              chips.push({ label: v1NameClean, value: v1Opt.en });
              varietiesJson[v1NameClean] = v1Opt.en;
            }
            if (v2Opt && v2NameClean) {
              chips.push({ label: v2NameClean, value: v2Opt.en });
              varietiesJson[v2NameClean] = v2Opt.en;
            }
            if (chips.length === 0) continue;

            let varietyId = Date.now() + newlySavedVariants.length;
            try {
              const varRes = await fetch('/api/variants', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  itemCd: saved.item_cd,
                  itemEn: saved.en,
                  itemAr: saved.ar,
                  barCd: saved.bar_cd,
                  categoryCd: String(finalCat.id),
                  storeName: saved.store_name,
                  storeNameAr: saved.store_name_ar,
                  varieties: varietiesJson,
                  unitPrice: Number(saved.unit_price || 0),
                  sellingPrice: Number(saved.selling_price || 0),
                  maxDiscountPercent: Number(saved.max_discount_percent || 0),
                  qty: 0,
                  branchCd: 1,
                  storeId: 1,
                }),
              });
              if (varRes.ok) {
                const varData = await varRes.json();
                if (varData?.variety?.variety_id) {
                  varietyId = Number(varData.variety.variety_id);
                }
              }
            } catch {
              // fallback
            }

            newlySavedVariants.push({
              id: varietyId,
              chips,
              displayLabel: chips.map((c) => c.value).join(' • '),
              supplierPrice: saved.unit_price || '0',
              sellingPrice: saved.selling_price || '0',
              discountPercent: saved.max_discount_percent || '0',
              qty: 0,
              storeName: saved.store_name || 'test1',
              branchName: saved.branch_name || 'Head Office',
            });
          }
        }
      }

      saved = {
        ...saved,
        parent_category_id:
          finalCat.parent_id !== null
            ? String(finalCat.parent_id)
            : String(finalCat.id),
        category_cd: String(finalCat.id),
        category_name: finalCat.en,
        ...(newlySavedVariants.length > 0
          ? {
              savedVariants: [
                ...(saved.savedVariants || []),
                ...newlySavedVariants,
              ],
            }
          : {}),
      };
      if (createdV1Vals[0]) {
        setVariantOneVal(String(createdV1Vals[0].variant_cd));
      }
      if (createdV2Vals[0]) {
        setVariantTwoVal(String(createdV2Vals[0].variant_cd));
      }
      if (
        !newVariantOneEn.trim() &&
        !newVariantTwoEn.trim() &&
        newVariantOneValues.length === 0 &&
        newVariantTwoValues.length === 0
      ) {
        setIsCustomVariantsOpen(true);
        setIsEditingVariants(true);
        setNewCategoryStep('names');
      } else {
        resetNewCategoryFields();
        setIsCustomVariantsOpen(false);
      }
    }

    if (draft.brand_cd === 'other' && newBrandEn.trim()) {
      const bEn = newBrandEn.trim();
      const bAr = bEn;
      let createdBrand: BrandRef = {
        brand_cd:
          brands.reduce((m, b) => Math.max(m, Number(b.brand_cd ?? b.id ?? 0)), 0) +
          1,
        en: bEn,
        ar: bAr,
      };
      try {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'brand',
            en: bEn,
            ar: bAr,
            categoryCd:
              Number(saved.category_cd) || Number(saved.parent_category_id) || 1,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setSaveNotice(data?.error || 'Failed to save new brand.');
          return;
        }
        if (data?.brand) {
          createdBrand = data.brand as BrandRef;
        }
      } catch (error) {
        setSaveNotice(
          error instanceof Error ? error.message : 'Network error saving brand.'
        );
        return;
      }
      setBrands((prev) => [...prev, createdBrand]);
      const nextCode = String(createdBrand.brand_cd ?? createdBrand.id ?? '');
      saved = {
        ...saved,
        brand_cd: nextCode,
        brand_name: createdBrand.en || createdBrand.name || bEn,
      };
    }

    if (draft.unit_cd === 'other' && newUnitEn.trim()) {
      const uEn = newUnitEn.trim();
      const uAr = uEn;
      let createdUnit: UnitRef = {
        unit_cd: units.reduce((m, u) => Math.max(m, u.unit_cd), 0) + 1,
        en: uEn,
        ar: uAr,
      };
      try {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entity: 'unit', en: uEn, ar: uAr }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.unit) {
            createdUnit = data.unit as UnitRef;
          }
        }
      } catch {
        // fallback to local createdUnit
      }
      setUnits((prev) => [...prev, createdUnit]);
      saved = {
        ...saved,
        unit_cd: String(createdUnit.unit_cd),
      };
    }

    resetOtherBrandAndUnit();

    try {
      await fetch('/api/variants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'item',
          itemCd: saved.item_cd,
          en: saved.en,
          ar: saved.ar,
          categoryCd: Number(saved.category_cd) || 1,
          brandCd: Number(saved.brand_cd) || 1,
          unitCd: Number(saved.unit_cd) || 5,
          taxRate: Number(saved.tax_rate) || 0,
          barCd: saved.bar_cd,
          imageUrl: saved.image_url,
        }),
      });
    } catch {
      // keep local state update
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

    setVariantSupplierPrice(saved.unit_price || '0');
    setVariantSellingPrice(saved.selling_price || '0');
    setVariantDiscount(saved.max_discount_percent || '0');
    setVariantQty('0');
    setDraft(saved);
    setIsEditing(false);
    } finally {
      setIsSavingItem(false);
    }
  };

  const activeData =
    isEditing || isAddingNew ? draft || currentItem : currentItem;

  const subCategories = useMemo(() => {
    if (!activeData?.parent_category_id) return [];
    const parentNum = Number(activeData.parent_category_id);
    return categories.filter((c) => c.parent_id === parentNum);
  }, [categories, activeData?.parent_category_id]);

  const activeVariantDefs = useMemo(() => {
    if (!activeData) return [];
    const subCat = categories.find((c) => String(c.id) === activeData.category_cd);
    const parentCat = categories.find(
      (c) => String(c.id) === activeData.parent_category_id
    );
    const hasCatRecord = Boolean(subCat || parentCat);
    const v1Id = hasCatRecord
      ? (subCat?.variant_one_name ?? parentCat?.variant_one_name ?? null)
      : 4;
    const v2Id = hasCatRecord
      ? (subCat?.variant_two_name ?? parentCat?.variant_two_name ?? null)
      : 3;
    const v1Multiple = Boolean(
      subCat?.variant_one_multiple ?? parentCat?.variant_one_multiple ?? false
    );
    const v2Multiple = Boolean(
      subCat?.variant_two_multiple ?? parentCat?.variant_two_multiple ?? false
    );

    const slots: {
      slot: 1 | 2;
      variantName: VariantNameRef;
      unitEn: string;
      options: VariantValueRef[];
      allowMultiple: boolean;
    }[] = [];

    const addSlot = (
      slot: 1 | 2,
      vId: number | null | undefined,
      allowMultiple: boolean
    ) => {
      if (!vId) return;
      const vn = variantNames.find((v) => v.variant_name_cd === vId);
      if (!vn) return;
      const unitObj = vn.unit_cd
        ? units.find((u) => u.unit_cd === vn.unit_cd)
        : undefined;
      const opts = variantValues.filter((vv) => vv.variant_name_cd === vId);
      slots.push({
        slot,
        variantName: vn,
        unitEn: unitObj?.en || '',
        options: opts,
        allowMultiple,
      });
    };

    addSlot(1, v1Id, v1Multiple);
    if (v2Id && v2Id !== v1Id) {
      addSlot(2, v2Id, v2Multiple);
    }
    return slots;
  }, [activeData, categories, variantNames, variantValues, units]);

  const findMatchingSavedVariant = (v1: string, v2: string): SavedVariant | null => {
    if (!activeData) return null;
    const slot1 = activeVariantDefs.find((s) => s.slot === 1);
    const slot2 = activeVariantDefs.find((s) => s.slot === 2);

    const opt1 =
      slot1 && v1
        ? slot1.options.find((o) => String(o.variant_cd) === v1)
        : null;
    const opt2 =
      slot2 && v2
        ? slot2.options.find((o) => String(o.variant_cd) === v2)
        : null;

    if (slot1 && !opt1) return null;
    if (slot2 && !opt2) return null;

    return (
      (activeData.savedVariants || []).find((sv) => {
        const match1 =
          !slot1 ||
          (opt1 &&
            sv.chips.some(
              (c) =>
                c.label.toLowerCase() === slot1.variantName.en.toLowerCase() &&
                c.value.toLowerCase() === opt1.en.toLowerCase()
            ));
        const match2 =
          !slot2 ||
          (opt2 &&
            sv.chips.some(
              (c) =>
                c.label.toLowerCase() === slot2.variantName.en.toLowerCase() &&
                c.value.toLowerCase() === opt2.en.toLowerCase()
            ));
        return Boolean(match1 && match2);
      }) || null
    );
  };

  const applyCombinationSelection = (nextV1: string, nextV2: string) => {
    setVariantOneVal(nextV1);
    setVariantTwoVal(nextV2);
    if (!activeData) return;
    const matched = findMatchingSavedVariant(nextV1, nextV2);
    if (matched) {
      setVariantSupplierPrice(matched.supplierPrice);
      setVariantSellingPrice(matched.sellingPrice);
      setVariantDiscount(matched.discountPercent);
      setVariantQty(String(matched.qty));
    } else {
      setVariantSupplierPrice(activeData.unit_price || '');
      setVariantSellingPrice(activeData.selling_price || '');
      setVariantDiscount(activeData.max_discount_percent || '');
      setVariantQty('');
    }
  };

  const handleSaveCustomVariants = async () => {
    if (!activeData || savingVariant) return;
    setSavingVariant(true);
    try {
      const createVariantNameIfProvided = async (
        nameText: string
      ): Promise<number | null> => {
        const clean = nameText.trim();
        if (!clean) return null;
        const existing = variantNames.find(
          (vn) => vn.en.toLowerCase() === clean.toLowerCase()
        );
        if (existing) return existing.variant_name_cd;

        let createdVn: VariantNameRef = {
          variant_name_cd:
            variantNames.reduce((m, v) => Math.max(m, v.variant_name_cd), 0) + 1,
          variant_name: clean,
          en: clean,
          ar: clean,
          unit_cd: null,
        };
        try {
          const vnRes = await fetch('/api/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              entity: 'variant_name',
              en: clean,
              ar: clean,
            }),
          });
          if (vnRes.ok) {
            const vnData = await vnRes.json();
            if (vnData?.variantName) {
              createdVn = vnData.variantName as VariantNameRef;
            }
          }
        } catch {
          // fallback
        }
        setVariantNames((prev) =>
          prev.some((v) => v.variant_name_cd === createdVn.variant_name_cd)
            ? prev
            : [...prev, createdVn]
        );
        return createdVn.variant_name_cd;
      };

      const resolvedV1 = await createVariantNameIfProvided(newVariantOneEn);
      const resolvedV2 = await createVariantNameIfProvided(newVariantTwoEn);

      const targetCatObj =
        categories.find((c) => String(c.id) === activeData.category_cd) ||
        categories.find((c) => String(c.id) === activeData.parent_category_id);

      if (targetCatObj && (resolvedV1 || resolvedV2)) {
        let updatedCat: CategoryRef = {
          ...targetCatObj,
          variant_one_name: resolvedV1 ?? targetCatObj.variant_one_name ?? null,
          variant_two_name: resolvedV2 ?? targetCatObj.variant_two_name ?? null,
        };
        try {
          const catRes = await fetch('/api/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              parentId: targetCatObj.parent_id,
              en: targetCatObj.en,
              ar: targetCatObj.ar || targetCatObj.en,
              variantOneName: resolvedV1,
              variantTwoName: resolvedV2,
            }),
          });
          if (catRes.ok) {
            const catData = await catRes.json();
            if (catData?.category) {
              updatedCat = catData.category as CategoryRef;
            }
          }
        } catch {
          // fallback
        }
        setCategories((prev) =>
          prev.map((c) => (c.id === updatedCat.id ? updatedCat : c))
        );
      }

      const createVariantValues = async (
        vals: string[],
        variantNameCd: number | null
      ) => {
        if (!variantNameCd || vals.length === 0) return [];
        const createdList: VariantValueRef[] = [];
        for (const valText of vals) {
          let createdVv: VariantValueRef = {
            variant_cd:
              variantValues.reduce((m, v) => Math.max(m, v.variant_cd), 0) +
              createdList.length +
              1,
            en: valText,
            ar: valText,
            variant_name_cd: variantNameCd,
          };
          try {
            const vvRes = await fetch('/api/categories', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                entity: 'variant_value',
                en: valText,
                ar: valText,
                variantNameCd,
              }),
            });
            if (vvRes.ok) {
              const vvData = await vvRes.json();
              if (vvData?.variantValue) {
                createdVv = vvData.variantValue as VariantValueRef;
              }
            }
          } catch {
            // fallback
          }
          createdList.push(createdVv);
        }
        if (createdList.length > 0) {
          setVariantValues((prev) => [...prev, ...createdList]);
        }
        return createdList;
      };

      const createdV1Vals = await createVariantValues(
        newVariantOneValues,
        resolvedV1
      );
      const createdV2Vals = await createVariantValues(
        newVariantTwoValues,
        resolvedV2
      );

      const v1NameClean = newVariantOneEn.trim();
      const v2NameClean = newVariantTwoEn.trim();
      const newlySavedVariants: SavedVariant[] = [];

      const supPrice = variantSupplierPrice || activeData.unit_price || '0';
      const selPrice = variantSellingPrice || activeData.selling_price || '0';
      const discPct =
        variantDiscount || activeData.max_discount_percent || '0';
      const qtyNum = Number(variantQty || 0);

      if (createdV1Vals.length > 0 || createdV2Vals.length > 0) {
        const list1 = createdV1Vals.length > 0 ? createdV1Vals : [null];
        const list2 = createdV2Vals.length > 0 ? createdV2Vals : [null];

        for (const v1Opt of list1) {
          for (const v2Opt of list2) {
            const chips: SavedVariantChip[] = [];
            const varietiesJson: Record<string, string> = {};
            if (v1Opt && v1NameClean) {
              chips.push({ label: v1NameClean, value: v1Opt.en });
              varietiesJson[v1NameClean] = v1Opt.en;
            }
            if (v2Opt && v2NameClean) {
              chips.push({ label: v2NameClean, value: v2Opt.en });
              varietiesJson[v2NameClean] = v2Opt.en;
            }
            if (chips.length === 0) continue;

            let varietyId = Date.now() + newlySavedVariants.length;
            try {
              const varRes = await fetch('/api/variants', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  itemCd: activeData.item_cd,
                  itemEn: activeData.en,
                  itemAr: activeData.ar,
                  barCd: activeData.bar_cd,
                  categoryCd: String(activeData.category_cd),
                  storeName: activeData.store_name,
                  storeNameAr: activeData.store_name_ar,
                  varieties: varietiesJson,
                  unitPrice: Number(supPrice),
                  sellingPrice: Number(selPrice),
                  maxDiscountPercent: Number(discPct),
                  qty: qtyNum,
                  branchCd: 1,
                  storeId: 1,
                }),
              });
              if (varRes.ok) {
                const varData = await varRes.json();
                if (varData?.variety?.variety_id) {
                  varietyId = Number(varData.variety.variety_id);
                }
              }
            } catch {
              // fallback
            }

            newlySavedVariants.push({
              id: varietyId,
              chips,
              displayLabel: chips.map((c) => c.value).join(' • '),
              supplierPrice: supPrice,
              sellingPrice: selPrice,
              discountPercent: discPct,
              qty: qtyNum,
              storeName: activeData.store_name || 'test1',
              branchName: activeData.branch_name || 'Head Office',
            });
          }
        }
      }

      if (newlySavedVariants.length > 0) {
        const updatedVariants = [
          ...(activeData.savedVariants || []),
          ...newlySavedVariants,
        ];
        setItems((prev) =>
          prev.map((it) =>
            it.item_cd === activeData.item_cd
              ? { ...it, savedVariants: updatedVariants }
              : it
          )
        );
        setDraft((prev) =>
          prev && prev.item_cd === activeData.item_cd
            ? { ...prev, savedVariants: updatedVariants }
            : prev
        );
      }

      if (createdV1Vals[0]) {
        setVariantOneVal(String(createdV1Vals[0].variant_cd));
      }
      if (createdV2Vals[0]) {
        setVariantTwoVal(String(createdV2Vals[0].variant_cd));
      }

      resetNewCategoryFields();
      setIsCustomVariantsOpen(false);
      setIsEditingVariants(false);
      setSaveNotice('Variant saved.');
    } finally {
      setSavingVariant(false);
    }
  };

  const handleSaveOrUpdateVariant = async () => {
    if (!activeData) return;
    const chips: SavedVariantChip[] = [];
    const varietiesJson: Record<string, string> = {};

    const slot1 = activeVariantDefs.find((s) => s.slot === 1);
    const slot2 = activeVariantDefs.find((s) => s.slot === 2);

    if (slot1 && variantOneVal) {
      const opt = slot1.options.find((o) => String(o.variant_cd) === variantOneVal);
      if (opt) {
        chips.push({
          label: slot1.variantName.en,
          value: opt.en,
          unit: slot1.unitEn || undefined,
        });
        varietiesJson[slot1.variantName.en] = opt.en;
      }
    }

    if (slot2 && variantTwoVal) {
      const opt = slot2.options.find((o) => String(o.variant_cd) === variantTwoVal);
      if (opt) {
        chips.push({
          label: slot2.variantName.en,
          value: opt.en,
          unit: slot2.unitEn || undefined,
        });
        varietiesJson[slot2.variantName.en] = opt.en;
      }
    }

    if (chips.length < activeVariantDefs.length) {
      setSaveNotice('Please select one value on each variant line.');
      return;
    }

    const qtyNum = Number(variantQty || 0);
    const supplierP = variantSupplierPrice || activeData.unit_price || '0';
    const sellingP = variantSellingPrice || activeData.selling_price || '0';
    const discountP = variantDiscount || activeData.max_discount_percent || '0';
    const existing = findMatchingSavedVariant(variantOneVal, variantTwoVal);

    setSavingVariant(true);
    let savedId = existing ? existing.id : Date.now();
    try {
      const res = await fetch('/api/variants', {
        method: existing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          varietyId: existing?.id,
          itemCd: activeData.item_cd,
          itemEn: activeData.en,
          itemAr: activeData.ar,
          barCd: activeData.bar_cd,
          categoryCd: activeData.category_cd,
          storeName: activeData.store_name,
          storeNameAr: activeData.store_name_ar,
          varieties: varietiesJson,
          unitPrice: Number(supplierP),
          sellingPrice: Number(sellingP),
          maxDiscountPercent: Number(discountP),
          qty: qtyNum,
          branchCd: 1,
          storeId: 1,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSaveNotice(data?.error || 'Failed to save variant to database.');
        return;
      }
      if (data?.variety?.variety_id) {
        savedId = Number(data.variety.variety_id);
      }
    } catch (error) {
      setSaveNotice(
        error instanceof Error
          ? error.message
          : 'Network error while saving variant.'
      );
      return;
    } finally {
      setSavingVariant(false);
    }

    const updatedSaved: SavedVariant = {
      id: savedId,
      chips,
      displayLabel: chips
        .map((c) => (c.unit ? `${c.value} ${c.unit}` : c.value))
        .join(' • '),
      supplierPrice: supplierP,
      sellingPrice: sellingP,
      discountPercent: discountP,
      qty: qtyNum,
      storeName: activeData.store_name || 'test1',
      branchName: activeData.branch_name || 'Head Office',
    };

    const nextSavedList = existing
      ? (activeData.savedVariants || []).map((sv) =>
          sv.id === existing.id ? updatedSaved : sv
        )
      : [...(activeData.savedVariants || []), updatedSaved];

    setItems((prev) =>
      prev.map((item) =>
        item.item_cd === activeData.item_cd
          ? { ...item, savedVariants: nextSavedList }
          : item
      )
    );
    setDraft((prev) => (prev ? { ...prev, savedVariants: nextSavedList } : prev));
    setOpenVariantSlot(null);
    setSaveNotice(existing ? 'Variant updated.' : 'Variant saved.');
  };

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
                      disabled={isSavingItem}
                      title={isSavingItem ? 'Saving...' : 'Save'}
                      aria-label="Save item"
                    >
                      {isSavingItem ? (
                        <Loader2 size={16} strokeWidth={2} className="aman-spin" />
                      ) : (
                        <Save size={16} strokeWidth={2} />
                      )}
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
                      <div className="aman-inline-other-row">
                        <input
                          type="text"
                          className="aman-inline-input"
                          placeholder="New category"
                          value={newCategoryEn}
                          onChange={(e) => setNewCategoryEn(e.target.value)}
                        />
                        <button
                          type="button"
                          className="aman-inline-clear-btn"
                          aria-label="Back to category list"
                          onClick={() => {
                            resetNewCategoryFields();
                            const firstParent = parentCategories[0];
                            const firstSub = firstParent
                              ? categories.find((c) => c.parent_id === firstParent.id)
                              : undefined;
                            setDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    parent_category_id: firstParent
                                      ? String(firstParent.id)
                                      : '',
                                    category_cd: firstSub
                                      ? String(firstSub.id)
                                      : firstParent
                                        ? String(firstParent.id)
                                        : '',
                                  }
                                : prev
                            );
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ) : activeData.category_cd === 'other' ? (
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
                                    category_cd: firstSub
                                      ? String(firstSub.id)
                                      : nextParentId,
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

                        <div className="aman-inline-other-row">
                          <input
                            type="text"
                            className="aman-inline-input"
                            placeholder="New sub category"
                            value={newCategoryEn}
                            onChange={(e) => setNewCategoryEn(e.target.value)}
                          />
                          <button
                            type="button"
                            className="aman-inline-clear-btn"
                            aria-label="Back to sub category list"
                            onClick={() => {
                              resetNewCategoryFields();
                              const firstSub = subCategories[0];
                              setDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      category_cd: firstSub
                                        ? String(firstSub.id)
                                        : prev.parent_category_id,
                                    }
                                  : prev
                              );
                            }}
                          >
                            ×
                          </button>
                        </div>
                      </div>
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
                                    category_cd: firstSub
                                      ? String(firstSub.id)
                                      : nextParentId,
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

                {isEditing && activeData.parent_category_id === 'other' && (
                  <div className="aman-info-row">
                    <span className="aman-info-row__label">Sub Category</span>
                    <input
                      type="text"
                      className="aman-inline-input"
                      placeholder="New sub category (optional)"
                      value={newSubCategoryEn}
                      onChange={(e) => setNewSubCategoryEn(e.target.value)}
                    />
                  </div>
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
                  {isEditing ? (
                    activeData.brand_cd === 'other' ? (
                      <div className="aman-inline-other-row">
                        <input
                          type="text"
                          className="aman-inline-input"
                          placeholder="New brand"
                          value={newBrandEn}
                          onChange={(e) => setNewBrandEn(e.target.value)}
                        />
                        <button
                          type="button"
                          className="aman-inline-clear-btn"
                          aria-label="Back to brand list"
                          onClick={() => {
                            setNewBrandEn('');
                            const firstBrand = brands[0];
                            setDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    brand_cd: firstBrand
                                      ? String(firstBrand.brand_cd ?? firstBrand.id ?? '')
                                      : '',
                                  }
                                : prev
                            );
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <select
                        className="aman-inline-input"
                        aria-label="Brand"
                        value={activeData.brand_cd}
                        onChange={(e) => {
                          const bObj = brands.find(
                            (b) => String(b.brand_cd ?? b.id) === e.target.value
                          );
                          setDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  brand_cd: e.target.value,
                                  brand_name:
                                    bObj?.en ||
                                    bObj?.name ||
                                    bObj?.brand_name ||
                                    prev.brand_name,
                                }
                              : prev
                          );
                        }}
                      >
                        <option value="">Select</option>
                        {brands.map((b) => {
                          const code = String(b.brand_cd ?? b.id ?? '');
                          return (
                            <option key={code} value={code}>
                              {b.en || b.name || b.brand_name || code}
                            </option>
                          );
                        })}
                        <option value="other">Other</option>
                      </select>
                    )
                  ) : (
                    <span className="aman-info-row__value">
                      {brands.find(
                        (b) => String(b.brand_cd ?? b.id) === activeData.brand_cd
                      )?.en ||
                        brands.find(
                          (b) => String(b.brand_cd ?? b.id) === activeData.brand_cd
                        )?.name ||
                        brands.find(
                          (b) => String(b.brand_cd ?? b.id) === activeData.brand_cd
                        )?.brand_name ||
                        activeData.brand_cd}
                    </span>
                  )}
                </div>

                <div className="aman-info-row">
                  <span className="aman-info-row__label">Unit</span>
                  {isEditing ? (
                    activeData.unit_cd === 'other' ? (
                      <div className="aman-inline-other-row">
                        <input
                          type="text"
                          className="aman-inline-input"
                          placeholder="New unit"
                          value={newUnitEn}
                          onChange={(e) => setNewUnitEn(e.target.value)}
                        />
                        <button
                          type="button"
                          className="aman-inline-clear-btn"
                          aria-label="Back to unit list"
                          onClick={() => {
                            setNewUnitEn('');
                            const firstUnit = units[0];
                            setDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    unit_cd: firstUnit ? String(firstUnit.unit_cd) : '',
                                  }
                                : prev
                            );
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <select
                        className="aman-inline-input"
                        aria-label="Unit"
                        value={activeData.unit_cd}
                        onChange={(e) =>
                          setDraft((prev) =>
                            prev ? { ...prev, unit_cd: e.target.value } : prev
                          )
                        }
                      >
                        <option value="">Select</option>
                        {units.map((u) => (
                          <option key={u.unit_cd} value={String(u.unit_cd)}>
                            {u.en}
                          </option>
                        ))}
                        <option value="other">Other</option>
                      </select>
                    )
                  ) : (
                    <span className="aman-info-row__value">
                      {units.find((u) => String(u.unit_cd) === activeData.unit_cd)
                        ?.en || activeData.unit_cd}
                    </span>
                  )}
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
              {isCustomVariantsOpen && (
                <div className="aman-variants-edit-bar">
                  <button
                    type="button"
                    className="aman-plain-icon-btn"
                    onClick={handleSaveCustomVariants}
                    disabled={savingVariant}
                    title="Save variants"
                    aria-label="Save variants"
                  >
                    {savingVariant ? (
                      <Loader2 size={16} className="aman-spin" />
                    ) : (
                      <Save size={16} strokeWidth={1.9} />
                    )}
                  </button>
                  <button
                    type="button"
                    className="aman-plain-icon-btn"
                    onClick={() => {
                      resetNewCategoryFields();
                      setIsCustomVariantsOpen(false);
                      setIsEditingVariants(false);
                    }}
                    disabled={savingVariant}
                    title="Cancel"
                    aria-label="Cancel variants"
                  >
                    <X size={17} strokeWidth={1.9} />
                  </button>
                </div>
              )}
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

              {(!isAddingNew ||
                activeData.parent_category_id === 'other' ||
                activeData.category_cd === 'other') && (
                <div className="aman-item-title-block">{activeData.en}</div>
              )}

              {(isEditing &&
                (activeData.parent_category_id === 'other' ||
                  activeData.category_cd === 'other')) ||
              isCustomVariantsOpen ? (
                newCategoryStep === 'names' ? (
                  <div className="aman-new-variant-card">
                    <div className="aman-new-variant-card__title">
                      Product Variants
                    </div>
                    <p className="aman-product-variants-helper">
                      If products in this category come in different options, such as
                      color, size, weight, or packaging type, specify the names of
                      these options below. If no such options are needed, leave the
                      fields blank.
                    </p>
                    <div className="aman-variant-field">
                      <label className="aman-variant-field__label">
                        Variant 1 (Optional)
                      </label>
                      <input
                        type="text"
                        className="aman-inline-input"
                        placeholder="e.g. Color"
                        value={newVariantOneEn}
                        onChange={(e) => setNewVariantOneEn(e.target.value)}
                      />
                    </div>
                    <div className="aman-variant-field">
                      <label className="aman-variant-field__label">
                        Variant 2 (Optional)
                      </label>
                      <input
                        type="text"
                        className="aman-inline-input"
                        placeholder="e.g. Size"
                        value={newVariantTwoEn}
                        onChange={(e) => setNewVariantTwoEn(e.target.value)}
                      />
                    </div>
                    <p className="aman-product-variants-note">
                      ⓘ For example, for clothing, you can specify Color and Size to
                      manage the stock quantity of each color and size combination
                      separately.
                    </p>
                    <div className="aman-product-variants-actions">
                      <button
                        type="button"
                        className="aman-save-variant-btn"
                        onClick={() => setNewCategoryStep('values')}
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="aman-new-variant-values-box">
                    {newVariantOneEn.trim() && (
                      <div className="aman-variant-value-entry-row">
                        <span className="aman-variant-label">
                          {newVariantOneEn.trim()}
                        </span>
                        <div className="aman-variant-chips-group">
                          {newVariantOneValues.map((valText) => (
                            <button
                              key={valText}
                              type="button"
                              className="aman-variant-chip"
                              onClick={() =>
                                setNewVariantOneValues((prev) =>
                                  prev.filter((v) => v !== valText)
                                )
                              }
                            >
                              <span>{valText}</span>
                              <span className="aman-variant-chip__close">×</span>
                            </button>
                          ))}
                          {newVariantOneValues.length === 0 && (
                            <>
                              <input
                                type="text"
                                className="aman-inline-input aman-variant-value-input"
                                placeholder="Type a value and press Enter"
                                value={newVariantOneValInput}
                                onChange={(e) => setNewVariantOneValInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const clean = newVariantOneValInput.trim();
                                    if (clean && !newVariantOneValues.includes(clean)) {
                                      setNewVariantOneValues((prev) => [...prev, clean]);
                                    }
                                    setNewVariantOneValInput('');
                                  }
                                }}
                              />
                              <button
                                type="button"
                                className="aman-save-variant-btn"
                                onClick={() => {
                                  const clean = newVariantOneValInput.trim();
                                  if (clean && !newVariantOneValues.includes(clean)) {
                                    setNewVariantOneValues((prev) => [...prev, clean]);
                                  }
                                  setNewVariantOneValInput('');
                                }}
                              >
                                Add
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {newVariantTwoEn.trim() && (
                      <div className="aman-variant-value-entry-row">
                        <span className="aman-variant-label">
                          {newVariantTwoEn.trim()}
                        </span>
                        <div className="aman-variant-chips-group">
                          {newVariantTwoValues.map((valText) => (
                            <button
                              key={valText}
                              type="button"
                              className="aman-variant-chip"
                              onClick={() =>
                                setNewVariantTwoValues((prev) =>
                                  prev.filter((v) => v !== valText)
                                )
                              }
                            >
                              <span>{valText}</span>
                              <span className="aman-variant-chip__close">×</span>
                            </button>
                          ))}
                          {newVariantTwoValues.length === 0 && (
                            <>
                              <input
                                type="text"
                                className="aman-inline-input aman-variant-value-input"
                                placeholder="Type a value and press Enter"
                                value={newVariantTwoValInput}
                                onChange={(e) => setNewVariantTwoValInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const clean = newVariantTwoValInput.trim();
                                    if (clean && !newVariantTwoValues.includes(clean)) {
                                      setNewVariantTwoValues((prev) => [...prev, clean]);
                                    }
                                    setNewVariantTwoValInput('');
                                  }
                                }}
                              />
                              <button
                                type="button"
                                className="aman-save-variant-btn"
                                onClick={() => {
                                  const clean = newVariantTwoValInput.trim();
                                  if (clean && !newVariantTwoValues.includes(clean)) {
                                    setNewVariantTwoValues((prev) => [...prev, clean]);
                                  }
                                  setNewVariantTwoValInput('');
                                }}
                              >
                                Add
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {(newVariantOneValues.length > 0 ||
                      newVariantTwoValues.length > 0) && (
                      <div className="aman-variant-details-card">
                        <div className="aman-variant-details-card__header">
                          <div>
                            <div className="aman-variant-details-card__title">
                              {[
                                newVariantOneValues[0],
                                newVariantTwoValues[0],
                              ]
                                .filter(Boolean)
                                .join(' • ')}
                            </div>
                            <div className="aman-variant-details-card__status">
                              Not saved yet
                            </div>
                          </div>
                          {isCustomVariantsOpen && (
                            <button
                              type="button"
                              className="aman-save-variant-btn"
                              onClick={handleSaveCustomVariants}
                              disabled={savingVariant}
                            >
                              {savingVariant ? (
                                <>
                                  <Loader2 size={14} className="aman-spin" />
                                  <span>Saving...</span>
                                </>
                              ) : (
                                'Save variant'
                              )}
                            </button>
                          )}
                        </div>

                        <div className="aman-variant-details-grid">
                          <div className="aman-variant-metric">
                            <span className="aman-variant-metric__label">
                              Supplier Price
                            </span>
                            <input
                              type="number"
                              className="aman-variant-metric__input"
                              value={variantSupplierPrice}
                              onChange={(e) =>
                                setVariantSupplierPrice(e.target.value)
                              }
                            />
                          </div>
                          <div className="aman-variant-metric">
                            <span className="aman-variant-metric__label">
                              Selling price
                            </span>
                            <input
                              type="number"
                              className="aman-variant-metric__input"
                              value={variantSellingPrice}
                              onChange={(e) =>
                                setVariantSellingPrice(e.target.value)
                              }
                            />
                          </div>
                          <div className="aman-variant-metric">
                            <span className="aman-variant-metric__label">
                              Discount %
                            </span>
                            <input
                              type="number"
                              className="aman-variant-metric__input"
                              value={variantDiscount}
                              onChange={(e) =>
                                setVariantDiscount(e.target.value)
                              }
                            />
                          </div>
                          <div className="aman-variant-metric">
                            <span className="aman-variant-metric__label">
                              Qty
                            </span>
                            <input
                              type="number"
                              className="aman-variant-metric__input"
                              value={variantQty}
                              onChange={(e) => setVariantQty(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="aman-product-variants-helper">
                      Saved together with the item, with the prices of the item.
                      After saving, click Edit on this side to change its prices and
                      Qty.
                    </p>
                    <div>
                      <button
                        type="button"
                        className="aman-link-btn"
                        onClick={() => setNewCategoryStep('names')}
                      >
                        Change variant names
                      </button>
                    </div>
                  </div>
                )
              ) : isAddingNew ? null : (
                <>
                  <div className="aman-variants-edit-bar">
                    <button
                      type="button"
                      className={`aman-plain-icon-btn ${
                        isEditingVariants ? 'aman-plain-icon-btn--active' : ''
                      }`}
                      onClick={() => {
                        setIsEditingVariants((prev) => !prev);
                        setOpenVariantSlot(null);
                      }}
                      title={isEditingVariants ? 'Done editing variants' : 'Edit variants'}
                      aria-label="Edit variants"
                    >
                      <Pencil size={16} strokeWidth={1.9} />
                    </button>
                  </div>
                  <div className="aman-saved-variants-chips">
                {activeVariantDefs.map((slotDef) => {
                  const val = slotDef.slot === 1 ? variantOneVal : variantTwoVal;
                  const isDropdownOpen = openVariantSlot === slotDef.slot;

                  // Collect unique saved chip values for this attribute label
                  const savedValues: { raw: string; formatted: string }[] = [];
                  for (const sv of activeData.savedVariants || []) {
                    for (const chip of sv.chips) {
                      if (chip.label.toLowerCase() === slotDef.variantName.en.toLowerCase()) {
                        const formatted = `${chip.value.toUpperCase()}${
                          chip.unit ? ` ${chip.unit.toUpperCase()}` : ''
                        }`;
                        if (!savedValues.some((s) => s.formatted === formatted)) {
                          savedValues.push({ raw: chip.value, formatted });
                        }
                      }
                    }
                  }

                  const selectedOpt = val
                    ? slotDef.options.find((o) => String(o.variant_cd) === val)
                    : null;
                  const hasSelection = savedValues.length > 0 || Boolean(selectedOpt);
                  const canAddMore =
                    isEditingVariants && (slotDef.allowMultiple || !hasSelection);

                  const selectSlotValue = (nextVal: string) => {
                    const nextV1 = slotDef.slot === 1 ? nextVal : variantOneVal;
                    const nextV2 = slotDef.slot === 2 ? nextVal : variantTwoVal;
                    applyCombinationSelection(nextV1, nextV2);
                    setOpenVariantSlot(null);
                  };

                  return (
                    <div key={slotDef.slot} className="aman-variant-row">
                      <div className="aman-variant-trigger-wrap">
                        {canAddMore ? (
                          <button
                            type="button"
                            className={`aman-variant-trigger ${
                              isDropdownOpen ? 'aman-variant-trigger--open' : ''
                            }`}
                            onClick={() =>
                              setOpenVariantSlot((prev) =>
                                prev === slotDef.slot ? null : slotDef.slot
                              )
                            }
                          >
                            <span>{slotDef.variantName.en}</span>
                            <span className="aman-variant-trigger__plus">+</span>
                          </button>
                        ) : (
                          <span className="aman-variant-label">
                            {slotDef.variantName.en}
                          </span>
                        )}

                        {canAddMore && isDropdownOpen && (
                          <div className="aman-variant-popover" role="menu">
                            {slotDef.options
                              .filter(
                                (opt) =>
                                  !savedValues.some(
                                    (sv) => sv.raw.toLowerCase() === opt.en.toLowerCase()
                                  )
                              )
                              .map((opt) => (
                                <button
                                  key={opt.variant_cd}
                                  type="button"
                                  role="menuitem"
                                  className="aman-variant-popover__item"
                                  onClick={() => selectSlotValue(String(opt.variant_cd))}
                                >
                                  {opt.en}
                                  {slotDef.unitEn ? ` ${slotDef.unitEn}` : ''}
                                </button>
                              ))}
                            <button
                              type="button"
                              role="menuitem"
                              className="aman-variant-popover__item"
                              onClick={() => {
                                setOtherVariantSlot(slotDef.slot);
                                setNewVariantValEn('');
                                setNewVariantValAr('');
                              }}
                            >
                              Other
                            </button>

                            {otherVariantSlot === slotDef.slot && (
                              <div className="aman-variant-popover__other">
                                <input
                                  type="text"
                                  className="aman-inline-input"
                                  placeholder={`New ${slotDef.variantName.en}`}
                                  value={newVariantValEn}
                                  onChange={(e) => setNewVariantValEn(e.target.value)}
                                />
                                <input
                                  type="text"
                                  dir="rtl"
                                  className="aman-inline-input"
                                  placeholder="عربي"
                                  value={newVariantValAr}
                                  onChange={(e) => setNewVariantValAr(e.target.value)}
                                />
                                <button
                                  type="button"
                                  className="aman-save-variant-btn"
                                  onClick={async () => {
                                    const vEn = newVariantValEn.trim();
                                    if (!vEn) return;
                                    const vAr = newVariantValAr.trim() || vEn;
                                    let created: VariantValueRef = {
                                      variant_cd:
                                        variantValues.reduce(
                                          (m, v) => Math.max(m, v.variant_cd),
                                          0
                                        ) + 1,
                                      en: vEn,
                                      ar: vAr,
                                      variant_name_cd: slotDef.variantName.variant_name_cd,
                                    };
                                    try {
                                      const res = await fetch('/api/categories', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                          entity: 'variant_value',
                                          en: vEn,
                                          ar: vAr,
                                          variantNameCd:
                                            slotDef.variantName.variant_name_cd,
                                        }),
                                      });
                                      if (res.ok) {
                                        const data = await res.json();
                                        if (data?.variantValue) {
                                          created = data.variantValue as VariantValueRef;
                                        }
                                      }
                                    } catch {
                                      // fallback
                                    }
                                    setVariantValues((prev) => [...prev, created]);
                                    setOtherVariantSlot(null);
                                    setNewVariantValEn('');
                                    setNewVariantValAr('');
                                    selectSlotValue(String(created.variant_cd));
                                  }}
                                >
                                  Add
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="aman-variant-chips-group">
                        {selectedOpt &&
                          !savedValues.some(
                            (sv) =>
                              sv.raw.toLowerCase() === selectedOpt.en.toLowerCase()
                          ) && (
                            <button
                              type="button"
                              className="aman-variant-chip aman-variant-chip--active"
                              onClick={() => selectSlotValue('')}
                              title="Clear selection"
                            >
                              <span>
                                {selectedOpt.en.toUpperCase()}
                                {slotDef.unitEn ? ` ${slotDef.unitEn.toUpperCase()}` : ''}
                              </span>
                              <span className="aman-variant-chip__close">×</span>
                            </button>
                          )}

                        {savedValues.map((chipItem) => {
                          const matchedOpt = slotDef.options.find(
                            (o) => o.en.toLowerCase() === chipItem.raw.toLowerCase()
                          );
                          const isSelected = Boolean(
                            selectedOpt &&
                              selectedOpt.en.toLowerCase() === chipItem.raw.toLowerCase()
                          );
                          return (
                            <button
                              key={chipItem.formatted}
                              type="button"
                              className={`aman-variant-chip ${
                                isSelected ? 'aman-variant-chip--active' : ''
                              }`}
                              onClick={() => {
                                if (isSelected) {
                                  selectSlotValue('');
                                } else if (matchedOpt) {
                                  selectSlotValue(String(matchedOpt.variant_cd));
                                }
                              }}
                            >
                              <span>{chipItem.formatted}</span>
                              {isSelected && isEditingVariants && (
                                <span className="aman-variant-chip__close">×</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {(() => {
                const allSlotsSelected =
                  activeVariantDefs.length > 0 &&
                  activeVariantDefs.every((s) =>
                    Boolean(s.slot === 1 ? variantOneVal : variantTwoVal)
                  );

                if (!allSlotsSelected) {
                  return (
                    <p className="aman-variant-hint">
                      Select one value on each line to see or enter its prices and Qty.
                    </p>
                  );
                }

                const matchedSaved = findMatchingSavedVariant(
                  variantOneVal,
                  variantTwoVal
                );
                const selectedTitleParts = activeVariantDefs
                  .map((slotDef) => {
                    const v = slotDef.slot === 1 ? variantOneVal : variantTwoVal;
                    const opt = slotDef.options.find(
                      (o) => String(o.variant_cd) === v
                    );
                    if (!opt) return '';
                    return slotDef.unitEn ? `${opt.en} ${slotDef.unitEn}` : opt.en;
                  })
                  .filter(Boolean);

                return (
                  <div className="aman-new-variant-card">
                    <div>
                      <div className="aman-new-variant-card__title">
                        {selectedTitleParts.join(' • ')}
                      </div>
                      <div
                        className={`aman-variant-status ${
                          matchedSaved
                            ? 'aman-variant-status--saved'
                            : 'aman-variant-status--unsaved'
                        }`}
                      >
                        {matchedSaved ? 'Saved' : 'Not saved yet'}
                      </div>
                    </div>

                    {isEditingVariants ? (
                      <>
                        <div className="aman-variant-price-grid">
                          <div className="aman-variant-field">
                            <label className="aman-variant-field__label">
                              Supplier Price
                            </label>
                            <input
                              type="text"
                              className="aman-inline-input"
                              value={variantSupplierPrice}
                              onChange={(e) => setVariantSupplierPrice(e.target.value)}
                              placeholder={activeData.unit_price || '0'}
                            />
                          </div>
                          <div className="aman-variant-field">
                            <label className="aman-variant-field__label">
                              Selling price
                            </label>
                            <input
                              type="text"
                              className="aman-inline-input"
                              value={variantSellingPrice}
                              onChange={(e) => setVariantSellingPrice(e.target.value)}
                              placeholder={activeData.selling_price || '0'}
                            />
                          </div>
                          <div className="aman-variant-field">
                            <label className="aman-variant-field__label">
                              Discount %
                            </label>
                            <input
                              type="text"
                              className="aman-inline-input"
                              value={variantDiscount}
                              onChange={(e) => setVariantDiscount(e.target.value)}
                              placeholder={activeData.max_discount_percent || '0'}
                            />
                          </div>
                        </div>

                        <div className="aman-variant-field">
                          <label className="aman-variant-field__label">Qty</label>
                          <input
                            type="number"
                            min="0"
                            className="aman-inline-input"
                            value={variantQty}
                            onChange={(e) => setVariantQty(e.target.value)}
                            placeholder="0"
                          />
                        </div>

                        <div>
                          <button
                            type="button"
                            className="aman-save-variant-btn"
                            onClick={handleSaveOrUpdateVariant}
                            disabled={savingVariant}
                          >
                            {savingVariant
                              ? 'Saving...'
                              : matchedSaved
                                ? 'Update variant'
                                : 'Save variant'}
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="aman-variant-readonly-grid">
                        <div className="aman-variant-field">
                          <span className="aman-variant-field__label">
                            Supplier Price
                          </span>
                          <span className="aman-variant-readonly-val">
                            {variantSupplierPrice || activeData.unit_price || '0'}
                          </span>
                        </div>
                        <div className="aman-variant-field">
                          <span className="aman-variant-field__label">
                            Selling price
                          </span>
                          <span className="aman-variant-readonly-val">
                            {variantSellingPrice || activeData.selling_price || '0'}
                          </span>
                        </div>
                        <div className="aman-variant-field">
                          <span className="aman-variant-field__label">
                            Discount %
                          </span>
                          <span className="aman-variant-readonly-val">
                            {variantDiscount || activeData.max_discount_percent || '0'}
                          </span>
                        </div>
                        <div className="aman-variant-field">
                          <span className="aman-variant-field__label">Qty</span>
                          <span className="aman-variant-readonly-val">
                            {variantQty || '0'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
                </>
              )}

              {!isAddingNew && (
                <div className="aman-qty-card">
                <div className="aman-qty-card__head">
                  Total Qty • All variants:{' '}
                  <strong>
                    {(activeData.savedVariants || []).reduce(
                      (sum, v) => sum + v.qty,
                      0
                    )}
                  </strong>
                </div>
                {(() => {
                  const savedList = activeData.savedVariants || [];
                  const variantCols: string[] = [];
                  for (const sv of savedList) {
                    for (const chip of sv.chips) {
                      if (!variantCols.includes(chip.label)) {
                        variantCols.push(chip.label);
                      }
                    }
                  }
                  return (
                    <table className="aman-items-table">
                      <thead>
                        <tr>
                          {variantCols.length > 0 ? (
                            variantCols.map((col) => <th key={col}>{col}</th>)
                          ) : (
                            <th>Variant</th>
                          )}
                          <th>Store</th>
                          <th>Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {savedList.length > 0 ? (
                          savedList.map((sv) => (
                            <tr key={sv.id}>
                              {variantCols.length > 0 ? (
                                variantCols.map((col) => {
                                  const found = sv.chips.find(
                                    (c) => c.label === col
                                  );
                                  return (
                                    <td key={col}>
                                      {found
                                        ? found.unit
                                          ? `${found.value} ${found.unit}`
                                          : found.value
                                        : '-'}
                                    </td>
                                  );
                                })
                              ) : (
                                <td>{sv.displayLabel}</td>
                              )}
                              <td>{sv.storeName}</td>
                              <td>
                                <span className="aman-qty-pill">{sv.qty}</span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            {variantCols.length > 0 ? (
                              variantCols.map((col) => <td key={col}>-</td>)
                            ) : (
                              <td>Standard</td>
                            )}
                            <td>{activeData.store_name}</td>
                            <td>
                              <span className="aman-qty-pill">0</span>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  );
                })()}
                </div>
              )}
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
