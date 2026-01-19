import { useState, useEffect } from 'react';
import type { Product, ProductInput } from '../../domain/models';
import { vi } from '../../shared/i18n/vi';

interface ProductFormProps {
  product?: Product; // undefined = create mode, defined = edit mode
  onSave: (data: ProductInput) => Promise<void>;
  onCancel: () => void;
}

export function ProductForm({ product, onSave, onCancel }: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState(product?.category ?? '');
  const [unit, setUnit] = useState(product?.unit ?? '');
  const [price1, setPrice1] = useState(product?.price1?.toString() ?? '');
  const [price2, setPrice2] = useState(product?.price2?.toString() ?? '');
  const [price3, setPrice3] = useState(product?.price3?.toString() ?? '');
  const [note, setNote] = useState(product?.note ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!product;

  useEffect(() => {
    if (product) {
      setName(product.name);
      setCategory(product.category ?? '');
      setUnit(product.unit);
      setPrice1(product.price1?.toString() ?? '');
      setPrice2(product.price2?.toString() ?? '');
      setPrice3(product.price3?.toString() ?? '');
      setNote(product.note ?? '');
    }
  }, [product]);

  const parsePrice = (value: string): number | null => {
    if (!value.trim()) return null;
    const num = parseFloat(value);
    return isNaN(num) ? null : num;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!name.trim()) {
      setError(vi.validation.nameRequired);
      return;
    }
    if (!unit.trim()) {
      setError(vi.validation.required.replace('{field}', vi.products.unit.toLowerCase()));
      return;
    }

    const p1 = parsePrice(price1);
    const p2 = parsePrice(price2);
    const p3 = parsePrice(price3);

    // At least one price must be set
    if (p1 === null && p2 === null && p3 === null) {
      setError(vi.validation.required.replace('{field}', 'ít nhất một mức giá'));
      return;
    }

    // Validate prices are non-negative
    if ((p1 !== null && p1 < 0) || (p2 !== null && p2 < 0) || (p3 !== null && p3 < 0)) {
      setError(vi.validation.priceNonNegative);
      return;
    }

    setLoading(true);
    try {
      await onSave({
        name: name.trim(),
        category: category.trim() || undefined,
        unit: unit.trim(),
        price1: p1,
        price2: p2,
        price3: p3,
        note: note.trim() || undefined,
        active: product?.active ?? true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : vi.validation.invalidValue);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-modal">
      <div className="form-modal-content">
        <h3>{isEdit ? vi.products.editProduct : vi.products.addProduct}</h3>

        <form onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="name">{vi.products.name} *</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Nhập ${vi.products.name.toLowerCase()}`}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">{vi.products.category}</label>
            <input
              type="text"
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder={`Nhập ${vi.products.category.toLowerCase()}`}
            />
          </div>

          <div className="form-group">
            <label htmlFor="unit">{vi.products.unit} *</label>
            <input
              type="text"
              id="unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder={vi.products.unitPlaceholder}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price1">{vi.products.price1}</label>
              <input
                type="number"
                id="price1"
                value={price1}
                onChange={(e) => setPrice1(e.target.value)}
                placeholder="0"
                min="0"
                step="1000"
              />
            </div>

            <div className="form-group">
              <label htmlFor="price2">{vi.products.price2}</label>
              <input
                type="number"
                id="price2"
                value={price2}
                onChange={(e) => setPrice2(e.target.value)}
                placeholder="0"
                min="0"
                step="1000"
              />
            </div>

            <div className="form-group">
              <label htmlFor="price3">{vi.products.price3}</label>
              <input
                type="number"
                id="price3"
                value={price3}
                onChange={(e) => setPrice3(e.target.value)}
                placeholder="0"
                min="0"
                step="1000"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="note">{vi.products.note}</label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={`Nhập ${vi.products.note.toLowerCase()}`}
              rows={2}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={loading}
            >
              {vi.actions.cancel}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? vi.actions.saving : isEdit ? vi.actions.update : vi.actions.add}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
