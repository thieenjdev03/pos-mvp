import { NavLink, Outlet } from 'react-router-dom';
import { BackupPanel } from './BackupPanel';
import { vi } from '../shared/i18n/vi';

export function AppShell() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">{vi.appName}</h1>
        <nav className="app-nav">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            {vi.nav.home}
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            {vi.nav.products}
          </NavLink>
          <NavLink to="/customers" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            {vi.nav.customers}
          </NavLink>
          <NavLink to="/invoices" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            {vi.nav.invoices}
          </NavLink>
        </nav>
        <BackupPanel />
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
