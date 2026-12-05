import { ArrowLeft, ShoppingCart } from 'lucide-react';
import type { AuthUser } from '../types';
import { UserProfileMenu, type AccountView } from './UserProfileMenu';

interface HeaderBarProps {
  storeCount: number;
  isLoading: boolean;
  showCount: boolean;
  showBack?: boolean;
  onBack?: () => void;
  authUser: AuthUser | null;
  onSelectAccountView: (view: AccountView) => void;
  onLogout: () => void;
}

export function HeaderBar({
  storeCount,
  isLoading,
  showCount,
  showBack = false,
  onBack,
  authUser,
  onSelectAccountView,
  onLogout,
}: HeaderBarProps) {
  return (
    <header className="top-header" aria-label="SpotLot header">
      <div className="top-header__brand">
        {showBack && (
          <button
            type="button"
            className="top-header__icon-btn"
            onClick={onBack}
            aria-label="Back to home"
            title="Back"
          >
            <ArrowLeft size={20} strokeWidth={2} />
          </button>
        )}
        <img
          src="/spotlot-logo.png"
          alt="SpotLot"
          className="top-header__logo-img"
        />
      </div>

      <div className="top-header__meta">
        {showCount && !isLoading && (
          <span className="top-header__badge">
            {storeCount} {storeCount === 1 ? 'store' : 'stores'}
          </span>
        )}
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
  );
}
