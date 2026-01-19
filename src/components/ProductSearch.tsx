import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { formatCurrency } from '../utils/formatters';
import { vi } from '../shared/i18n/vi';
import type { Product } from '../domain/models';

interface ProductSearchProps {
  onAddToCart: (product: Product) => void;
  excludeIds?: string[]; // Products already in cart (optional, to show differently)
}

/**
 * Get the first non-null price from a product
 */
function getDisplayPrice(product: Product): number {
  return product.price1 ?? product.price2 ?? product.price3 ?? 0;
}

export function ProductSearch({ onAddToCart, excludeIds = [] }: ProductSearchProps) {
  const [search, setSearch] = useState('');

  // Live query for active products filtered by search
  const products = useLiveQuery(async () => {
    const term = search.trim().toLowerCase();
    const all = await db.products.where('active').equals(1).toArray();

    if (term) {
      return all.filter(p =>
        p.name.toLowerCase().includes(term) ||
        (p.category && p.category.toLowerCase().includes(term))
      );
    }
    return all;
  }, [search]);

  const handleSelect = (product: Product) => {
    onAddToCart(product);
    setSearch(''); // Clear search after adding
  };

  return (
    <div className="product-search">
      <input
        type="text"
        placeholder={vi.cart.searchProducts}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {search.trim() && products && products.length > 0 && (
        <div className="product-search-results">
          {products.map((product) => {
            const inCart = excludeIds.includes(product.id);
            const displayPrice = getDisplayPrice(product);
            return (
              <div
                key={product.id}
                className={`product-search-item ${inCart ? 'in-cart' : ''}`}
                onClick={() => handleSelect(product)}
              >
                <div className="product-info">
                  <div className="product-name">
                    {product.name}
                    {inCart && <span className="text-muted"> ({vi.cart.inCart})</span>}
                  </div>
                  <div className="product-details">
                    {product.category && <span>{product.category} • </span>}
                    {product.unit} • {formatCurrency(displayPrice)}
                  </div>
                </div>
                <button type="button" className="btn btn-sm btn-primary">
                  + {vi.actions.add}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {search.trim() && products && products.length === 0 && (
        <div className="product-search-results">
          <div className="product-search-item text-muted">
            {vi.products.emptySearch}
          </div>
        </div>
      )}
    </div>
  );
}
