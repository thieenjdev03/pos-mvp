import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import {
  HomePage,
  ProductsPage,
  CustomersPage,
  InvoicesPage,
  InvoiceNewPage,
  InvoiceDetailPage,
} from './pages';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="invoices/new" element={<InvoiceNewPage />} />
          <Route path="invoices/:id" element={<InvoiceDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
