import { useState, useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { productRepo } from '../../repos/productRepo';
import { formatCurrency } from '../../utils/formatters';
import { sortProducts, type SortField, type SortDirection } from '../../utils/sort';
import { ProductForm } from './ProductForm';
import { ImportProductsJsonModal } from './ImportProductsJsonModal';
import { vi } from '../../shared/i18n/vi';
import type { Product, ProductInput } from '../../domain/models';

// localStorage keys
const STORAGE_KEY_SORT_FIELD = 'products_sort_field';
const STORAGE_KEY_SORT_DIR = 'products_sort_dir';

// Load sort preferences from localStorage
function loadSortPreferences(): { field: SortField; dir: SortDirection } {
  const field = (localStorage.getItem(STORAGE_KEY_SORT_FIELD) || 'name') as SortField;
  const dir = (localStorage.getItem(STORAGE_KEY_SORT_DIR) || 'asc') as SortDirection;
  return { field, dir };
}

// Save sort preferences to localStorage
function saveSortPreferences(field: SortField, dir: SortDirection): void {
  localStorage.setItem(STORAGE_KEY_SORT_FIELD, field);
  localStorage.setItem(STORAGE_KEY_SORT_DIR, dir);
}

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  
  // Sort state with localStorage persistence
  const [sortField, setSortField] = useState<SortField>(() => loadSortPreferences().field);
  const [sortDir, setSortDir] = useState<SortDirection>(() => loadSortPreferences().dir);

  // Save to localStorage when sort changes
  useEffect(() => {
    saveSortPreferences(sortField, sortDir);
  }, [sortField, sortDir]);

  // Live query for products - reacts to DB changes
  const rawProducts = useLiveQuery(async () => {
    const term = search.trim().toLowerCase();
    if (term) {
      const all = await db.products.toArray();
      return all.filter(p =>
        p.name.toLowerCase().includes(term) ||
        (p.category && p.category.toLowerCase().includes(term))
      );
    }
    return db.products.toArray();
  }, [search]);

  // Apply sorting to products
  const products = useMemo(() => {
    if (!rawProducts) return undefined;
    return sortProducts(rawProducts, sortField, sortDir);
  }, [rawProducts, sortField, sortDir]);

  // Handle sort field change
  const handleSortFieldChange = (field: SortField) => {
    // If clicking the same field, toggle direction; otherwise set new field with asc
    if (field === sortField) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  // Handle header click for quick sorting
  const handleHeaderClick = (field: SortField) => {
    handleSortFieldChange(field);
  };

  // Get sort indicator for header
  const getSortIndicator = (field: SortField) => {
    if (sortField !== field) return null;
    return sortDir === 'asc' ? ' ▲' : ' ▼';
  };

  const handleAdd = () => {
    setEditingProduct(undefined);
    setShowForm(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleSave = async (data: ProductInput) => {
    if (editingProduct) {
      await productRepo.update(editingProduct.id, data);
    } else {
      await productRepo.create(data);
    }
    setShowForm(false);
    setEditingProduct(undefined);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(undefined);
  };

  const handleToggleActive = async (product: Product) => {
    if (product.active) {
      if (window.confirm(vi.products.confirmDisable)) {
        await productRepo.softDelete(product.id);
      }
    } else {
      await productRepo.restore(product.id);
    }
  };

  return (
    <div className="page products-page">
      <div className="page-header">
        <h2>{vi.products.title}</h2>
        <div className="header-actions">
          <button
            className="btn btn-secondary"
            onClick={() => setShowImportModal(true)}
          >
            {vi.productImport.importBtn}
          </button>
          <button className="btn btn-primary" onClick={handleAdd}>
            + {vi.products.addProduct}
          </button>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder={vi.products.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="sort-controls" style={{ marginBottom: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="sort-field" style={{ fontWeight: '500' }}>
            {vi.products.sortBy}:
          </label>
          <select
            id="sort-field"
            value={sortField}
            onChange={(e) => handleSortFieldChange(e.target.value as SortField)}
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="name">{vi.products.sortByName}</option>
            <option value="category">{vi.products.sortByCategory}</option>
            <option value="updatedAt">{vi.products.sortByUpdatedAt}</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="sort-dir" style={{ fontWeight: '500' }}>
            {vi.products.sortOrder}:
          </label>
          <select
            id="sort-dir"
            value={sortDir}
            onChange={(e) => setSortDir(e.target.value as SortDirection)}
            style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="asc">{vi.products.sortAsc}</option>
            <option value="desc">{vi.products.sortDesc}</option>
          </select>
        </div>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th
              style={{ cursor: 'pointer', userSelect: 'none' }}
              onClick={() => handleHeaderClick('name')}
              title={sortField === 'name' ? (sortDir === 'asc' ? vi.products.sortTooltipAsc : vi.products.sortTooltipDesc) : vi.products.sortTooltipAsc}
            >
              {vi.products.name}{getSortIndicator('name')}
            </th>
            <th
              style={{ cursor: 'pointer', userSelect: 'none' }}
              onClick={() => handleHeaderClick('category')}
              title={sortField === 'category' ? (sortDir === 'asc' ? vi.products.sortTooltipAsc : vi.products.sortTooltipDesc) : vi.products.sortTooltipAsc}
            >
              {vi.products.category}{getSortIndicator('category')}
            </th>
            <th>{vi.products.unit}</th>
            <th>{vi.products.price1}</th>
            <th>{vi.products.price2}</th>
            <th>{vi.products.price3}</th>
            <th>{vi.products.note}</th>
            <th>{vi.products.status}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {!products || products.length === 0 ? (
            <tr>
              <td colSpan={9} className="empty-row">
                {search ? vi.products.emptySearch : vi.products.emptyState}
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product.id} className={!product.active ? 'inactive-row' : ''}>
                <td>{product.name}</td>
                <td>{product.category || '-'}</td>
                <td>{product.unit}</td>
                <td>{product.price1 !== null ? formatCurrency(product.price1) : '-'}</td>
                <td>{product.price2 !== null ? formatCurrency(product.price2) : '-'}</td>
                <td>{product.price3 !== null ? formatCurrency(product.price3) : '-'}</td>
                <td className="text-truncate">{product.note || '-'}</td>
                <td>
                  <span className={`status-badge ${product.active ? 'active' : 'inactive'}`}>
                    {product.active ? vi.status.active : vi.status.inactive}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleEdit(product)}
                    >
                      {vi.actions.edit}
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleToggleActive(product)}
                    >
                      {product.active ? vi.actions.disable : vi.actions.enable}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {showForm && (
        <ProductForm
          product={editingProduct}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}

      {showImportModal && (
        <ImportProductsJsonModal
          onClose={() => setShowImportModal(false)}
          onSuccess={() => {
            // Products will auto-refresh via useLiveQuery
          }}
        />
      )}
    </div>
  );
}
