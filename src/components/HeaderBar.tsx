import { ArrowLeft, MapPin, ShoppingCart } from 'lucide-react';
import { UserProfileMenu, type AccountView } from './UserProfileMenu';

interface HeaderBarProps {
  storeCount: number;
  isLoading: boolean;
  showCount: boolean;
  showBack?: boolean;
  onBack?: () => void;
  username: string;
  email: string;
  onSelectAccountView: (view: AccountView) => void;
}

export function HeaderBar({
  storeCount,
  isLoading,
  showCount,
  showBack = false,
  onBack,
  username,
  email,
  onSelectAccountView,
}: HeaderBarProps) {
  return (
    <header className="top-header" aria-label="Spotlot header">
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
        <span className="top-header__logo" aria-hidden="true">
          <MapPin size={18} strokeWidth={2.4} />
        </span>
        <span className="top-header__title">Spotlot</span>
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
          username={username}
          email={email}
          buttonClassName="top-header__icon-btn"
          onSelectView={onSelectAccountView}
        />
      </div>
    </header>
  );
}
