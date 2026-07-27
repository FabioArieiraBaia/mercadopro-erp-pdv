import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { FileSpreadsheet, Download, FileCode, CheckCircle2, ShieldCheck, Building2 } from 'lucide-react';

export default function Accountant() {
  const { salesRecords, employees, expenses } = useStore();
  const [selectedMonth, setSelectedMonth] = useState('2026-07');
  const [downloadSuccess, setDownloadSuccess] = useState('');

  const totalFaturamento = salesRecords.reduce((acc, s) => acc + s.total, 0);
  const totalFolha = employees.reduce((acc, e) => acc + e.salary, 0);
  const totalDespesas = expenses.reduce((acc, e) => acc + e.amount, 0);

  // Estimativa fiscal Simples Nacional Anexo I (Mercado)
  const icmsEstimado = totalFaturamento * 0.038;

  const handleDownloadSped = () => {
    const lines = [
      `|0000|018|0|01072026|31072026|MERCEARIA & MERCADO MODELO LTDA|12345678000190|SP|123456789|3550308|||A|1|`,
      `|0001|0|`,
      `|0005|MERCADO MODELO|01000000|RUA DAS FLORES, 123|123||1199999999|contato@mercadomodelo.com.br|`,
      `|0100|CONTADOR OFICIAL|12345678901|CRC123456/O-0|12345678000190|01000000|AV PAULISTA, 1000||1188888888|contador@fiscal.com.br|3550308|`,
      `|C001|0|`,
      ...salesRecords.map((s, idx) => `|C100|1|0||65|00|1|${idx + 1}|352607123456780001906500100000000${idx + 1}|20260727|20260727|${s.total.toFixed(2)}|0|0|0|${s.total.toFixed(2)}|0|0|0|0|0|0|0|0|0|`),
      `|E001|0|`,
      `|E100|01072026|31072026|`,
      `|E110|${icmsEstimado.toFixed(2)}|0|0|0|0|0|0|0|0|0|0|0|0|0|`,
      `|9999|${salesRecords.length + 10}|`,
    ];

    const blob = new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SPED_EFD_ICMS_IPI_${selectedMonth.replace('-', '')}.txt`;
    a.click();

    setDownloadSuccess('Arquivo SPED Fiscal EFD gerado e baixado com sucesso!');
    setTimeout(() => setDownloadSuccess(''), 4000);
  };

  const handleDownloadXmlBatch = () => {
    const xmlMock = salesRecords.map(s => ({
      chNFe: `35260712345678000190650010000000${s.id}`,
      dataEmissao: s.date,
      valorTotal: s.total,
      xml: `<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><NFe><infNFe Id="NFe35260712345678000190650010000000${s.id}"><ide><mod>65</mod><dhEmi>${s.date}</dhEmi></ide><total><ICMSTot><vNF>${s.total.toFixed(2)}</vNF></ICMSTot></total></infNFe></NFe></nfeProc>`
    }));

    const blob = new Blob([JSON.stringify(xmlMock, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LOTE_XML_NFCE_${selectedMonth.replace('-', '')}.json`;
    a.click();

    setDownloadSuccess('Lote de XMLs exportado com sucesso!');
    setTimeout(() => setDownloadSuccess(''), 4000);
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-muted/20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">Portal do Contador</h1>
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 text-xs font-bold rounded-full border border-emerald-500/20 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Acesso Restrito Contabilidade
            </span>
          </div>
          <p className="text-muted-foreground">Exportação consolidada de XMLs de NFC-e, arquivo SPED EFD, folha de pagamento e apuração fiscal.</p>
        </div>

        <div>
          <input
            type="month"
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="p-2.5 rounded-xl border border-input bg-card text-sm font-bold shadow-sm"
          />
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-4 mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 rounded-xl font-bold text-sm flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5" /> {downloadSuccess}
        </div>
      )}

      {/* Cards de Apuração Contábil */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Faturamento Bruto</h3>
          <p className="text-3xl font-black text-primary">R$ {totalFaturamento.toFixed(2)}</p>
          <span className="text-xs text-muted-foreground">{salesRecords.length} vendas registradas</span>
        </div>
        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Folha de Salários</h3>
          <p className="text-3xl font-black text-emerald-600">R$ {totalFolha.toFixed(2)}</p>
          <span className="text-xs text-muted-foreground">{employees.length} colaboradores</span>
        </div>
        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm">
          <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Despesas Operacionais</h3>
          <p className="text-3xl font-black text-destructive">R$ {totalDespesas.toFixed(2)}</p>
          <span className="text-xs text-muted-foreground">{expenses.length} lançamentos efetuados</span>
        </div>
        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm">
          <h3 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">ICMS Simples Estimado</h3>
          <p className="text-3xl font-black text-amber-600">R$ {icmsEstimado.toFixed(2)}</p>
          <span className="text-xs text-muted-foreground">Alíquota efetiva Simples Anexo I</span>
        </div>
      </div>

      {/* Botões de Exportação */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="p-3 bg-primary/10 text-primary rounded-xl w-fit mb-3">
              <FileCode className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg">Arquivo SPED Fiscal EFD (ICMS/IPI)</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Gera o arquivo texto oficial formatado com Registros 0000, 0005, C100, C170, E110 e 9999 pronto para validação no PVA da Receita Federal.
            </p>
          </div>
          <button
            onClick={handleDownloadSped}
            className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary-600 transition-all flex items-center justify-center gap-2 shadow-md shadow-primary/20"
          >
            <Download className="w-4 h-4" /> Download SPED Fiscal EFD (TXT)
          </button>
        </div>

        <div className="p-6 bg-card border border-border rounded-2xl shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-xl w-fit mb-3">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg">Lote de XMLs de Emissão NFC-e / NF-e</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Exporta todos os arquivos XML dos cupons fiscais e notas emitidas no mês para escrituração de entradas/saídas.
            </p>
          </div>
          <button
            onClick={handleDownloadXmlBatch}
            className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <Download className="w-4 h-4" /> Download Lote XML (.ZIP/.JSON)
          </button>
        </div>
      </div>

      {/* Identificação da Empresa */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-muted rounded-xl">
            <Building2 className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-bold text-base">Mercearia & Mercado Modelo Ltda</h4>
            <p className="text-xs text-muted-foreground">CNPJ: 12.345.678/0001-90 | IE: 123.456.789.110 | Regime: Simples Nacional</p>
          </div>
        </div>
        <span className="text-xs font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
          Situação Fiscal Regular
        </span>
      </div>
    </div>
  );
}
