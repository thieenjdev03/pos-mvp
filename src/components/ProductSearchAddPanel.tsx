/**
 * Product Search & Add Panel for Invoice Creation
 * Features: debounced search, keyboard navigation, quick add to cart
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { formatCurrency } from '../utils/formatters';
import { vi } from '../shared/i18n/vi';
import type { Product, PriceTier } from '../domain/models';

interface ProductSearchAddPanelProps {
  onAddToCart: (product: Product) => void;
  priceTier: PriceTier;
  cartProductIds: Set<string>;
  searchInputRef?: React.RefObject<HTMLInputElement>;
}

/**
 * Format price display, show dash if null
 */
function formatPriceDisplay(price: number | null): string {
  if (price === null) return '—';
  return formatCurrency(price);
}

/**
 * Debounce hook
 */
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function ProductSearchAddPanel({
  onAddToCart,
  priceTier,
  cartProductIds,
  searchInputRef,
}: ProductSearchAddPanelProps) {
  const [search, setSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Debounce search input (300ms)
  const debouncedSearch = useDebounce(search.trim().toLowerCase(), 300);

  // Pre-load all active products once (cached by useLiveQuery)
  // This avoids re-fetching from IndexedDB on every search change
  const allActiveProducts = useLiveQuery(
    async () => {
      try {
        // Get all products first to debug
        const all = await db.products.toArray();
        console.log('Total products in DB:', all.length);
        console.log('Sample product:', all[0]);
        
        // Filter by active (boolean)
        const active = all.filter(p => p.active === true);
        
        console.log('Active products:', active.length);
        return active;
      } catch (error) {
        console.error('Error loading products:', error);
        return [];
      }
    },
    [] // Empty deps - only fetch once, auto-updates when DB changes
  );

  // Filter products from cache based on search term
  const products = useMemo(() => {
    if (!allActiveProducts) return undefined;
    if (!debouncedSearch) return [];

    // Filter in memory from cached products (much faster than DB query)
    const filtered = allActiveProducts.filter(p => {
      const nameMatch = p.name.toLowerCase().includes(debouncedSearch);
      const categoryMatch = p.category?.toLowerCase().includes(debouncedSearch);
      return nameMatch || categoryMatch;
    });

    // Limit to top 30 results for performance
    return filtered.slice(0, 30);
  }, [allActiveProducts, debouncedSearch]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightedIndex >= 0 && resultsContainerRef.current) {
      const items = resultsContainerRef.current.querySelectorAll('.product-result-item');
      if (items[highlightedIndex]) {
        items[highlightedIndex].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [highlightedIndex]);

  // Handle adding product to cart
  const handleAddProduct = (product: Product) => {
    onAddToCart(product);
    setSearch('');
    setHighlightedIndex(-1);
    
    // Show feedback message
    setFeedbackMessage(`Đã thêm: ${product.name}`);
    setTimeout(() => setFeedbackMessage(null), 2000);
    
    // Focus back to search input
    if (searchInputRef?.current) {
      searchInputRef.current.focus();
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!products || products.length === 0) {
      if (e.key === 'Escape') {
        setSearch('');
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < products.length - 1 ? prev + 1 : prev
        );
        break;

      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;

      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < products.length) {
          handleAddProduct(products[highlightedIndex]);
        } else if (products.length === 1) {
          // If only one result, add it
          handleAddProduct(products[0]);
        }
        break;

      case 'Escape':
        e.preventDefault();
        setSearch('');
        setHighlightedIndex(-1);
        break;
    }
  };

  const hasSearch = debouncedSearch.length > 0;
  const hasResults = products && products.length > 0;
  const showResults = hasSearch && (hasResults || products?.length === 0);

  return (
    <div className="product-search-add-panel">
      {/* Search Input */}
      <div className="product-search-input-wrapper">
        <label htmlFor="product-search-input" className="search-label">
          {vi.invoices.productSearch || 'Tìm sản phẩm'}
        </label>
        <input
          id="product-search-input"
          ref={searchInputRef}
          type="text"
          className="product-search-input"
          placeholder="Nhập tên sản phẩm để thêm…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            // Reset highlight when user types (immediate feedback)
            setHighlightedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
        />
        {feedbackMessage && (
          <div className="product-add-feedback">{feedbackMessage}</div>
        )}
      </div>

      {/* Search Results */}
      {showResults && (
        <div
          ref={resultsContainerRef}
          className="product-search-results-container"
        >
          {hasResults ? (
            products.map((product, index) => {
              const inCart = cartProductIds.has(product.id);
              const isHighlighted = index === highlightedIndex;

              return (
                <div
                  key={product.id}
                  className={`product-result-item ${inCart ? 'in-cart' : ''} ${
                    isHighlighted ? 'highlighted' : ''
                  }`}
                  onClick={() => handleAddProduct(product)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <div className="product-result-info">
                    <div className="product-result-header">
                      <span className="product-result-name">{product.name}</span>
                      {product.category && (
                        <span className="product-result-category">{product.category}</span>
                      )}
                      {inCart && (
                        <span className="in-cart-badge">Đã thêm</span>
                      )}
                    </div>
                    <div className="product-result-details">
                      <span className="product-result-unit">{product.unit}</span>
                      <span className="product-result-prices">
                        <span className={priceTier === 'price1' ? 'price-highlight' : ''}>
                          G1: {formatPriceDisplay(product.price1)}
                        </span>
                        <span className="price-sep">|</span>
                        <span className={priceTier === 'price2' ? 'price-highlight' : ''}>
                          G2: {formatPriceDisplay(product.price2)}
                        </span>
                        <span className="price-sep">|</span>
                        <span className={priceTier === 'price3' ? 'price-highlight' : ''}>
                          G3: {formatPriceDisplay(product.price3)}
                        </span>
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary add-product-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddProduct(product);
                    }}
                  >
                    + Thêm
                  </button>
                </div>
              );
            })
          ) : (
            <div className="product-result-empty">
              Không tìm thấy sản phẩm phù hợp.
            </div>
          )}
        </div>
      )}

      {/* Empty State (no search) */}
      {!hasSearch && (
        <div className="product-search-empty-hint">
          Gõ tên sản phẩm để tìm…
        </div>
      )}
    </div>
  );
}
