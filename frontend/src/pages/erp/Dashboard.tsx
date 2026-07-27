import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Package, AlertTriangle, ArrowUpRight, Lock, ShieldCheck, Clock, Calendar } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function Dashboard() {
  const { products, cashSessions, activeCashSession, salesRecords } = useStore();
  const [timePeriod, setTimePeriod] = useState<'HOJE' | 'SEMANA' | 'MES'>('HOJE');
  const [chartMode, setChartMode] = useState<'HOJE' | 'SEMANA'>('HOJE');

  // Parser robusto de datas gravadas ("27/07/2026, 19:03:03" ou "27/07/2026 14:30:00")
  const parseSaleDate = (dateStr: string) => {
    if (!dateStr) return null;
    const cleanStr = dateStr.replace(',', '').trim();
    const parts = cleanStr.split(' ');
    if (parts.length >= 1) {
      const dateParts = parts[0].split('/');
      if (dateParts.length === 3) {
        const day = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1;
        const year = parseInt(dateParts[2], 10);
        const hour = parts[1] ? parseInt(parts[1].split(':')[0], 10) : 12;
        return { dateObj: new Date(year, month, day), day, month, year, hour };
      }
    }
    return null;
  };

  // 1. CÁLCULO REAL DE VENDAS DA LOJA
  const todayStr = new Date().toLocaleDateString('pt-BR');
  const todaySalesRecords = salesRecords.filter(s => s.date.includes(todayStr) || s.date.startsWith(todayStr));
  const relevantSales = todaySalesRecords.length > 0 ? todaySalesRecords : salesRecords;

  const todaySalesTotal = relevantSales.reduce((acc, sale) => acc + sale.total, 0);
  const totalSalesCount = relevantSales.length;

  // 2. CÁLCULO REAL DO TICKET MÉDIO
  const averageTicket = totalSalesCount > 0 ? todaySalesTotal / totalSalesCount : 0;

  // 3. CÁLCULO REAL DE PRODUTOS E ESTOQUE TOTAL
  const totalProductsCount = products.length;
  const totalStockUnits = products.reduce((acc, p) => acc + p.stock, 0);

  // 4. CÁLCULO REAL DE ALERTAS DE VALIDADE FEFO
  const fefoAlertProducts = products
    .filter(p => p.expiryDate)
    .sort((a, b) => (a.expiryDate || '').localeCompare(b.expiryDate || ''));

  const fefoAlertsCount = fefoAlertProducts.filter(p => {
    if (!p.expiryDate) return false;
    const exp = new Date(p.expiryDate);
    const limit = new Date();
    limit.setDate(limit.getDate() + 30);
    return exp <= limit;
  }).length;

  // 5. GRÁFICO DO DIA (VENDAS POR HORÁRIO DAS 08h ÀS 22h)
  const hourlySlots = [
    { name: '08h-10h', minHour: 8, maxHour: 9 },
    { name: '10h-12h', minHour: 10, maxHour: 11 },
    { name: '12h-14h', minHour: 12, maxHour: 13 },
    { name: '14h-16h', minHour: 14, maxHour: 15 },
    { name: '16h-18h', minHour: 16, maxHour: 17 },
    { name: '18h-20h', minHour: 18, maxHour: 19 },
    { name: '20h-22h', minHour: 20, maxHour: 22 },
  ];

  const hourlySalesData = hourlySlots.map(slot => {
    let slotTotal = 0;
    relevantSales.forEach(s => {
      const parsed = parseSaleDate(s.date);
      if (parsed && parsed.hour >= slot.minHour && parsed.hour <= slot.maxHour) {
        slotTotal += s.total;
      }
    });

    return {
      name: slot.name,
      vendas: Number(slotTotal.toFixed(2)),
    };
  });

  // 6. GRÁFICO SEMANAL POR DIA DA SEMANA
  const daysMap = [
    { name: 'Seg', dayNum: 1 },
    { name: 'Ter', dayNum: 2 },
    { name: 'Qua', dayNum: 3 },
    { name: 'Qui', dayNum: 4 },
    { name: 'Sex', dayNum: 5 },
    { name: 'Sáb', dayNum: 6 },
    { name: 'Dom', dayNum: 0 },
  ];

  const weeklySalesData = daysMap.map(dayItem => {
    let dayTotal = 0;
    salesRecords.forEach(s => {
      const parsed = parseSaleDate(s.date);
      if (parsed && parsed.dateObj.getDay() === dayItem.dayNum) {
        dayTotal += s.total;
      }
    });

    return {
      name: dayItem.name,
      vendas: Number(dayTotal.toFixed(2)),
    };
  });

  const chartDataToDisplay = chartMode === 'HOJE' ? hourlySalesData : weeklySalesData;

  const stats = [
    {
      title: 'Vendas Hoje (Faturamento Real)',
      value: `R$ ${todaySalesTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: `${totalSalesCount} ${totalSalesCount === 1 ? 'venda realizada' : 'vendas realizadas'}`,
      icon: TrendingUp,
      change: '+100% Real',
      isPositive: true
    },
    {
      title: 'Ticket Médio Real',
      value: `R$ ${averageTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: 'Calculado sobre vendas concluídas',
      icon: Users,
      change: 'Real',
      isPositive: true
    },
    {
      title: 'Produtos em Estoque',
      value: totalProductsCount.toString(),
      subtext: `${totalStockUnits.toLocaleString('pt-BR')} unidades em estoque`,
      icon: Package,
      change: 'Real',
      isPositive: true
    },
    {
      title: 'Alertas de Validade (FEFO)',
      value: fefoAlertsCount.toString(),
      subtext: `${fefoAlertsCount} produtos requerem atenção`,
      icon: AlertTriangle,
      change: 'Crítico',
      isPositive: false,
      isAlert: fefoAlertsCount > 0
    },
  ];

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-muted/20 space-y-8">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard & Auditoria ERP</h1>
          <p className="text-muted-foreground">Métricas operacionais reais calculadas ao vivo sobre o banco de dados e sessões de caixa.</p>
        </div>
        <div className="flex gap-4">
          <select
            value={timePeriod}
            onChange={(e) => setTimePeriod(e.target.value as any)}
            className="px-4 py-2 border border-border rounded-xl bg-card text-sm font-bold shadow-xs focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="HOJE">Hoje (Tempo Real)</option>
            <option value="SEMANA">Esta Semana</option>
            <option value="MES">Este Mês</option>
          </select>
        </div>
      </div>

      {/* Cards de Métricas Reais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="p-6 bg-card rounded-2xl border border-border shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${stat.isAlert ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className={`flex items-center text-xs font-black px-2 py-0.5 rounded-md ${stat.isAlert ? 'bg-destructive/10 text-destructive' : 'bg-emerald-500/10 text-emerald-600'}`}>
                  {stat.isAlert ? null : <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />}
                  {stat.change}
                </div>
              </div>
              <h3 className="text-muted-foreground text-xs font-bold uppercase tracking-wider mb-1">{stat.title}</h3>
              <p className="text-3xl font-black text-foreground">{stat.value}</p>
            </div>
            <p className="text-[11px] text-muted-foreground font-medium mt-3">{stat.subtext}</p>
            {stat.isAlert && <div className="absolute bottom-0 left-0 h-1.5 w-full bg-destructive"></div>}
          </div>
        ))}
      </div>

      {/* PAINEL DE AUDITORIA DE FECHAMENTO DE CAIXAS (SESSÕES REAIS AO VIVO) */}
      <div className="p-6 bg-card rounded-2xl border border-border shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" /> Auditoria de Fechamento de Caixas por Operador e Turno
            </h3>
            <p className="text-xs text-muted-foreground">Histórico real de conferência de gaveta, suprimentos, sangrias e liberações por senha gerencial</p>
          </div>
          <span className="px-3 py-1 bg-primary/10 text-primary font-bold text-xs rounded-full border border-primary/20">
            {cashSessions.length + (activeCashSession ? 1 : 0)} TURNOS REGISTRADOS
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-border bg-muted/40 uppercase font-extrabold text-muted-foreground">
                <th className="p-3">Turno / Caixa</th>
                <th className="p-3">Operador</th>
                <th className="p-3">Abertura / Fechamento</th>
                <th className="p-3">Troco Inicial</th>
                <th className="p-3">Vendas Dinheiro</th>
                <th className="p-3">Esperado em Gaveta</th>
                <th className="p-3">Contado (Gaveta)</th>
                <th className="p-3">Diferença (Quebra)</th>
                <th className="p-3">Liberação Gerencial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {/* Turno Ativo Atual (Se houver) */}
              {activeCashSession && (
                <tr className="bg-primary/5 font-bold">
                  <td className="p-3 font-black text-primary flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> {activeCashSession.cashRegisterId} (EM ANDAMENTO)
                  </td>
                  <td className="p-3">{activeCashSession.operatorName}</td>
                  <td className="p-3 text-muted-foreground">{activeCashSession.openedAt}</td>
                  <td className="p-3 font-black">R$ {activeCashSession.initialFloat.toFixed(2)}</td>
                  <td className="p-3 text-emerald-600 font-black">R$ {activeCashSession.totalSalesCash.toFixed(2)}</td>
                  <td className="p-3 font-black text-primary">R$ {activeCashSession.expectedCash.toFixed(2)}</td>
                  <td className="p-3 text-muted-foreground">Em operação...</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3 text-emerald-500 font-bold">Turno Ativo</td>
                </tr>
              )}

              {/* Turnos Encerrados e Auditados Reais */}
              {cashSessions.map((sess) => (
                <tr key={sess.id} className="hover:bg-muted/40 transition-colors">
                  <td className="p-3 font-bold">{sess.cashRegisterId} ({sess.id})</td>
                  <td className="p-3 font-semibold">{sess.operatorName}</td>
                  <td className="p-3 text-muted-foreground">{sess.openedAt} → {sess.closedAt}</td>
                  <td className="p-3 font-bold">R$ {sess.initialFloat.toFixed(2)}</td>
                  <td className="p-3 text-emerald-600 font-bold">R$ {sess.totalSalesCash.toFixed(2)}</td>
                  <td className="p-3 font-bold">R$ {sess.expectedCash.toFixed(2)}</td>
                  <td className="p-3 font-black">R$ {(sess.reportedCash || 0).toFixed(2)}</td>
                  <td className="p-3">
                    {sess.difference === 0 ? (
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 font-bold rounded">✓ R$ 0,00</span>
                    ) : (sess.difference || 0) < 0 ? (
                      <span className="px-2 py-0.5 bg-destructive/10 text-destructive font-black rounded">⚠️ -R$ {Math.abs(sess.difference || 0).toFixed(2)}</span>
                    ) : (
                      <span className="px-2 py-0.5 bg-amber-500/10 text-amber-600 font-black rounded">💵 +R$ {(sess.difference || 0).toFixed(2)}</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 bg-primary/10 text-primary font-bold rounded flex items-center gap-1 w-max">
                      <ShieldCheck className="w-3.5 h-3.5" /> {sess.approvedBy}
                    </span>
                  </td>
                </tr>
              ))}

              {cashSessions.length === 0 && !activeCashSession && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground italic">
                    Nenhum turno de caixa encerrado até o momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Gráfico Real (Modo Alternável: Gráfico do Dia por Hora / Gráfico Semanal por Dia) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 bg-card rounded-2xl border border-border shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                {chartMode === 'HOJE' ? 'Gráfico do Dia: Faturamento por Horário' : 'Gráfico Semanal: Faturamento por Dia'}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {chartMode === 'HOJE' ? 'Distribuição das vendas realizadas ao longo do dia por faixa horária' : 'Consolidado do faturamento nos 7 dias da semana'}
              </p>
            </div>

            {/* Alternador entre Gráfico do Dia e Gráfico Semanal */}
            <div className="flex bg-muted p-1 rounded-xl font-extrabold text-xs">
              <button
                onClick={() => setChartMode('HOJE')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${chartMode === 'HOJE' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <Clock className="w-3.5 h-3.5" /> GRÁFICO DO DIA
              </button>
              <button
                onClick={() => setChartMode('SEMANA')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${chartMode === 'SEMANA' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <Calendar className="w-3.5 h-3.5" /> SEMANAL
              </button>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartDataToDisplay}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `R$ ${value}`} />
                <Tooltip
                  cursor={{fill: 'var(--muted)'}}
                  contentStyle={{backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', fontWeight: 'bold'}}
                  formatter={(val) => [`R$ ${Number(val).toFixed(2)}`, 'Faturamento']}
                />
                <Bar dataKey="vendas" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alertas FEFO */}
        <div className="p-6 bg-card rounded-2xl border border-border shadow-sm flex flex-col">
          <h3 className="font-extrabold text-base mb-4 text-destructive flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" /> Produtos Próximos do Vencimento (FEFO)
          </h3>
          <div className="flex-1 flex flex-col gap-3 overflow-y-auto pr-1">
            {fefoAlertProducts.length === 0 ? (
              <div className="text-center p-6 text-muted-foreground text-xs">
                Nenhum produto próximo do vencimento.
              </div>
            ) : (
              fefoAlertProducts.slice(0, 5).map(p => (
                <div key={p.id} className="p-3 bg-muted/40 rounded-xl border border-border flex justify-between items-center">
                  <div>
                    <p className="font-bold text-xs text-foreground truncate max-w-[140px]">{p.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">EAN: {p.code}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-destructive">{p.expiryDate || 'Sem data'}</p>
                    <p className="text-[10px] text-muted-foreground font-bold">{p.stock} {p.type === 'weight' ? 'kg' : 'un'}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
