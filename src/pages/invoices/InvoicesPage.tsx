import { Link, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { vi } from '../../shared/i18n/vi';

export function InvoicesPage() {
  const navigate = useNavigate();

  // Live query for invoices with customer lookup
  const invoicesWithCustomers = useLiveQuery(async () => {
    const invoices = await db.invoices.orderBy('createdAt').reverse().toArray();

    // Get all unique customer IDs (excluding null)
    const customerIds = [...new Set(
      invoices
        .map(inv => inv.customerId)
        .filter((id): id is string => id !== null)
    )];

    // Fetch all customers in one query
    const customers = await db.customers.where('id').anyOf(customerIds).toArray();
    const customerMap = new Map(customers.map(c => [c.id, c]));

    // Attach customer info to invoices
    return invoices.map(invoice => ({
      ...invoice,
      customerName: invoice.customerId
        ? customerMap.get(invoice.customerId)?.name ?? 'Không xác định'
        : vi.customers.walkIn,
    }));
  });

  const handleRowClick = (id: string) => {
    navigate(`/invoices/${id}`);
  };

  return (
    <div className="page invoices-page">
      <div className="page-header">
        <h2>{vi.invoices.title}</h2>
        <Link to="/invoices/new" className="btn btn-primary">
          + {vi.invoices.newInvoice}
        </Link>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>{vi.invoices.invoiceNo}</th>
            <th>{vi.invoices.customer}</th>
            <th>{vi.invoices.createdAt}</th>
            <th>{vi.invoices.total}</th>
            <th>{vi.invoices.paid}</th>
            <th>{vi.invoices.change}</th>
            <th>{vi.invoices.debtIncrease}</th>
          </tr>
        </thead>
        <tbody>
          {!invoicesWithCustomers || invoicesWithCustomers.length === 0 ? (
            <tr>
              <td colSpan={7} className="empty-row">
                {vi.invoices.emptyState}
              </td>
            </tr>
          ) : (
            invoicesWithCustomers.map((invoice) => (
              <tr
                key={invoice.id}
                className="clickable-row"
                onClick={() => handleRowClick(invoice.id)}
              >
                <td>
                  <strong>{invoice.invoiceNo}</strong>
                </td>
                <td>{invoice.customerName}</td>
                <td>{formatDateTime(invoice.createdAt)}</td>
                <td>{formatCurrency(invoice.total)}</td>
                <td>{formatCurrency(invoice.paid)}</td>
                <td className={invoice.change < 0 ? 'text-danger' : ''}>
                  {formatCurrency(invoice.change)}
                </td>
                <td className={invoice.debtIncrease > 0 ? 'text-danger' : ''}>
                  {invoice.debtIncrease > 0 ? formatCurrency(invoice.debtIncrease) : '-'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
