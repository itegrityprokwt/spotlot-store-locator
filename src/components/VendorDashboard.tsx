import { useState } from 'react';
import {
  ShoppingCart,
  Package,
  TrendingUp,
  Megaphone,
  Store,
  Shield,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import type { AuthUser } from '../types';
import { UserProfileMenu, type AccountView } from './UserProfileMenu';
import { VendorBranches } from './VendorBranches';
import { VendorProducts } from './VendorProducts';

interface VendorDashboardProps {
  authUser: AuthUser | null;
  shopName?: string;
  onBackToStorefront: () => void;
  onSelectAccountView: (view: AccountView) => void;
  onLogout: () => void;
}

const SIDEBAR_ITEMS = [
  { id: 'products', label: 'Products', icon: ShoppingCart },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'sales', label: 'Sales', icon: TrendingUp },
  { id: 'advertising', label: 'Managing Advertising', icon: Megaphone },
  { id: 'branches', label: 'Branches', icon: Store },
  { id: 'users', label: 'Users & Privileges', icon: Shield },
];

export function VendorDashboard({
  authUser,
  shopName,
  onBackToStorefront,
  onSelectAccountView,
  onLogout,
}: VendorDashboardProps) {
  const [activeNav, setActiveNav] = useState<'approved' | string>('approved');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="vendor-shell">
      {sidebarOpen && (
        <aside className="vendor-sidebar" aria-label="Vendor navigation">
          <div className="vendor-sidebar__brand">
            <img
              src="/spotlot-logo.png"
              alt="SpotLot"
              className="top-header__logo-img"
            />
          </div>

          <nav className="vendor-sidebar__nav">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`vendor-sidebar__item ${
                    isActive ? 'vendor-sidebar__item--active' : ''
                  }`}
                  onClick={() => setActiveNav(item.id)}
                >
                  <Icon size={17} strokeWidth={1.9} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="vendor-sidebar__footer">
            <button
              type="button"
              className="vendor-sidebar__back"
              onClick={onBackToStorefront}
            >
              Back to SpotLot Store
            </button>
          </div>
        </aside>
      )}

      <div className="vendor-main">
        <header className="vendor-topbar">
          <div className="vendor-topbar__left">
            <button
              type="button"
              className="vendor-topbar__toggle"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </button>
            {shopName && <span className="vendor-topbar__shop">{shopName}</span>}
          </div>

          <div className="vendor-topbar__right">
            <button
              type="button"
              className="top-header__icon-btn"
              aria-label="Cart"
              title="Cart"
            >
              <ShoppingCart size={20} strokeWidth={2} />
            </button>
            <UserProfileMenu
              authUser={authUser}
              buttonClassName="top-header__icon-btn"
              onSelectView={onSelectAccountView}
              onLogout={onLogout}
            />
          </div>
        </header>

        <div className="vendor-content">
          {activeNav === 'approved' ? (
            <div className="vendor-approved-wrap">
              <div className="vendor-approved-card">
                <h2 className="vendor-approved-card__title">Vendor Registration</h2>
                <p className="vendor-approved-card__text">
                  Your vendor account has been approved.
                </p>
              </div>
            </div>
          ) : activeNav === 'branches' ? (
            <VendorBranches />
          ) : activeNav === 'products' ? (
            <VendorProducts />
          ) : (
            <>
              <div className="vendor-content__header">
                <h1 className="vendor-content__title">Inventory Manage Products</h1>
                <button
                  type="button"
                  className="vendor-add-btn"
                  onClick={() =>
                    onSelectAccountView({ type: 'wip', title: 'Add Products' })
                  }
                >
                  <Plus size={16} strokeWidth={2.2} />
                  <span>Add Products</span>
                </button>
              </div>

              <div className="vendor-filters">
                <select className="vendor-select" aria-label="Filter by brand">
                  <option>All Brands</option>
                </select>
                <select className="vendor-select" aria-label="Filter by category">
                  <option>All Categories</option>
                </select>
                <select className="vendor-select" aria-label="Filter by supplier">
                  <option>All Suppliers</option>
                </select>
              </div>

              <div className="vendor-table-wrap">
                <table className="vendor-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Brand</th>
                      <th>Stock</th>
                      <th>Supplier</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={5} className="vendor-table__empty">
                        No products added yet.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
