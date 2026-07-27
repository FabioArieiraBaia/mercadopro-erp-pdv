import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useStore } from './store/useStore';
import Header from './components/layout/Header';
import Login from './pages/auth/Login';
import Checkout from './pages/pdv/Checkout';
import Dashboard from './pages/erp/Dashboard';
import Products from './pages/erp/Products';
import HR from './pages/erp/HR';
import Expenses from './pages/erp/Expenses';
import Accountant from './pages/erp/Accountant';
import Offers from './pages/erp/Offers';
import CashRegisters from './pages/erp/CashRegisters';
import Settings from './pages/erp/Settings';

function Layout() {
  const { currentUser, theme, storeSettings } = useStore();
  const location = useLocation();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (storeSettings.primaryColor) {
      document.documentElement.style.setProperty('--primary', storeSettings.primaryColor);
    }
  }, [theme, storeSettings.primaryColor]);

  // Se não estiver logado e não estiver na tela de login, redireciona para /login
  if (!currentUser && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }

  // Operador de Caixa tem acesso EXCLUSIVO ao PDV (/pdv). Qualquer tentativa de acessar ERP redireciona para /pdv
  if (currentUser?.role === 'CAIXA' && location.pathname.startsWith('/erp')) {
    return <Navigate to="/pdv" replace />;
  }

  const isLoginPage = location.pathname === '/login';

  return (
    <div className="h-screen max-h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden">
      {!isLoginPage && <Header />}
      <main className="flex-1 h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] overflow-hidden flex flex-col">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/pdv" element={<Checkout />} />
          <Route path="/erp/dashboard" element={<Dashboard />} />
          <Route path="/erp/products" element={<Products />} />
          <Route path="/erp/hr" element={<HR />} />
          <Route path="/erp/expenses" element={<Expenses />} />
          <Route path="/erp/accountant" element={<Accountant />} />
          <Route path="/erp/offers" element={<Offers />} />
          <Route path="/erp/cash-registers" element={<CashRegisters />} />
          <Route path="/erp/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/pdv" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
