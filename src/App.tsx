import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { db } from './lib/db';
import { ThemeProvider } from './ThemeContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Warehouse } from './pages/Warehouse';
import { Clients } from './pages/Clients';
import { Suppliers } from './pages/Suppliers';
import { Payments } from './pages/Payments';
import { Agenda } from './pages/Agenda';
import { Settings } from './pages/Settings';
import { Orders } from './pages/Orders';
import { Billing } from './pages/Billing';
import { Analytics } from './pages/Analytics';
import { Movements } from './pages/Movements';
import { Resi } from './pages/Resi';

export default function App() {
  useEffect(() => {
    const isPurged = localStorage.getItem('tonerflow_initial_purge');
    if (!isPurged) {
      db.clearAll();
      localStorage.setItem('tonerflow_initial_purge', 'true');
    }
  }, []);

  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="prodotti" element={<Products />} />
            <Route path="magazzino" element={<Warehouse />} />
            <Route path="clienti" element={<Clients />} />
            <Route path="fornitori" element={<Suppliers />} />
            <Route path="pagamenti" element={<Payments />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="ordini" element={<Orders />} />
            <Route path="movimenti" element={<Movements />} />
            <Route path="resi" element={<Resi />} />
            <Route path="fatturazione" element={<Billing />} />
            <Route path="report" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
