import { Link } from 'react-router-dom';
import { vi } from '../shared/i18n/vi';

export function HomePage() {
  return (
    <div className="page home-page">
      <h2>{vi.dashboard}</h2>
      <p>{vi.welcome}</p>

      <div className="quick-links">
        <h3>{vi.quickActions}</h3>
        <ul>
          <li>
            <Link to="/invoices/new">+ {vi.invoices.newInvoice}</Link>
          </li>
          <li>
            <Link to="/products">{vi.nav.products}</Link>
          </li>
          <li>
            <Link to="/customers">{vi.nav.customers}</Link>
          </li>
          <li>
            <Link to="/invoices">{vi.nav.invoices}</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
