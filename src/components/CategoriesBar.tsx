import { LayoutGrid, ShoppingCart } from 'lucide-react';

interface CategoriesBarProps {
  onOpenGroceryMap: () => void;
}

export function CategoriesBar({ onOpenGroceryMap }: CategoriesBarProps) {
  return (
    <nav className="categories-bar" aria-label="Categories">
      <div className="categories-bar__list" role="tablist" aria-label="Home categories">
        <button
          type="button"
          role="tab"
          aria-selected={true}
          className="category-pill category-pill--active"
        >
          <span className="category-pill__icon" aria-hidden="true">
            <LayoutGrid size={16} strokeWidth={2} />
          </span>
          <span className="category-pill__label">All</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={false}
          className="category-pill"
          onClick={onOpenGroceryMap}
        >
          <span className="category-pill__icon" aria-hidden="true">
            <ShoppingCart size={16} strokeWidth={2} />
          </span>
          <span className="category-pill__label">Grocery</span>
        </button>
      </div>
    </nav>
  );
}
