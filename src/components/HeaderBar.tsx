import { MapPin, ShoppingCart, User } from 'lucide-react';

interface HeaderBarProps {
  storeCount: number;
  isLoading: boolean;
  showCount: boolean;
}

export function HeaderBar({ storeCount, isLoading, showCount }: HeaderBarProps) {
  return (
    <header className="top-header" aria-label="Spotlot header">
      <div className="top-header__brand">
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
        <button
          type="button"
          className="top-header__icon-btn"
          aria-label="User profile"
          title="User profile"
        >
          <User size={20} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
