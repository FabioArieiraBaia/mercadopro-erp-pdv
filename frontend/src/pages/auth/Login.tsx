import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type User } from '../../store/useStore';
import { ShoppingCart, ShieldCheck, UserCheck, Lock, LogIn, Store, ChevronRight } from 'lucide-react';

export default function Login() {
  const { users, setCurrentUser, storeSettings } = useStore();
  const navigate = useNavigate();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [errorMsg, setErrorMsg] = useState('');

  const handleQuickLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'CAIXA') {
      navigate('/pdv');
    } else {
      navigate('/erp/dashboard');
    }
  };

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (found) {
      setCurrentUser(found);
      if (found.role === 'CAIXA') {
        navigate('/pdv');
      } else {
        navigate('/erp/dashboard');
      }
    } else {
      setErrorMsg('Usuário ou senha incorretos! Tente admin, gerente ou caixa.');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Background Decorativo Neon Suave */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 z-10">
        {/* Painel Esquerdo: Cards de Seleção de Perfil */}
        <div className="bg-card border border-border p-8 rounded-3xl shadow-2xl flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center space-x-3 mb-6">
              {storeSettings.logo ? (
                <img src={storeSettings.logo} alt="Logo" className="w-12 h-12 rounded-xl object-cover border border-border" />
              ) : (
                <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
                  <ShoppingCart className="w-6 h-6 text-primary-foreground" />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-black tracking-tight">{storeSettings.name}</h1>
                <p className="text-xs text-muted-foreground font-semibold">Sistema PDV + ERP de Gestão</p>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-sm font-black uppercase tracking-wider text-primary flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" /> Seleção Direta de Perfil
              </h2>
              <p className="text-xs text-muted-foreground">Clique no perfil desejado para acessar o sistema:</p>
            </div>
          </div>

          <div className="space-y-3">
            {users.map((u) => {
              const getRoleBadge = (role: string) => {
                if (role === 'ADMIN') return { title: 'Administrador', desc: 'Acesso total a relatórios, RH e configurações', bg: 'bg-primary/10 border-primary/30 text-primary' };
                if (role === 'GERENTE') return { title: 'Gerente de Loja', desc: 'Gestão de estoque, caixa e operações', bg: 'bg-purple-500/10 border-purple-500/30 text-purple-600' };
                return { title: 'Operadora de Caixa', desc: 'Frente de caixa e vendas PDV', bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600' };
              };
              const roleInfo = getRoleBadge(u.role);

              return (
                <div
                  key={u.id}
                  onClick={() => handleQuickLogin(u)}
                  className="p-4 bg-muted/40 hover:bg-muted border border-border rounded-2xl cursor-pointer transition-all duration-200 group flex items-center justify-between shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2.5 rounded-xl border font-bold ${roleInfo.bg}`}>
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-foreground flex items-center gap-2">
                        {u.name}
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-card border border-border">@{u.username}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{roleInfo.desc}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-border text-center">
            <span className="text-xs text-muted-foreground font-mono">MercadoPro • Autenticação Segura</span>
          </div>
        </div>

        {/* Painel Direito: Formulário Tradicional de Login */}
        <div className="bg-card border border-border p-8 rounded-3xl shadow-2xl flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight mb-2">Entrar com Usuário</h2>
            <p className="text-xs text-muted-foreground">Informe suas credenciais registradas no sistema.</p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-xs font-bold rounded-xl">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleFormLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">Usuário</label>
              <div className="relative">
                <LogIn className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Informe o usuário"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary text-sm font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary text-sm font-semibold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-primary text-primary-foreground font-extrabold text-base rounded-2xl shadow-xl hover:bg-primary-600 transition-all flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5" /> ENTRAR NO SISTEMA
            </button>
          </form>

          <div className="p-4 bg-muted/30 rounded-2xl border border-border text-xs space-y-1 text-muted-foreground">
            <p className="font-bold text-foreground">Perfis de Acesso do Sistema:</p>
            <p>• Admin: <code>admin</code></p>
            <p>• Gerente: <code>gerente</code></p>
            <p>• Caixa: <code>caixa</code></p>
          </div>
        </div>
      </div>
    </div>
  );
}
