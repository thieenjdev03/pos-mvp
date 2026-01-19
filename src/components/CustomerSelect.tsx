import { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { formatCurrency } from '../utils/formatters';
import { vi } from '../shared/i18n/vi';
import type { Customer } from '../domain/models';

interface CustomerSelectProps {
  value: Customer | null;
  onChange: (customer: Customer | null) => void;
}

export function CustomerSelect({ value, onChange }: CustomerSelectProps) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Live query for customers filtered by search
  const customers = useLiveQuery(async () => {
    const term = search.trim().toLowerCase();
    if (term) {
      const all = await db.customers.toArray();
      return all.filter(c =>
        c.name.toLowerCase().includes(term) ||
        (c.phone && c.phone.includes(term))
      );
    }
    return db.customers.orderBy('name').toArray();
  }, [search]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (customer: Customer | null) => {
    onChange(customer);
    setIsOpen(false);
    setSearch('');
  };

  const handleClear = () => {
    onChange(null);
    setSearch('');
  };

  // If a customer is selected, show their info
  if (value) {
    return (
      <div className="selected-customer">
        <div>
          <span className="customer-name">{value.name}</span>
          {value.phone && <span className="text-muted"> - {value.phone}</span>}
          {value.debt > 0 && (
            <span className="text-danger text-sm block">
              {vi.customers.debt}: {formatCurrency(value.debt)}
            </span>
          )}
        </div>
        <button
          type="button"
          className="clear-btn"
          onClick={handleClear}
          title={vi.actions.clear}
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <div className="customer-select-container" ref={containerRef}>
      <input
        type="text"
        placeholder={vi.customers.searchPlaceholder}
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
      />

      {isOpen && (
        <div className="customer-dropdown">
          <div
            className="customer-dropdown-item"
            onClick={() => handleSelect(null)}
          >
            <strong>{vi.customers.walkIn}</strong>
            <span className="text-muted"> ({vi.customers.walkInDescription})</span>
          </div>

          {customers && customers.length > 0 ? (
            customers.map((customer) => (
              <div
                key={customer.id}
                className="customer-dropdown-item"
                onClick={() => handleSelect(customer)}
              >
                <div>
                  <strong>{customer.name}</strong>
                  {customer.phone && (
                    <span className="text-muted"> - {customer.phone}</span>
                  )}
                </div>
                {customer.debt > 0 && (
                  <span className="text-danger text-sm">
                    {vi.customers.debt}: {formatCurrency(customer.debt)}
                  </span>
                )}
              </div>
            ))
          ) : (
            search && (
              <div className="customer-dropdown-item text-muted">
                {vi.customers.emptySearch}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
