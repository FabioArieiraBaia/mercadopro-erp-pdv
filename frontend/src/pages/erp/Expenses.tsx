import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { DollarSign, PlusCircle, CheckCircle, Clock, Trash2, AlertTriangle, RefreshCw, BellRing } from 'lucide-react';

export default function Expenses() {
  const { expenses, addExpense, deleteExpense, payExpense } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);

  const [newExpense, setNewExpense] = useState({
    description: '',
    category: 'Utilidades',
    amount: 0,
    dueDate: new Date().toISOString().substring(0, 10),
    status: 'PENDENTE' as 'PAGO' | 'PENDENTE',
    isRecurring: true,
  });

  const todayStr = new Date().toISOString().substring(0, 10);
  const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10);

  // Despesas pendentes vencidas ou prestes a vencer (Lembretes)
  const urgentReminders = expenses.filter(e =>
    e.status === 'PENDENTE' && e.dueDate <= threeDaysFromNow
  );

  const totalPaid = expenses.filter(e => e.status === 'PAGO').reduce((acc, e) => acc + e.amount, 0);
  const totalPending = expenses.filter(e => e.status === 'PENDENTE').reduce((acc, e) => acc + e.amount, 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.description || !newExpense.amount) return;

    addExpense({
      ...newExpense,
      amount: Number(newExpense.amount),
    });

    setShowAddModal(false);
    setNewExpense({
      description: '',
      category: 'Utilidades',
      amount: 0,
      dueDate: new Date().toISOString().substring(0, 10),
      status: 'PENDENTE',
      isRecurring: true,
    });
  };

  const getDueDateBadge = (dueDate: string, status: 'PAGO' | 'PENDENTE') => {
    if (status === 'PAGO') {
      return <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-600 rounded-full text-xs font-bold">PAGO</span>;
    }
    if (dueDate < todayStr) {
      return <span className="px-2.5 py-1 bg-destructive/20 text-destructive rounded-full text-xs font-bold flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> VENCIDO!</span>;
    }
    if (dueDate === todayStr) {
      return <span className="px-2.5 py-1 bg-amber-500/20 text-amber-600 rounded-full text-xs font-bold flex items-center gap-1"><Clock className="w-3 h-3" /> VENCE HOJE!</span>;
    }
    return <span className="px-2.5 py-1 bg-muted text-foreground rounded-full text-xs font-semibold">VENCE EM {dueDate}</span>;
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-muted/20">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Despesas & Lembretes Mensais</h1>
          <p className="text-muted-foreground">Controle de contas a pagar, recorrência mensal (luz, água, aluguel, fornecedores) e notificações de vencimento.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-sm hover:bg-primary-600 transition-all shadow-md shadow-primary/20 flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" /> Nova Despesa
        </button>
      </div>

      {/* Banner de Lembrete de Pagamento Mensal */}
      {urgentReminders.length > 0 && (
        <div className="mb-8 p-5 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/20 text-amber-600 rounded-xl">
              <BellRing className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-base">Lembrete Mensal de Pagamentos ({urgentReminders.length} pendentes)</h3>
              <p className="text-xs opacity-90">
                Você possui contas como <strong className="underline">{urgentReminders.map(e => e.description).join(', ')}</strong> com vencimento próximo ou vencidas!
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold uppercase bg-amber-500 text-white px-3 py-1.5 rounded-lg shadow-sm">
            Ação Requerida
          </span>
        </div>
      )}

      {/* Cards Financeiros */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Total de Lançamentos</h3>
          <p className="text-3xl font-black">R$ {(totalPaid + totalPending).toFixed(2)}</p>
          <span className="text-xs text-muted-foreground">{expenses.length} despesas cadastradas</span>
        </div>
        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm">
          <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-1">
            <CheckCircle className="w-4 h-4" /> Total Pago
          </h3>
          <p className="text-3xl font-black text-emerald-600">R$ {totalPaid.toFixed(2)}</p>
        </div>
        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm">
          <h3 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Clock className="w-4 h-4" /> Contas Pendentes
          </h3>
          <p className="text-3xl font-black text-amber-600">R$ {totalPending.toFixed(2)}</p>
        </div>
      </div>

      {/* Tabela de Despesas */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/40 font-bold flex justify-between items-center">
          <span className="flex items-center gap-2"><DollarSign className="w-5 h-5 text-primary" /> Lista de Despesas & Contas Recorrentes</span>
          <span className="text-xs font-normal text-muted-foreground">Exclusão e marcação de pagamento disponíveis</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-muted-foreground uppercase text-xs border-b border-border">
              <tr>
                <th className="p-4">Descrição</th>
                <th className="p-4">Categoria / Recorrência</th>
                <th className="p-4">Vencimento</th>
                <th className="p-4">Valor (R$)</th>
                <th className="p-4">Status Vencimento</th>
                <th className="p-4">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {expenses.map(e => (
                <tr key={e.id} className="hover:bg-muted/40 transition-colors">
                  <td className="p-4 font-bold">
                    <div>{e.description}</div>
                  </td>
                  <td className="p-4 text-xs font-semibold">
                    <div className="text-muted-foreground">{e.category}</div>
                    {e.isRecurring && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-blue-600 bg-blue-500/10 px-2 py-0.5 rounded mt-0.5">
                        <RefreshCw className="w-3 h-3" /> RECORRENTE MENSAL
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-xs font-mono font-bold">{e.dueDate}</td>
                  <td className="p-4 font-bold text-destructive">R$ {e.amount.toFixed(2)}</td>
                  <td className="p-4">
                    {getDueDateBadge(e.dueDate, e.status)}
                  </td>
                  <td className="p-4 flex items-center gap-2">
                    {e.status === 'PENDENTE' && (
                      <button
                        onClick={() => payExpense(e.id)}
                        className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm"
                      >
                        Pagar
                      </button>
                    )}
                    <button
                      onClick={() => deleteExpense(e.id)}
                      className="p-1.5 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                      title="Excluir despesa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: NOVA DESPESA COM RECORRÊNCIA */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold">Lançar Nova Despesa</h2>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-sm">
              <div>
                <label className="font-medium">Descrição da Despesa</label>
                <input
                  type="text"
                  required
                  value={newExpense.description}
                  onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                  className="w-full p-2.5 rounded-lg border border-input bg-muted/30"
                  placeholder="Ex: Conta de Energia Elétrica (Enel)"
                />
              </div>

              <div>
                <label className="font-medium">Categoria</label>
                <select
                  value={newExpense.category}
                  onChange={e => setNewExpense({...newExpense, category: e.target.value})}
                  className="w-full p-2.5 rounded-lg border border-input bg-muted/30"
                >
                  <option value="Utilidades">Utilidades (Luz, Água, Internet)</option>
                  <option value="Instalações">Instalações (Aluguel, Manutenção)</option>
                  <option value="Fornecedores">Fornecedores / Mercadorias</option>
                  <option value="Folha de Pagamento">Salários / Encargos</option>
                  <option value="Impostos">Impostos / Taxas</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-medium">Valor (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newExpense.amount}
                    onChange={e => setNewExpense({...newExpense, amount: parseFloat(e.target.value)})}
                    className="w-full p-2.5 rounded-lg border border-input bg-muted/30"
                  />
                </div>
                <div>
                  <label className="font-medium">Data Vencimento</label>
                  <input
                    type="date"
                    required
                    value={newExpense.dueDate}
                    onChange={e => setNewExpense({...newExpense, dueDate: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-input bg-muted/30"
                  />
                </div>
              </div>

              <div className="p-3 bg-muted/50 rounded-xl border border-border flex items-center space-x-3 mt-2">
                <input
                  type="checkbox"
                  id="isRecurring"
                  checked={newExpense.isRecurring}
                  onChange={e => setNewExpense({...newExpense, isRecurring: e.target.checked})}
                  className="w-4 h-4 text-primary rounded focus:ring-primary"
                />
                <label htmlFor="isRecurring" className="text-xs font-semibold cursor-pointer">
                  🔄 Despesa Recorrente Mensal (Conta recorrente como Luz, Aluguel, Salários, Internet)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border border-border rounded-xl">Cancelar</button>
                <button type="submit" className="px-5 py-2 bg-primary text-primary-foreground font-bold rounded-xl">Salvar Despesa</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
