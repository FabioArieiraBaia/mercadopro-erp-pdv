import { NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { Sun, Moon, ShoppingCart, BarChart3, Package, Users, DollarSign, FileSpreadsheet, Settings as SettingsIcon, LogOut, UserCheck, Lock } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export default function Header() {
  const { theme, toggleTheme, currentUser, setCurrentUser, storeSettings } = useStore();
  const navigate = useNavigate();

  const isAdminOrGerente = currentUser?.role === 'ADMIN' || currentUser?.role === 'GERENTE';
  const isAdmin = currentUser?.role === 'ADMIN';
  const isCaixa = currentUser?.role === 'CAIXA';

  const getRoleLabel = (role?: string) => {
    if (role === 'ADMIN') return '👑 Administrador';
    if (role === 'GERENTE') return '👔 Gerente';
    return '🛒 Operador de Caixa';
  };

  return (
    <header className="h-16 glass-panel z-20 flex items-center justify-between px-6 sticky top-0 shrink-0 border-b border-border bg-card/95 backdrop-blur-md">
      {/* Logotipo da Loja & Nome */}
      <div className="flex items-center space-x-3">
        {storeSettings.logo ? (
          <img src={storeSettings.logo} alt="Logo" className="w-9 h-9 rounded-xl object-cover border border-border shadow-sm" />
        ) : (
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/20">
            <ShoppingCart className="w-5 h-5 text-primary-foreground" />
          </div>
        )}
        <span className="font-extrabold text-lg tracking-tight line-clamp-1">{storeSettings.name}</span>
      </div>

      {/* Navigation Links baseados estritamente nos privilégios reais do usuário */}
      <nav className="flex space-x-1">
        {!isCaixa && (
          <>
            <NavLink
              to="/erp/dashboard"
              className={({ isActive }) => cn(
                "px-3 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors flex items-center space-x-2",
                isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/erp/products"
              className={({ isActive }) => cn(
                "px-3 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors flex items-center space-x-2",
                isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Package className="w-4 h-4" />
              <span>Estoque & Vencidos</span>
            </NavLink>
          </>
        )}

        {isAdminOrGerente && (
          <>
            <NavLink
              to="/erp/hr"
              className={({ isActive }) => cn(
                "px-3 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors flex items-center space-x-2",
                isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Users className="w-4 h-4" />
              <span>RH & Folha</span>
            </NavLink>

            <NavLink
              to="/erp/expenses"
              className={({ isActive }) => cn(
                "px-3 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors flex items-center space-x-2",
                isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <DollarSign className="w-4 h-4" />
              <span>Despesas</span>
            </NavLink>
          </>
        )}

        {!isCaixa && (
          <NavLink
            to="/erp/accountant"
            className={({ isActive }) => cn(
              "px-3 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors flex items-center space-x-2",
              isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Contador</span>
          </NavLink>
        )}

        {isAdminOrGerente && (
          <NavLink
            to="/erp/offers"
            className={({ isActive }) => cn(
              "px-3 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors flex items-center space-x-2",
              isActive ? "bg-amber-500 text-white shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span>✨</span>
            <span>Ofertas</span>
          </NavLink>
        )}

        {isAdminOrGerente && (
          <NavLink
            to="/erp/cash-registers"
            className={({ isActive }) => cn(
              "px-3 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors flex items-center space-x-2",
              isActive ? "bg-emerald-600 text-white shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Lock className="w-4 h-4" />
            <span>Caixas</span>
          </NavLink>
        )}

        {isAdmin && (
          <NavLink
            to="/erp/settings"
            className={({ isActive }) => cn(
              "px-3 py-2 rounded-lg font-medium text-xs md:text-sm transition-colors flex items-center space-x-2",
              isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <SettingsIcon className="w-4 h-4" />
            <span>Configurações</span>
          </NavLink>
        )}
      </nav>

      {/* User Info & Theme Toggle */}
      <div className="flex items-center space-x-3">
        {currentUser && (
          <div className="flex items-center space-x-2 bg-muted/60 px-3 py-1.5 rounded-xl border border-border text-xs">
            <UserCheck className="w-4 h-4 text-primary" />
            <div className="flex flex-col">
              <span className="font-bold leading-tight">{currentUser.name}</span>
              <span className="text-[10px] text-muted-foreground font-semibold">{getRoleLabel(currentUser.role)}</span>
            </div>
          </div>
        )}

        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground border border-transparent hover:border-border"
          title="Alternar Tema Dark/Light"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          onClick={() => { setCurrentUser(null); navigate('/login'); }}
          className="p-2 rounded-xl text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/20 transition-all"
          title="Trocar Usuário / Sair"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
