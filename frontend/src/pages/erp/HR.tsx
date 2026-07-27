import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Users, UserPlus, Calculator, Printer, DollarSign, FileText } from 'lucide-react';

export default function HR() {
  const { employees, payrolls, addEmployee, calculatePayroll } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('2026-07');
  const [selectedPayroll, setSelectedPayroll] = useState<any>(null);

  const [newEmployee, setNewEmployee] = useState({
    name: '',
    cpf: '',
    role: 'Operador(a) de Caixa',
    salary: 1650.00,
    admissionDate: new Date().toISOString().substring(0, 10),
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmployee.name || !newEmployee.cpf) return;
    addEmployee({
      ...newEmployee,
      salary: Number(newEmployee.salary),
    });
    setShowAddModal(false);
    setNewEmployee({ name: '', cpf: '', role: 'Operador(a) de Caixa', salary: 1650.00, admissionDate: new Date().toISOString().substring(0, 10) });
  };

  const handleCalculateAll = () => {
    employees.forEach(emp => {
      calculatePayroll(emp.id, selectedMonth);
    });
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-muted/20">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Recursos Humanos & Folha</h1>
          <p className="text-muted-foreground">Gestão de colaboradores, cálculo de deduções (INSS/IRRF) e holerites.</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleCalculateAll}
            className="px-4 py-2.5 bg-emerald-600 text-white font-semibold rounded-xl text-sm hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-sm"
          >
            <Calculator className="w-4 h-4" /> Calcular Folha ({selectedMonth})
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl text-sm hover:bg-primary-600 transition-all shadow-md shadow-primary/20 flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" /> Novo Colaborador
          </button>
        </div>
      </div>

      {/* Grid de Funcionários */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl shadow-sm overflow-hidden p-6">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" /> Quadro de Funcionários ({employees.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground uppercase text-xs border-b border-border">
                <tr>
                  <th className="p-3">Nome / CPF</th>
                  <th className="p-3">Cargo</th>
                  <th className="p-3">Salário Base</th>
                  <th className="p-3">Admissão</th>
                  <th className="p-3">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-muted/40 transition-colors">
                    <td className="p-3 font-medium">
                      <div>{emp.name}</div>
                      <div className="text-xs text-muted-foreground">CPF: {emp.cpf}</div>
                    </td>
                    <td className="p-3 font-semibold text-primary">{emp.role}</td>
                    <td className="p-3 font-bold text-emerald-600">R$ {emp.salary.toFixed(2)}</td>
                    <td className="p-3 text-xs text-muted-foreground">{emp.admissionDate}</td>
                    <td className="p-3">
                      <button
                        onClick={() => calculatePayroll(emp.id, selectedMonth)}
                        className="px-3 py-1 bg-muted hover:bg-primary hover:text-primary-foreground rounded-lg text-xs font-bold transition-all"
                      >
                        Gerar Holerite
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Resumo da Folha Mensal */}
        <div className="bg-card border border-border rounded-2xl shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" /> Resumo da Folha ({selectedMonth})
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between p-3 bg-muted/40 rounded-xl">
                <span>Total Salários Brutos:</span>
                <span className="font-bold">R$ {employees.reduce((acc, e) => acc + e.salary, 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between p-3 bg-muted/40 rounded-xl text-destructive">
                <span>Retenção INSS Estimada:</span>
                <span className="font-bold">- R$ {(employees.reduce((acc, e) => acc + e.salary, 0) * 0.09).toFixed(2)}</span>
              </div>
              <div className="flex justify-between p-3 bg-muted/40 rounded-xl text-blue-600">
                <span>Depósito FGTS (8%):</span>
                <span className="font-bold">R$ {(employees.reduce((acc, e) => acc + e.salary, 0) * 0.08).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <label className="text-xs font-bold text-muted-foreground uppercase mb-2 block">Mês de Referência</label>
            <input
              type="month"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-input bg-muted/30 text-sm font-bold"
            />
          </div>
        </div>
      </div>

      {/* Histórico de Holerites */}
      <div className="bg-card border border-border rounded-2xl shadow-sm p-6">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" /> Holerites Emitidos
        </h3>
        {payrolls.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum holerite calculado para este mês ainda.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {payrolls.map(p => (
              <div key={p.id} className="p-4 bg-muted/30 rounded-xl border border-border space-y-2 relative">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold">{p.employeeName}</h4>
                    <span className="text-xs text-muted-foreground">Mês: {p.referenceMonth}</span>
                  </div>
                  <button onClick={() => setSelectedPayroll(p)} className="p-2 text-primary hover:bg-primary/10 rounded-lg">
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-xs space-y-1 pt-2 border-t border-border">
                  <div className="flex justify-between"><span>Bruto:</span><span>R$ {p.grossSalary.toFixed(2)}</span></div>
                  <div className="flex justify-between text-destructive"><span>INSS:</span><span>- R$ {p.inss.toFixed(2)}</span></div>
                  <div className="flex justify-between text-destructive"><span>IRRF:</span><span>- R$ {p.irrf.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold text-emerald-600 pt-1 border-t border-border/50 text-sm">
                    <span>Líquido:</span><span>R$ {p.netSalary.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL: NOVO COLABORADOR */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold">Cadastrar Novo Colaborador</h2>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-sm">
              <div>
                <label className="font-medium">Nome Completo</label>
                <input type="text" required value={newEmployee.name} onChange={e => setNewEmployee({...newEmployee, name: e.target.value})} className="w-full p-2.5 rounded-lg border border-input bg-muted/30" />
              </div>
              <div>
                <label className="font-medium">CPF</label>
                <input type="text" required value={newEmployee.cpf} onChange={e => setNewEmployee({...newEmployee, cpf: e.target.value})} className="w-full p-2.5 rounded-lg border border-input bg-muted/30" placeholder="000.000.000-00" />
              </div>
              <div>
                <label className="font-medium">Cargo</label>
                <input type="text" required value={newEmployee.role} onChange={e => setNewEmployee({...newEmployee, role: e.target.value})} className="w-full p-2.5 rounded-lg border border-input bg-muted/30" />
              </div>
              <div>
                <label className="font-medium">Salário Base (R$)</label>
                <input type="number" step="0.01" required value={newEmployee.salary} onChange={e => setNewEmployee({...newEmployee, salary: parseFloat(e.target.value)})} className="w-full p-2.5 rounded-lg border border-input bg-muted/30" />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border border-border rounded-xl">Cancelar</button>
                <button type="submit" className="px-5 py-2 bg-primary text-primary-foreground font-bold rounded-xl">Salvar Colaborador</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: HOLERITE IMPRESSO */}
      {selectedPayroll && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white text-black rounded-2xl max-w-lg w-full p-8 shadow-2xl space-y-6 font-mono text-sm">
            <div className="border-b-2 border-black pb-4 text-center">
              <h2 className="text-xl font-bold uppercase">RECIBO DE PAGAMENTO DE SALÁRIO</h2>
              <p className="text-xs">MERCEARIA & MERCADO MODELO LTDA - CNPJ 12.345.678/0001-90</p>
            </div>

            <div className="space-y-1 text-xs">
              <p><strong>Funcionário:</strong> {selectedPayroll.employeeName}</p>
              <p><strong>Referência:</strong> {selectedPayroll.referenceMonth}</p>
            </div>

            <table className="w-full border-collapse border border-black text-xs">
              <thead>
                <tr className="bg-gray-200 border-b border-black">
                  <th className="p-2 text-left border-r border-black">Descrição</th>
                  <th className="p-2 text-right border-r border-black">Proventos</th>
                  <th className="p-2 text-right">Descontos</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-300">
                  <td className="p-2 border-r border-black">Salário Base</td>
                  <td className="p-2 text-right border-r border-black">R$ {selectedPayroll.grossSalary.toFixed(2)}</td>
                  <td className="p-2 text-right">-</td>
                </tr>
                <tr className="border-b border-gray-300">
                  <td className="p-2 border-r border-black">INSS (Previdência)</td>
                  <td className="p-2 text-right border-r border-black">-</td>
                  <td className="p-2 text-right">R$ {selectedPayroll.inss.toFixed(2)}</td>
                </tr>
                {selectedPayroll.irrf > 0 && (
                  <tr className="border-b border-gray-300">
                    <td className="p-2 border-r border-black">IRRF (Imposto Renda)</td>
                    <td className="p-2 text-right border-r border-black">-</td>
                    <td className="p-2 text-right">R$ {selectedPayroll.irrf.toFixed(2)}</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="flex justify-between items-center font-bold text-base border-t-2 border-black pt-3">
              <span>SALÁRIO LÍQUIDO A RECEBER:</span>
              <span className="text-lg">R$ {selectedPayroll.netSalary.toFixed(2)}</span>
            </div>

            <div className="flex justify-between gap-3 pt-4 font-sans text-sm">
              <button onClick={() => setSelectedPayroll(null)} className="flex-1 py-2 border border-gray-400 rounded-xl">Fechar</button>
              <button onClick={() => window.print()} className="flex-1 py-2 bg-black text-white font-bold rounded-xl flex justify-center items-center gap-2">
                <Printer className="w-4 h-4" /> Imprimir Holerite
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
