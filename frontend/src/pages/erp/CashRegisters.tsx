import { useState } from 'react';
import { useStore, type RegisterTerminal } from '../../store/useStore';
import { ShieldCheck, Lock, Search, Banknote, CreditCard, QrCode, Plus, Trash2, Key, Monitor, Check, X, ArrowDownRight, ArrowUpRight, AlertTriangle } from 'lucide-react';

const DESTINATION_ACCOUNTS = [
  'Recolhimento Cofre Central',
  'Depósito Bancário',
  'Pagamento de Fornecedores',
  'Despesas Operacionais / Frete',
  'Suprimento / Troco Extra',
  'Outras Contas',
];

export default function CashRegisters() {
  const { registerTerminals, addRegisterTerminal, deleteRegisterTerminal, activeCashSession, addCashMovement, cashMovementLogs, currentUser } = useStore();
  const [selectedTerminalFilter, setSelectedTerminalFilter] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [searchFilter, setSearchFilter] = useState<string>('');
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTerminal, setNewTerminal] = useState<Omit<RegisterTerminal, 'isPaired'>>({
    id: `Caixa 0${registerTerminals.length + 1}`,
    name: `Caixa 0${registerTerminals.length + 1} - Nova Frente`,
    password: `cx10${registerTerminals.length + 1}`,
    location: 'Frente de Loja',
    status: 'ACTIVE',
  });

  // Estado do Modal de Sangria / Suprimento ao Clicar no Card do Caixa
  const [showSangriaModal, setShowSangriaModal] = useState(false);
  const [selectedTerminalForSangria, setSelectedTerminalForSangria] = useState<string>('Caixa 01');
  const [sangriaType, setSangriaType] = useState<'WITHDRAWAL' | 'ADDITION'>('WITHDRAWAL');
  const [sangriaAmount, setSangriaAmount] = useState<string>('100.00');
  const [sangriaAccount, setSangriaAccount] = useState<string>('Recolhimento Cofre Central');
  const [sangriaReason, setSangriaReason] = useState<string>('Sangria periódica de gaveta');
  const [sangriaPasswordInput, setSangriaPasswordInput] = useState<string>('');
  const [sangriaError, setSangriaError] = useState<string>('');

  const isAdmin = currentUser?.role === 'ADMIN';
  const isAdminOrGerente = currentUser?.role === 'ADMIN' || currentUser?.role === 'GERENTE';

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerminal.id || !newTerminal.password) return;

    addRegisterTerminal(newTerminal);
    setShowAddModal(false);
    setNewTerminal({
      id: `Caixa 0${registerTerminals.length + 2}`,
      name: `Caixa 0${registerTerminals.length + 2} - Nova Frente`,
      password: `cx10${registerTerminals.length + 2}`,
      location: 'Frente de Loja',
      status: 'ACTIVE',
    });
  };

  const handleSangriaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSangriaError('');

    if (!isAdminOrGerente) {
      setSangriaError('Apenas Administradores e Gerentes podem autorizar retiradas de caixa.');
      return;
    }

    const amount = parseFloat(sangriaAmount);
    if (isNaN(amount) || amount <= 0) {
      setSangriaError('Digite um valor numérico válido maior que zero.');
      return;
    }

    const cleanPass = sangriaPasswordInput.trim();
    const isPassValid = cleanPass === 'admin123' || cleanPass === 'gerente123' || cleanPass === '001' || cleanPass === '002' || cleanPass === currentUser?.code || isAdmin;

    if (!isPassValid) {
      setSangriaError('Senha incorreta! Digite sua senha de Admin/Gerente para confirmar.');
      return;
    }

    const detailsMsg = `${sangriaType === 'WITHDRAWAL' ? 'Sangria (-)' : 'Suprimento (+)'}: ${sangriaReason}`;
    const supervisorName = currentUser?.name || 'Administrador';

    addCashMovement(sangriaType, amount, detailsMsg, sangriaAccount, supervisorName);

    setShowSangriaModal(false);
    setSangriaAmount('100.00');
    setSangriaReason('Sangria periódica de gaveta');
    setSangriaPasswordInput('');
  };

  const filteredLogs = cashMovementLogs.filter(log => {
    const matchesTerminal = selectedTerminalFilter === 'ALL' || log.cashRegisterId === selectedTerminalFilter;
    const matchesType = selectedType === 'ALL' || log.type === selectedType;
    const matchesSearch = searchFilter === '' ||
      log.operatorName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      log.details.toLowerCase().includes(searchFilter.toLowerCase()) ||
      log.cashRegisterId.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (log.destinationAccount && log.destinationAccount.toLowerCase().includes(searchFilter.toLowerCase()));
    return matchesTerminal && matchesType && matchesSearch;
  });

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-muted/20 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Lock className="w-8 h-8 text-primary" />
            Gestão de Terminais & Auditoria de Caixas
          </h1>
          <p className="text-muted-foreground mt-1">
            Clique em qualquer card de caixa para fazer sangria (-), suprimento (+), registrar a conta de destino e auditar o responsável.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 bg-primary text-primary-foreground font-black text-xs rounded-xl shadow-lg hover:bg-primary-600 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> ADICIONAR NOVO CAIXA
            </button>
          )}
          <span className="px-3 py-2 bg-emerald-500/10 text-emerald-600 font-bold text-xs rounded-xl border border-emerald-500/30 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            MONITORAMENTO AO VIVO
          </span>
        </div>
      </div>

      {/* ═══ TERMINAIS DE CAIXA EM OPERAÇÃO (CLIQUE NO CARD PARA FAZER SANGRIA) ═══ */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
            <Monitor className="w-5 h-5 text-primary" /> Terminais Registrados no Sistema ({registerTerminals.length})
          </h2>
          <span className="text-xs text-muted-foreground font-semibold">
            💡 Clique no card do caixa ativo para realizar Sangria ou Dar Baixa em Valores
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {registerTerminals.map(terminal => {
            const isActiveSession = activeCashSession?.cashRegisterId === terminal.id;
            const totalGeralSession = activeCashSession ? (activeCashSession.initialFloat + activeCashSession.totalSales + activeCashSession.additions - activeCashSession.withdrawals) : 0;

            return (
              <div
                key={terminal.id}
                onClick={() => {
                  if (isActiveSession && isAdminOrGerente) {
                    setSelectedTerminalForSangria(terminal.id);
                    setShowSangriaModal(true);
                  }
                }}
                className={`p-6 rounded-2xl border shadow-sm flex flex-col justify-between space-y-4 transition-all relative cursor-pointer group ${isActiveSession ? 'bg-card border-primary/50 ring-2 ring-primary/20 hover:border-primary hover:shadow-xl' : 'bg-card border-border opacity-80'}`}
              >
                {/* Cabeçalho do Card */}
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${isActiveSession ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                      <h3 className="font-extrabold text-base text-foreground group-hover:text-primary transition-colors">{terminal.name}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {isActiveSession ? `Operador: ${activeCashSession.operatorName}` : `Local: ${terminal.location}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-md border ${isActiveSession ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' : 'bg-muted text-muted-foreground border-border'}`}>
                      {isActiveSession ? 'EM OPERAÇÃO' : 'FECHADO'}
                    </span>

                    {isAdmin && registerTerminals.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteRegisterTerminal(terminal.id);
                        }}
                        className="p-1 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        title="Remover Terminal de Caixa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Dados da Sessão / Botão de Sangria */}
                {isActiveSession ? (
                  <div className="space-y-2 text-xs font-mono bg-muted/40 p-3.5 rounded-xl border border-border">
                    <div className="flex justify-between"><span className="text-muted-foreground">Fundo Inicial:</span><span className="font-bold">R$ {activeCashSession.initialFloat.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Vendas Dinheiro:</span><span className="text-emerald-500 font-bold">+ R$ {activeCashSession.totalSalesCash.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Vendas Cartão:</span><span className="text-blue-500 font-bold">+ R$ {activeCashSession.totalSalesCard.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Vendas PIX:</span><span className="text-teal-500 font-bold">+ R$ {activeCashSession.totalSalesPix.toFixed(2)}</span></div>
                    {activeCashSession.withdrawals > 0 && (
                      <div className="flex justify-between text-destructive"><span className="font-bold">Sangrias/Retiradas (-):</span><span className="font-black">- R$ {activeCashSession.withdrawals.toFixed(2)}</span></div>
                    )}
                    <div className="w-full h-px bg-border my-1"></div>
                    <div className="flex justify-between font-bold text-emerald-600">
                      <span>SALDO DINHEIRO EM GAVETA:</span>
                      <span>R$ {activeCashSession.expectedCash.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-black text-sm text-primary pt-1 border-t border-border/50">
                      <span>TOTAL GERAL ACUMULADO:</span>
                      <span>R$ {totalGeralSession.toFixed(2)}</span>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTerminalForSangria(terminal.id);
                          setShowSangriaModal(true);
                        }}
                        className="w-full py-2 bg-destructive/10 hover:bg-destructive text-destructive hover:text-white font-black text-xs rounded-lg border border-destructive/30 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <ArrowDownRight className="w-4 h-4" /> FAZER SANGRIA / RETIRADA NO CAIXA
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-muted/20 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center text-muted-foreground">
                      <span>Senha de Vinculação:</span>
                      <span className="font-mono font-bold px-2 py-0.5 bg-black/60 text-amber-400 rounded-md border border-amber-500/30 flex items-center gap-1">
                        <Key className="w-3 h-3 text-amber-400" /> {terminal.password}
                      </span>
                    </div>
                    <div className="text-center text-muted-foreground text-[11px] pt-1">
                      Caixa fechado. Aguardando login do operador.
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══ AUDITORIA DE MOVIMENTAÇÕES EM TEMPO REAL ═══ */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-500" /> Trilha de Auditoria de Movimentações & Sangrias (Logs ao Vivo)
            </h2>
            <p className="text-xs text-muted-foreground">Registros cronológicos gravados com Data, Hora, Operador, Terminal, Conta Destino e Quem Autorizou</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedTerminalFilter}
              onChange={(e) => setSelectedTerminalFilter(e.target.value)}
              className="px-3 py-1.5 bg-muted/50 border border-border rounded-xl text-xs font-bold"
            >
              <option value="ALL">Todos os Caixas</option>
              {registerTerminals.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-1.5 bg-muted/50 border border-border rounded-xl text-xs font-bold"
            >
              <option value="ALL">Todas as Operações</option>
              <option value="SANGRIA">Sangria (- Retirada)</option>
              <option value="SUPRIMENTO">Suprimento (+ Entrada)</option>
              <option value="ABERTURA">Abertura de Caixa</option>
              <option value="VENDA_DINHEIRO">Venda em Dinheiro</option>
              <option value="VENDA_CARTAO">Venda em Cartão</option>
              <option value="VENDA_PIX">Venda via PIX</option>
              <option value="FECHAMENTO">Fechamento Auditado</option>
            </select>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Filtrar por conta, detalhes ou responsável..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-muted/50 border border-border rounded-xl text-xs font-medium focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-border bg-muted/40 uppercase font-extrabold text-muted-foreground">
                <th className="p-3">Data & Hora</th>
                <th className="p-3">Terminal</th>
                <th className="p-3">Operador Caixa</th>
                <th className="p-3">Tipo de Operação</th>
                <th className="p-3">Detalhes / Motivo</th>
                <th className="p-3">Conta / Destino</th>
                <th className="p-3">Valor R$</th>
                <th className="p-3">Autorizado Por</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-muted/40 transition-colors">
                  <td className="p-3 text-muted-foreground font-bold">{log.timestamp}</td>
                  <td className="p-3 font-bold text-foreground">{log.cashRegisterId}</td>
                  <td className="p-3 font-semibold">{log.operatorName}</td>
                  <td className="p-3">
                    {log.type === 'ABERTURA' && <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 font-bold rounded">🔓 Abertura</span>}
                    {log.type === 'VENDA_DINHEIRO' && <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 font-black rounded flex items-center gap-1 w-max"><Banknote className="w-3 h-3" /> Venda Dinheiro</span>}
                    {log.type === 'VENDA_CARTAO' && <span className="px-2 py-0.5 bg-blue-500/10 text-blue-500 font-bold rounded flex items-center gap-1 w-max"><CreditCard className="w-3 h-3" /> Venda Cartão</span>}
                    {log.type === 'VENDA_PIX' && <span className="px-2 py-0.5 bg-teal-500/10 text-teal-500 font-bold rounded flex items-center gap-1 w-max"><QrCode className="w-3 h-3" /> Venda PIX</span>}
                    {log.type === 'SANGRIA' && <span className="px-2 py-0.5 bg-destructive/10 text-destructive font-black rounded flex items-center gap-1 w-max"><ArrowDownRight className="w-3 h-3 text-destructive" /> 💸 SANGRIA (-)</span>}
                    {log.type === 'SUPRIMENTO' && <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 font-black rounded flex items-center gap-1 w-max"><ArrowUpRight className="w-3 h-3 text-emerald-600" /> 💵 SUPRIMENTO (+)</span>}
                    {log.type === 'FECHAMENTO' && <span className="px-2 py-0.5 bg-purple-500/10 text-purple-600 font-black rounded">🔒 Fechamento</span>}
                  </td>
                  <td className="p-3 text-muted-foreground font-medium">{log.details}</td>
                  <td className="p-3 font-bold text-amber-500">
                    {log.destinationAccount || (log.type === 'SANGRIA' ? 'Recolhimento Cofre' : '-')}
                  </td>
                  <td className="p-3 font-black text-foreground">R$ {log.amount.toFixed(2)}</td>
                  <td className="p-3">
                    {log.supervisorName ? (
                      <span className="px-2.5 py-0.5 bg-primary/10 text-primary font-bold rounded flex items-center gap-1 w-max border border-primary/20">
                        <ShieldCheck className="w-3.5 h-3.5 text-primary" /> {log.supervisorName}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground italic">
                    Nenhum registro de movimentação encontrado para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ═══ MODAL DE SANGRIA / RETIRADA AO CLICAR NO CARD DO CAIXA ═══ */}
      {showSangriaModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-destructive/50 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <div>
                <h3 className="font-black text-lg tracking-tight flex items-center gap-2 text-destructive">
                  <ArrowDownRight className="w-6 h-6 text-destructive" /> Realizar Sangria / Retirada no Caixa
                </h3>
                <p className="text-xs text-muted-foreground">Terminal: <span className="font-bold text-foreground">{selectedTerminalForSangria}</span></p>
              </div>
              <button onClick={() => setShowSangriaModal(false)} className="p-1.5 hover:bg-muted rounded-xl text-muted-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {sangriaError && (
              <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-xs font-bold rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{sangriaError}</span>
              </div>
            )}

            <form onSubmit={handleSangriaSubmit} className="space-y-4 text-xs font-bold">
              {/* Tipo de Operação */}
              <div>
                <label className="text-muted-foreground block mb-1">Tipo da Movimentação:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSangriaType('WITHDRAWAL')}
                    className={`py-2.5 rounded-xl font-black text-xs border transition-all ${sangriaType === 'WITHDRAWAL' ? 'bg-destructive text-white border-destructive shadow-md' : 'bg-muted text-muted-foreground border-border'}`}
                  >
                    💸 SANGRIA (- RETIRADA)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSangriaType('ADDITION')}
                    className={`py-2.5 rounded-xl font-black text-xs border transition-all ${sangriaType === 'ADDITION' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-muted text-muted-foreground border-border'}`}
                  >
                    💵 SUPRIMENTO (+ ENTRADA)
                  </button>
                </div>
              </div>

              {/* Valor R$ */}
              <div>
                <label className="text-muted-foreground block mb-1">Valor da Operação R$ *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={sangriaAmount}
                  onChange={(e) => setSangriaAmount(e.target.value)}
                  className="w-full p-3 bg-black text-emerald-400 font-mono font-black text-xl border border-emerald-500/50 rounded-xl text-right"
                />
              </div>

              {/* Qual Conta / Destino */}
              <div>
                <label className="text-muted-foreground block mb-1">Qual Conta / Destino dos Valores R$ *</label>
                <select
                  value={sangriaAccount}
                  onChange={(e) => setSangriaAccount(e.target.value)}
                  className="w-full p-3 bg-muted/40 border border-border rounded-xl font-bold text-xs"
                >
                  {DESTINATION_ACCOUNTS.map((acc, idx) => (
                    <option key={idx} value={acc}>{acc}</option>
                  ))}
                </select>
              </div>

              {/* Motivo / Detalhes */}
              <div>
                <label className="text-muted-foreground block mb-1">Descrição / Motivo da Sangria:</label>
                <input
                  type="text"
                  required
                  value={sangriaReason}
                  onChange={(e) => setSangriaReason(e.target.value)}
                  placeholder="Ex: Recolhimento de excesso de gaveta para o cofre"
                  className="w-full p-3 bg-muted/40 border border-border rounded-xl font-bold"
                />
              </div>

              {/* Confirmação por Senha Gerencial */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-amber-600 font-extrabold uppercase">Autorizado Por:</span>
                  <span className="font-bold text-amber-600">{currentUser?.name || 'Fabio (Administrador)'}</span>
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground block mb-0.5">Digite Sua Senha de Admin/Gerente para Salvar:</label>
                  <input
                    type="password"
                    required
                    placeholder="Digite a senha (ex: admin123 ou gerente123)"
                    value={sangriaPasswordInput}
                    onChange={(e) => setSangriaPasswordInput(e.target.value)}
                    className="w-full p-2.5 bg-black text-amber-400 font-mono font-bold text-sm border border-amber-500/50 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSangriaModal(false)}
                  className="flex-1 py-3 border border-border rounded-xl font-bold hover:bg-muted"
                >
                  CANCELAR
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-destructive text-white font-black rounded-xl shadow-lg hover:bg-destructive/90 flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" /> CONFIRMAR SANGRIA & DAR BAIXA
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ MODAL PARA CADASTRAR NOVO TERMINAL DE CAIXA COM SENHA ═══ */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-primary/40 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-black text-lg tracking-tight flex items-center gap-2">
                <Monitor className="w-5 h-5 text-primary" /> Cadastrar Novo Terminal de Caixa
              </h3>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 hover:bg-muted rounded-xl text-muted-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="font-bold text-muted-foreground block mb-1">Identificador do Caixa (ex: Caixa 04)</label>
                <input
                  type="text"
                  required
                  value={newTerminal.id}
                  onChange={(e) => setNewTerminal({ ...newTerminal, id: e.target.value })}
                  className="w-full p-3 bg-muted/40 border border-border rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-muted-foreground block mb-1">Nome Completo do Terminal</label>
                <input
                  type="text"
                  required
                  value={newTerminal.name}
                  onChange={(e) => setNewTerminal({ ...newTerminal, name: e.target.value })}
                  className="w-full p-3 bg-muted/40 border border-border rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-muted-foreground block mb-1">Senha de Segurança / Ativação do Terminal *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: cx104"
                  value={newTerminal.password}
                  onChange={(e) => setNewTerminal({ ...newTerminal, password: e.target.value })}
                  className="w-full p-3 bg-black text-amber-400 font-mono font-bold text-base border border-amber-500/50 rounded-xl"
                />
                <p className="text-[10px] text-muted-foreground mt-1">
                  Esta senha será solicitada na primeira vez que o sistema de caixa for aberto no computador do operador para vincular este terminal.
                </p>
              </div>

              <div>
                <label className="font-bold text-muted-foreground block mb-1">Localização do Caixa na Loja</label>
                <input
                  type="text"
                  value={newTerminal.location}
                  onChange={(e) => setNewTerminal({ ...newTerminal, location: e.target.value })}
                  placeholder="Ex: Saída Lateral / ilha 02"
                  className="w-full p-3 bg-muted/40 border border-border rounded-xl font-bold"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 border border-border rounded-xl font-bold hover:bg-muted"
                >
                  CANCELAR
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-primary text-primary-foreground font-black rounded-xl shadow-lg hover:bg-primary-600 flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" /> CRIAR TERMINAL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
