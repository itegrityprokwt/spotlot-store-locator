import { useMemo, useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchBranches } from './data/stores';
import type { AuthUser, CategoryId, LayoutMode, PageMode, Store } from './types';
import { StoreListPanel } from './components/StoreListPanel';
import { StoreMap } from './components/StoreMap';
import { HeaderBar } from './components/HeaderBar';
import { CategoriesBar } from './components/CategoriesBar';
import { AccountModal } from './components/AccountModal';
import { VendorDashboard } from './components/VendorDashboard';
import type { AccountView } from './components/UserProfileMenu';

const AUTH_STORAGE_KEY = 'spotlot_auth_user';

function loadStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function App() {
  const [pageMode, setPageMode] = useState<PageMode>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('grocery_store');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('split');
  const [searchQuery, setSearchQuery] = useState('');
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [flyToTrigger, setFlyToTrigger] = useState<{ store: Store; seq: number } | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => loadStoredUser());
  const [accountView, setAccountView] = useState<AccountView | null>(null);
  const [vendorShopName, setVendorShopName] = useState<string>('');

  const handleAuthSuccess = useCallback((user: AuthUser) => {
    setAuthUser(user);
    setPageMode(user.role === 'Vendor' ? 'vendor' : 'home');
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Complete Supabase Google OAuth callback when redirected back with #access_token
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || !hash.includes('access_token=')) return;

    const params = new URLSearchParams(hash.slice(1));
    const accessToken = params.get('access_token');
    if (!accessToken) return;

    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search
    );

    fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessToken }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          handleAuthSuccess(data.user as AuthUser);
        }
      })
      .catch(() => {
        // ignore OAuth callback errors
      });
  }, [handleAuthSuccess]);

  const handleVendorSuccess = useCallback((shopName: string) => {
    setVendorShopName(shopName);
    setAuthUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, role: 'Vendor' };
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
    setPageMode('vendor');
  }, []);

  const handleSelectAccountView = useCallback(
    (view: AccountView) => {
      const isPublicView =
        view.type === 'signin' ||
        view.type === 'register' ||
        (view.type === 'wip' && view.title === 'Language');

      if (!authUser && !isPublicView) {
        setAccountView({ type: 'signin' });
        return;
      }

      if (view.type === 'my-profile') {
        setAccountView(null);
        setPageMode('vendor');
        return;
      }
      setAccountView(view);
    },
    [authUser]
  );

  const handleLogout = useCallback(() => {
    setAuthUser(null);
    setVendorShopName('');
    setPageMode('home');
    setSelectedStoreId(null);
    setAccountView({ type: 'signin' });
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleUpdateUsername = useCallback((nextName: string) => {
    setAuthUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, username: nextName };
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchBranches(controller.signal)
      .then((loadedStores) => {
        setStores(loadedStores);
        setFetchError(null);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setFetchError(err instanceof Error ? err.message : 'Failed to load stores');
        setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const filteredStores = useMemo(() => {
    if (activeCategory !== 'grocery_store') return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return stores;

    return stores.filter(
      (store) =>
        store.name.toLowerCase().includes(q) ||
        store.city.toLowerCase().includes(q) ||
        store.company.toLowerCase().includes(q) ||
        store.address.toLowerCase().includes(q)
    );
  }, [activeCategory, searchQuery, stores]);

  const handleSelectStore = useCallback((store: Store) => {
    setSelectedStoreId(store.id);
    if (store.hasValidCoords) {
      setFlyToTrigger((prev) => ({ store, seq: (prev?.seq ?? 0) + 1 }));
    }
  }, []);

  const handleOpenGroceryMap = useCallback(() => {
    setActiveCategory('grocery_store');
    setPageMode('map');
  }, []);

  const handleBackHome = useCallback(() => {
    setPageMode('home');
    setSelectedStoreId(null);
  }, []);

  const handleMapCategoryChange = useCallback((category: CategoryId) => {
    setActiveCategory(category);
    if (category !== 'grocery_store') {
      setSelectedStoreId(null);
    }
  }, []);

  return (
    <div className="app-root">
      {pageMode === 'vendor' && authUser ? (
        <VendorDashboard
          authUser={authUser}
          shopName={vendorShopName}
          onBackToStorefront={() => setPageMode('home')}
          onSelectAccountView={handleSelectAccountView}
          onLogout={handleLogout}
        />
      ) : pageMode === 'home' ? (
        <>
          <HeaderBar
            storeCount={filteredStores.length}
            isLoading={isLoading}
            showCount={false}
            authUser={authUser}
            onSelectAccountView={handleSelectAccountView}
            onLogout={handleLogout}
          />
          <CategoriesBar onOpenGroceryMap={handleOpenGroceryMap} />
          <main className="empty-landing" aria-label="Spotlot home" />
        </>
      ) : (
        <main className={`app-shell app-shell--${layoutMode}`}>
          {layoutMode !== 'map' && (
            <StoreListPanel
              activeCategory={activeCategory}
              stores={filteredStores}
              isLoading={isLoading}
              fetchError={fetchError}
              selectedStoreId={selectedStoreId}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectStore={handleSelectStore}
              isFullWidth={layoutMode === 'list'}
            />
          )}

          {/* Divider / Collapse-Expand Toggle */}
          <div className={`panel-divider panel-divider--${layoutMode}`}>
            {layoutMode === 'split' && (
              <div className="divider-toggle" role="group" aria-label="Layout view toggle">
                <button
                  type="button"
                  className="divider-toggle__btn"
                  onClick={() => setLayoutMode('map')}
                  title="Map only"
                  aria-label="Collapse list to Map Only view"
                >
                  <ChevronLeft size={16} strokeWidth={2.2} />
                </button>
                <div className="divider-toggle__sep" />
                <button
                  type="button"
                  className="divider-toggle__btn"
                  onClick={() => setLayoutMode('list')}
                  title="List only"
                  aria-label="Expand list to List Only view"
                >
                  <ChevronRight size={16} strokeWidth={2.2} />
                </button>
              </div>
            )}

            {layoutMode === 'map' && (
              <button
                type="button"
                className="divider-edge-btn divider-edge-btn--left"
                onClick={() => setLayoutMode('split')}
                title="Show store list (Split view)"
                aria-label="Expand store list to Split view"
              >
                <ChevronRight size={18} strokeWidth={2.2} />
              </button>
            )}

            {layoutMode === 'list' && (
              <button
                type="button"
                className="divider-edge-btn divider-edge-btn--right"
                onClick={() => setLayoutMode('split')}
                title="Show map (Split view)"
                aria-label="Restore map to Split view"
              >
                <ChevronLeft size={18} strokeWidth={2.2} />
              </button>
            )}
          </div>

          {layoutMode !== 'list' && (
            <StoreMap
              activeCategory={activeCategory}
              onCategoryChange={handleMapCategoryChange}
              onBack={handleBackHome}
              authUser={authUser}
              onSelectAccountView={handleSelectAccountView}
              onLogout={handleLogout}
              stores={filteredStores}
              selectedStoreId={selectedStoreId}
              onSelectStore={handleSelectStore}
              layoutMode={layoutMode}
              flyToTrigger={flyToTrigger}
            />
          )}
        </main>
      )}

      {accountView && (
        <AccountModal
          view={accountView}
          authUser={authUser}
          onAuthSuccess={handleAuthSuccess}
          onVendorSuccess={handleVendorSuccess}
          onSwitchView={setAccountView}
          onUpdateUsername={handleUpdateUsername}
          onClose={() => setAccountView(null)}
        />
      )}
    </div>
  );
}

export default App;
