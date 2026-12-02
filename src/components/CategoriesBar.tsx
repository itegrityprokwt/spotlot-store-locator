import { LayoutGrid, ShoppingCart } from 'lucide-react';
import type { CategoryId } from '../types';

interface CategoriesBarProps {
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
}

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'grocery', label: 'Grocery' },
];

export function CategoriesBar({ activeCategory, onCategoryChange }: CategoriesBarProps) {
  return (
    <nav className="categories-bar" aria-label="Categories">
      <div className="categories-bar__list" role="tablist" aria-label="Store categories">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`category-pill ${isActive ? 'category-pill--active' : ''}`}
              onClick={() => onCategoryChange(cat.id)}
            >
              <span className="category-pill__icon" aria-hidden="true">
                {cat.id === 'all' ? (
                  <LayoutGrid size={16} strokeWidth={2} />
                ) : (
                  <ShoppingCart size={16} strokeWidth={2} />
                )}
              </span>
              <span className="category-pill__label">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
