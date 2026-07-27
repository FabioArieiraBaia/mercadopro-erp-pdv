import { useState } from 'react';
import { useStore, type Product } from '../../store/useStore';
import { PackagePlus, AlertTriangle, Search, Trash2, ShieldAlert, Image, Upload, Zap, Plus, Check, X, RefreshCw } from 'lucide-react';

export default function Products() {
  const { products, losses, addProduct, recordInventoryLoss, replenishStock, currentUser } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLossModal, setShowLossModal] = useState(false);

  // Modal de Reposição Fácil de Estoque
  const [showReplenishModal, setShowReplenishModal] = useState(false);
  const [selectedProductForReplenish, setSelectedProductForReplenish] = useState<Product | null>(null);
  const [replenishQty, setReplenishQty] = useState<string>('10');
  const [replenishBatch, setReplenishBatch] = useState<string>('');
  const [replenishExpiry, setReplenishExpiry] = useState<string>('');

  // Form de novo produto
  const [newProduct, setNewProduct] = useState({
    code: '',
    plu: '',
    name: '',
    price: 0,
    costPrice: 0,
    type: 'unit' as 'unit' | 'weight',
    ncm: '04012010',
    cfop: '5102',
    stock: 0,
    minStock: 5,
    expiryDate: '',
    batchNumber: '',
    image: '',
  });

  // Form de baixa de vencidos
  const [selectedProductForLoss, setSelectedProductForLoss] = useState<Product | null>(null);
  const [lossQty, setLossQty] = useState(1);
  const [lossReason, setLossReason] = useState<'VENCIMENTO' | 'AVARIA' | 'CONSUMO_INTERNO'>('VENCIMENTO');

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.includes(searchTerm) ||
    (p.plu && p.plu.includes(searchTerm))
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.code) return;

    addProduct({
      ...newProduct,
      price: Number(newProduct.price),
      costPrice: Number(newProduct.costPrice),
      stock: Number(newProduct.stock),
      minStock: Number(newProduct.minStock),
    });

    setShowAddModal(false);
    setNewProduct({
      code: '', plu: '', name: '', price: 0, costPrice: 0,
      type: 'unit', ncm: '04012010', cfop: '5102', stock: 0, minStock: 5,
      expiryDate: '', batchNumber: '', image: '',
    });
  };

  const handleLossSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductForLoss) return;

    recordInventoryLoss({
      productId: selectedProductForLoss.id,
      productName: selectedProductForLoss.name,
      quantity: Number(lossQty),
      reason: lossReason,
    });

    setShowLossModal(false);
    setSelectedProductForLoss(null);
    setLossQty(1);
  };

  const handleReplenishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductForReplenish) return;

    const qty = parseFloat(replenishQty);
    if (isNaN(qty) || qty <= 0) return;

    replenishStock(
      selectedProductForReplenish.id,
      qty,
      replenishBatch || undefined,
      replenishExpiry || undefined
    );

    setShowReplenishModal(false);
    setSelectedProductForReplenish(null);
    setReplenishQty('10');
  };

  const isAdmin = currentUser?.role === 'ADMIN';

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-muted/20">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Estoque & Controle FEFO</h1>
          <p className="text-muted-foreground">Cadastro de produtos, reposição rápida de estoque e baixa de vencidos.</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              if (products.length > 0) {
                setSelectedProductForReplenish(products[0]);
                setReplenishQty('10');
                setReplenishBatch(products[0].batchNumber || '');
                setReplenishExpiry(products[0].expiryDate || '');
                setShowReplenishModal(true);
              }
            }}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-all shadow-md flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Reposição Rápida de Estoque
          </button>

          {isAdmin && (
            <button
              onClick={() => setShowLossModal(true)}
              className="px-4 py-2.5 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl font-semibold text-sm hover:bg-destructive/20 transition-all flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> Dar Baixa em Vencidos / Perdas (Apenas Admin)
            </button>
          )}

          {(!currentUser || currentUser.role !== 'CAIXA') && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:bg-primary-600 transition-all shadow-md shadow-primary/20 flex items-center gap-2"
            >
              <PackagePlus className="w-4 h-4" /> Novo Produto
            </button>
          )}
        </div>
      </div>

      {/* Busca & Filtros */}
      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Pesquisar por nome, EAN-13 ou código PLU da balança..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-card border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-primary shadow-sm"
        />
      </div>

      {/* Tabela de Produtos */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden mb-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 font-bold uppercase text-[11px] text-muted-foreground tracking-wider">
                <th className="p-4">Foto</th>
                <th className="p-4">Produto</th>
                <th className="p-4">Código / PLU</th>
                <th className="p-4">Preço Custo / Venda</th>
                <th className="p-4">Estoque Atual</th>
                <th className="p-4">Lote / Validade (FEFO)</th>
                <th className="p-4">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map(p => {
                const isExpired = p.expiryDate && p.expiryDate <= new Date().toISOString().substring(0, 10);
                const isExpiringSoon = p.expiryDate && !isExpired && p.expiryDate <= '2026-08-31';

                return (
                  <tr key={p.id} className="hover:bg-muted/40 transition-colors">
                    <td className="p-4">
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover border border-border shadow-sm" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground border border-border">
                          <Image className="w-5 h-5" />
                        </div>
                      )}
                    </td>
                    <td className="p-4 font-medium">
                      <div className="font-bold text-base">{p.name}</div>
                      <div className="text-xs text-muted-foreground">NCM: {p.ncm} | CFOP: {p.cfop}</div>
                    </td>
                    <td className="p-4 font-mono text-xs">
                      <div>EAN: {p.code}</div>
                      {p.plu && <div className="text-primary font-bold">PLU Balança: #{p.plu}</div>}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-emerald-600">R$ {p.price.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">Custo: R$ {p.costPrice.toFixed(2)}</div>
                    </td>
                    <td className="p-4">
                      {p.stock <= p.minStock ? (
                        <span className="px-3 py-1.5 rounded-xl bg-destructive/15 text-destructive font-black text-xs border border-destructive/30 flex items-center gap-1.5 w-max shadow-xs">
                          <AlertTriangle className="w-3.5 h-3.5" /> {p.stock} {p.type === 'weight' ? 'kg' : 'un'} (Estoque Baixo)
                        </span>
                      ) : (
                        <span className="px-3 py-1.5 rounded-xl bg-primary/10 text-primary font-black text-xs border border-primary/20 flex items-center gap-1 w-max shadow-xs">
                          <Zap className="w-3.5 h-3.5 text-emerald-500" /> {p.stock} {p.type === 'weight' ? 'kg' : 'un'}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      {p.expiryDate ? (
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isExpired ? 'bg-destructive/20 text-destructive' : isExpiringSoon ? 'bg-amber-500/20 text-amber-600' : 'bg-muted text-foreground'}`}>
                            {p.expiryDate}
                          </span>
                          {isExpired && <span title="VENCIDO!"><AlertTriangle className="w-4 h-4 text-destructive" /></span>}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">Não aplicável</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedProductForReplenish(p);
                            setReplenishQty('10');
                            setReplenishBatch(p.batchNumber || '');
                            setReplenishExpiry(p.expiryDate || '');
                            setShowReplenishModal(true);
                          }}
                          className="px-3 py-1.5 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-600 hover:text-white font-black text-xs rounded-xl border border-emerald-500/30 transition-all flex items-center gap-1 shadow-xs"
                          title="Reposição Fácil & Entrada de Estoque"
                        >
                          <Plus className="w-3.5 h-3.5" /> REPOR
                        </button>

                        {isAdmin && (
                          <button
                            onClick={() => { setSelectedProductForLoss(p); setShowLossModal(true); }}
                            className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                            title="Dar baixa / registrar perda (Exclusivo Administrador)"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Histórico de Baixas por Vencimento/Perdas */}
      {losses.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h3 className="font-extrabold text-base mb-4 flex items-center gap-2 text-destructive">
            <ShieldAlert className="w-5 h-5 text-destructive" /> Histórico de Baixas de Produtos Vencidos / Perdas
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-border bg-muted/40 uppercase font-bold text-muted-foreground">
                  <th className="p-2.5">Data</th>
                  <th className="p-2.5">Produto</th>
                  <th className="p-2.5">Qtd Baixada</th>
                  <th className="p-2.5">Motivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {losses.map(l => (
                  <tr key={l.id} className="hover:bg-muted/40">
                    <td className="p-2.5 text-muted-foreground">{l.date}</td>
                    <td className="p-2.5 font-bold text-foreground">{l.productName}</td>
                    <td className="p-2.5 font-black text-destructive">-{l.quantity}</td>
                    <td className="p-2.5">
                      <span className="px-2 py-0.5 bg-destructive/10 text-destructive rounded font-bold">
                        {l.reason}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══ MODAL DE REPOSIÇÃO FÁCIL & ENTRADA DE ESTOQUE ═══ */}
      {showReplenishModal && selectedProductForReplenish && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-emerald-500/50 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <div>
                <h3 className="font-black text-lg tracking-tight flex items-center gap-2 text-emerald-600">
                  <RefreshCw className="w-5 h-5 text-emerald-500" /> Reposição Fácil de Estoque
                </h3>
                <p className="text-xs text-muted-foreground font-bold">
                  Produto: <span className="text-foreground">{selectedProductForReplenish.name}</span>
                </p>
              </div>
              <button onClick={() => setShowReplenishModal(false)} className="p-1.5 hover:bg-muted rounded-xl text-muted-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReplenishSubmit} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="text-muted-foreground block mb-1">Selecione o Produto a Repor:</label>
                <select
                  value={selectedProductForReplenish.id}
                  onChange={(e) => {
                    const p = products.find(prod => prod.id === e.target.value);
                    if (p) {
                      setSelectedProductForReplenish(p);
                      setReplenishBatch(p.batchNumber || '');
                      setReplenishExpiry(p.expiryDate || '');
                    }
                  }}
                  className="w-full p-3 bg-muted/40 border border-border rounded-xl font-bold"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Atual: {p.stock} {p.type === 'weight' ? 'kg' : 'un'})</option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex justify-between items-center">
                <span className="text-muted-foreground">Estoque Atual:</span>
                <span className="text-emerald-600 font-black text-base">
                  {selectedProductForReplenish.stock} {selectedProductForReplenish.type === 'weight' ? 'kg' : 'un'}
                </span>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">
                  Quantidade a Adicionar / Entrada ({selectedProductForReplenish.type === 'weight' ? 'em kg, ex: 50 ou 0.500' : 'em unidades, ex: 20'}): *
                </label>
                <input
                  type="number"
                  step={selectedProductForReplenish.type === 'weight' ? '0.001' : '1'}
                  min="0.001"
                  required
                  value={replenishQty}
                  onChange={(e) => setReplenishQty(e.target.value)}
                  className="w-full p-3 bg-black text-emerald-400 font-mono font-black text-xl border border-emerald-500/50 rounded-xl text-right"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground block mb-1">Novo Lote (Opcional):</label>
                  <input
                    type="text"
                    placeholder="Ex: L-9921"
                    value={replenishBatch}
                    onChange={(e) => setReplenishBatch(e.target.value)}
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Nova Validade (Opcional):</label>
                  <input
                    type="date"
                    value={replenishExpiry}
                    onChange={(e) => setReplenishExpiry(e.target.value)}
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReplenishModal(false)}
                  className="flex-1 py-3 border border-border rounded-xl font-bold hover:bg-muted"
                >
                  CANCELAR
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-lg flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" /> CONFIRMAR REPOSIÇÃO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Novo Produto */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-lg">Cadastrar Novo Produto</h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-muted-foreground block mb-1">Nome do Produto *</label>
                  <input
                    type="text"
                    required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Tipo de Venda *</label>
                  <select
                    value={newProduct.type}
                    onChange={(e) => setNewProduct({ ...newProduct, type: e.target.value as any })}
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-bold"
                  >
                    <option value="unit">Unidade (un)</option>
                    <option value="weight">Peso (Kg / Balança PLU)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-muted-foreground block mb-1">Código EAN-13 (Leitor de Barras)</label>
                  <input
                    type="text"
                    value={newProduct.code}
                    onChange={(e) => setNewProduct({ ...newProduct, code: e.target.value })}
                    placeholder="Ex: 7891000123456"
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Código PLU (Balança Serial)</label>
                  <input
                    type="text"
                    value={newProduct.plu}
                    onChange={(e) => setNewProduct({ ...newProduct, plu: e.target.value })}
                    placeholder="Ex: 1001"
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-muted-foreground block mb-1">Preço de Venda R$ *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-bold text-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Preço de Custo R$</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newProduct.costPrice}
                    onChange={(e) => setNewProduct({ ...newProduct, costPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-muted-foreground block mb-1">Estoque Inicial</label>
                  <input
                    type="number"
                    step="0.001"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground block mb-1">Data de Validade (FEFO)</label>
                  <input
                    type="date"
                    value={newProduct.expiryDate}
                    onChange={(e) => setNewProduct({ ...newProduct, expiryDate: e.target.value })}
                    className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Foto do Produto (Opcional)</label>
                <div className="flex items-center gap-4">
                  {newProduct.image && <img src={newProduct.image} className="w-12 h-12 rounded-xl object-cover" />}
                  <label className="px-4 py-2 bg-muted hover:bg-muted/80 rounded-xl cursor-pointer font-bold border border-border flex items-center gap-2">
                    <Upload className="w-4 h-4" /> Selecionar Imagem
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border border-border rounded-xl font-bold">CANCELAR</button>
                <button type="submit" className="flex-1 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-md">SALVAR PRODUTO</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Baixa de Vencidos */}
      {showLossModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-destructive/40 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-bold text-lg text-destructive">Registrar Baixa / Perda (Somente Admin)</h3>
              <button onClick={() => setShowLossModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>

            <form onSubmit={handleLossSubmit} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="text-muted-foreground block mb-1">Selecione o Produto *</label>
                <select
                  value={selectedProductForLoss?.id || ''}
                  onChange={(e) => {
                    const p = products.find(item => item.id === e.target.value);
                    setSelectedProductForLoss(p || null);
                  }}
                  className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-bold"
                >
                  <option value="">-- Selecione o produto --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Lote: {p.batchNumber || 'N/A'})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Quantidade a Dar Baixa *</label>
                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  value={lossQty}
                  onChange={(e) => setLossQty(parseFloat(e.target.value) || 1)}
                  className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-bold text-destructive"
                />
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Motivo da Baixa *</label>
                <select
                  value={lossReason}
                  onChange={(e) => setLossReason(e.target.value as any)}
                  className="w-full p-2.5 bg-muted/40 border border-border rounded-xl font-bold"
                >
                  <option value="VENCIMENTO">Produto Vencido (FEFO)</option>
                  <option value="AVARIA">Avaria / Embalagem Danificada</option>
                  <option value="CONSUMO_INTERNO">Consumo Interno / Amostra</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3">
                <button type="button" onClick={() => setShowLossModal(false)} className="flex-1 py-2.5 border border-border rounded-xl font-bold">CANCELAR</button>
                <button type="submit" className="flex-1 py-2.5 bg-destructive text-white font-bold rounded-xl shadow-md">CONFIRMAR BAIXA</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
