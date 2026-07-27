import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Sparkles, Tag, Trash2, Plus, Package, Scale, Percent, Search, Camera, Upload, Image, Check, Edit3, X } from 'lucide-react';

const PRESET_IMAGES = [
  { name: 'Batata', url: '/products/batata.jpg' },
  { name: 'Leite', url: '/products/leite.jpg' },
  { name: 'Queijo', url: '/products/queijo.jpg' },
  { name: 'Café', url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format&fit=crop&q=80' },
  { name: 'Arroz', url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80' },
  { name: 'Frango', url: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=600&auto=format&fit=crop&q=80' },
  { name: 'Frutas', url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&auto=format&fit=crop&q=80' },
  { name: 'Bebidas', url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80' },
  { name: 'Pães', url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80' },
  { name: 'Carne', url: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=600&auto=format&fit=crop&q=80' },
];

export default function Offers() {
  const { products, togglePromo, updateProduct } = useStore();
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPercentId, setEditingPercentId] = useState<string | null>(null);
  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  
  const [editPromoPrice, setEditPromoPrice] = useState<string>('');
  const [editPromoPercent, setEditPromoPercent] = useState<string>('');
  const [editImageUrl, setEditImageUrl] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState('');

  const promoProducts = products.filter(p => p.isPromo);
  const availableProducts = products.filter(p => !p.isPromo && (
    searchFilter === '' ||
    p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.code.includes(searchFilter)
  ));

  const handleActivatePromo = (productId: string, percent: number = 20) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      const calculatedPrice = Number((product.price * (1 - percent / 100)).toFixed(2));
      togglePromo(productId, calculatedPrice);
    }
  };

  const handleSavePromoPrice = (productId: string) => {
    const price = parseFloat(editPromoPrice);
    if (!isNaN(price) && price > 0) {
      updateProduct(productId, { promoPrice: price });
    }
    setEditingPriceId(null);
    setEditPromoPrice('');
  };

  const handleSavePromoPercent = (productId: string, basePrice: number) => {
    const percent = parseFloat(editPromoPercent);
    if (!isNaN(percent) && percent >= 0 && percent < 100) {
      const calculatedPrice = Number((basePrice * (1 - percent / 100)).toFixed(2));
      updateProduct(productId, { promoPrice: calculatedPrice });
    }
    setEditingPercentId(null);
    setEditPromoPercent('');
  };

  const handleApplyQuickPercent = (productId: string, basePrice: number, percent: number) => {
    const calculatedPrice = Number((basePrice * (1 - percent / 100)).toFixed(2));
    updateProduct(productId, { promoPrice: calculatedPrice });
  };

  const handleSaveImage = (productId: string, imageUrl: string) => {
    if (imageUrl.trim()) {
      updateProduct(productId, { image: imageUrl.trim() });
    }
    setEditingImageId(null);
    setEditImageUrl('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, productId: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          updateProduct(productId, { image: reader.result });
          setEditingImageId(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-muted/20 space-y-8">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-amber-500" />
            Gestão de Ofertas & Imagens do Dia
          </h1>
          <p className="text-muted-foreground mt-1">
            Defina a porcentagem de desconto (% OFF), preço promocional (R$) e imagens HD dos produtos em destaque na tela de standby do caixa.
          </p>
        </div>
        <div className="px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-600 font-black text-sm flex items-center gap-2">
          <Tag className="w-4 h-4" />
          {promoProducts.length} {promoProducts.length === 1 ? 'oferta ativa' : 'ofertas ativas'}
        </div>
      </div>

      {/* ═══ OFERTAS ATIVAS (COM PORCENTAGEM E IMAGEM EDITÁVEIS) ═══ */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-amber-500/10 to-red-500/10 border-b border-border flex items-center justify-between">
          <h2 className="font-black text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" /> Produtos em Oferta no Telão do Caixa
          </h2>
          <span className="text-xs text-muted-foreground font-semibold">
            Clique na Porcentagem % ou no Preço R$ para editar em tempo real
          </span>
        </div>

        {promoProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Sparkles className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground font-semibold">Nenhuma oferta ativa no momento.</p>
            <p className="text-muted-foreground text-sm mt-1">Adicione produtos da lista abaixo para criar ofertas que aparecerão no telão do caixa.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {promoProducts.map(p => {
              const currentPromoPrice = p.promoPrice ?? Number((p.price * 0.8).toFixed(2));
              const discount = Math.round(((p.price - currentPromoPrice) / p.price) * 100);
              const savings = p.price - currentPromoPrice;

              return (
                <div key={p.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors group">
                  {/* Imagem do Produto + Botão Alterar Foto */}
                  <div className="relative group/img shrink-0">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-muted border-2 border-primary/20 shadow-sm flex items-center justify-center">
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          {p.type === 'weight' ? <Scale className="w-8 h-8 text-muted-foreground" /> : <Package className="w-8 h-8 text-muted-foreground" />}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setEditingImageId(p.id);
                        setEditImageUrl(p.image || '');
                      }}
                      className="absolute inset-0 bg-black/70 backdrop-blur-xs text-white opacity-0 group-hover/img:opacity-100 transition-opacity rounded-2xl flex flex-col items-center justify-center gap-1 font-bold text-[10px]"
                      title="Alterar imagem do produto/oferta"
                    >
                      <Camera className="w-5 h-5 text-amber-400" />
                      <span>Trocar Foto</span>
                    </button>
                  </div>

                  {/* Info do Produto */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-foreground truncate">{p.name}</h3>
                      <button
                        onClick={() => {
                          setEditingImageId(p.id);
                          setEditImageUrl(p.image || '');
                        }}
                        className="p-1 hover:bg-muted text-muted-foreground hover:text-primary rounded-md transition-colors"
                        title="Alterar Imagem"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      EAN: <span className="font-bold">{p.code}</span> {p.plu && `• PLU #${p.plu}`} • Estoque: {p.stock} {p.type === 'weight' ? 'kg' : 'un'}
                    </div>

                    {/* Presets Rápidos de Porcentagem (% OFF) */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-muted-foreground font-bold uppercase">Atalhos %:</span>
                      {[10, 15, 20, 25, 30, 40, 50].map(pct => (
                        <button
                          key={pct}
                          onClick={() => handleApplyQuickPercent(p.id, p.price, pct)}
                          className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-black transition-all ${discount === pct ? 'bg-red-500 text-white shadow-xs' : 'bg-muted hover:bg-red-500/20 text-muted-foreground hover:text-red-500'}`}
                        >
                          -{pct}%
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Seletor / Campo de Porcentagem (% OFF Editável) */}
                  <div className="text-center shrink-0">
                    <div className="text-[10px] text-muted-foreground font-extrabold uppercase mb-1">Desconto %</div>
                    {editingPercentId === p.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max="99"
                          autoFocus
                          value={editPromoPercent}
                          onChange={(e) => setEditPromoPercent(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleSavePromoPercent(p.id, p.price); if (e.key === 'Escape') setEditingPercentId(null); }}
                          className="w-16 px-1 py-1 text-sm font-mono font-black bg-black text-red-400 border border-red-500/50 rounded-lg text-center focus:outline-none"
                        />
                        <span className="text-xs font-bold">%</span>
                        <button onClick={() => handleSavePromoPercent(p.id, p.price)} className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded-lg">OK</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingPercentId(p.id);
                          setEditPromoPercent(discount.toString());
                        }}
                        className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 font-black text-sm rounded-xl border border-red-500/30 flex items-center gap-1 transition-all"
                        title="Clique para editar a porcentagem de desconto"
                      >
                        <Percent className="w-3.5 h-3.5" />
                        -{discount}%
                      </button>
                    )}
                  </div>

                  {/* Preços (Preço Original vs Preço Promocional R$ Editável) */}
                  <div className="text-right space-y-0.5 shrink-0 min-w-[130px]">
                    <div className="text-xs text-muted-foreground line-through font-bold">De: R$ {p.price.toFixed(2)}</div>
                    {editingPriceId === p.id ? (
                      <div className="flex items-center justify-end gap-1">
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          autoFocus
                          value={editPromoPrice}
                          onChange={(e) => setEditPromoPrice(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleSavePromoPrice(p.id); if (e.key === 'Escape') setEditingPriceId(null); }}
                          className="w-24 px-2 py-1 text-sm font-mono font-black bg-black text-emerald-400 border border-emerald-500/50 rounded-lg text-right focus:outline-none"
                        />
                        <button onClick={() => handleSavePromoPrice(p.id)} className="px-2 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg">OK</button>
                      </div>
                    ) : (
                      <div
                        className="text-emerald-600 font-black text-xl cursor-pointer hover:text-emerald-500 transition-colors"
                        onClick={() => { setEditingPriceId(p.id); setEditPromoPrice(currentPromoPrice.toFixed(2)); }}
                        title="Clique para editar o preço promocional R$"
                      >
                        Por R$ {currentPromoPrice.toFixed(2)}
                      </div>
                    )}
                    <div className="text-[10px] text-emerald-600 font-bold">Economia: R$ {savings.toFixed(2)}</div>
                  </div>

                  {/* Botão Desativar Oferta */}
                  <button
                    onClick={() => togglePromo(p.id)}
                    className="p-2 text-destructive hover:bg-destructive/10 rounded-xl transition-colors shrink-0"
                    title="Desativar oferta do telão"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ═══ LISTA PARA ATIVAR NOVAS OFERTAS COM OPÇÃO DE PORCENTAGEM E IMAGEM ═══ */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-4">
          <h2 className="font-black text-lg flex items-center gap-2 shrink-0">
            <Plus className="w-5 h-5 text-primary" /> Ativar Oferta em Outros Produtos
          </h2>
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Buscar por nome ou código EAN/PLU..."
              className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="divide-y divide-border max-h-[400px] overflow-y-auto">
          {availableProducts.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              {searchFilter ? 'Nenhum produto encontrado com esse termo.' : 'Todos os produtos já estão em oferta! 🎉'}
            </div>
          ) : (
            availableProducts.map(p => (
              <div key={p.id} className="p-3 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                {/* Imagem */}
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-muted shrink-0 border border-border flex items-center justify-center">
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {p.type === 'weight' ? <Scale className="w-5 h-5 text-muted-foreground" /> : <Package className="w-5 h-5 text-muted-foreground" />}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm truncate">{p.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">{p.code} • R$ {p.price.toFixed(2)}/{p.type === 'weight' ? 'kg' : 'un'}</div>
                </div>

                {/* Seleção rápida de % ao ativar */}
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] text-muted-foreground font-bold mr-1">Escolha %:</span>
                  {[15, 20, 30, 50].map(pct => (
                    <button
                      key={pct}
                      onClick={() => handleActivatePromo(p.id, pct)}
                      className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500 text-amber-600 hover:text-white font-black text-xs rounded-xl border border-amber-500/30 transition-all flex items-center gap-0.5"
                      title={`Ativar oferta com ${pct}% de desconto`}
                    >
                      <Sparkles className="w-3 h-3" />
                      -{pct}%
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ═══ MODAL PARA ALTERAR / UPLOAD DA IMAGEM DA OFERTA ═══ */}
      {editingImageId && (() => {
        const targetProd = products.find(p => p.id === editingImageId);
        if (!targetProd) return null;

        return (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
            <div className="bg-card border-2 border-primary/40 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-border pb-3">
                <h3 className="font-black text-lg tracking-tight flex items-center gap-2">
                  <Camera className="w-5 h-5 text-amber-500" /> Alterar Imagem da Oferta: {targetProd.name}
                </h3>
                <button onClick={() => setEditingImageId(null)} className="p-1.5 hover:bg-muted rounded-xl text-muted-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Pré-visualização da imagem atual */}
              <div className="flex items-center gap-4 bg-muted/40 p-4 rounded-2xl border border-border">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-black/40 border border-white/10 shrink-0 flex items-center justify-center">
                  {editImageUrl ? (
                    <img src={editImageUrl} alt="Prévia" className="w-full h-full object-cover" />
                  ) : (
                    <Image className="w-10 h-10 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-1 text-xs">
                  <div className="font-extrabold text-sm">{targetProd.name}</div>
                  <div className="text-muted-foreground">Escolha uma foto da galeria pronta abaixo, digite uma URL da web ou envie um arquivo de imagem do computador.</div>
                </div>
              </div>

              {/* Opção 1: Selecionar de Galeria Preset */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground block">
                  1. Galeria de Fotos HD em Destaque
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_IMAGES.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => setEditImageUrl(item.url)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all group ${editImageUrl === item.url ? 'border-primary ring-2 ring-primary/40' : 'border-border hover:border-primary/50'}`}
                    >
                      <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] text-white font-bold text-center py-0.5">{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Opção 2: URL Personalizada */}
              <div className="space-y-1">
                <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground block">
                  2. Ou cole o Link/URL da Imagem na Web
                </label>
                <input
                  type="text"
                  placeholder="https://exemplo.com/imagem-do-produto.jpg"
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  className="w-full p-3 bg-muted/50 border border-border rounded-xl font-mono text-xs focus:outline-none focus:border-primary"
                />
              </div>

              {/* Opção 3: Upload do Computador */}
              <div className="space-y-1">
                <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground block">
                  3. Ou envie uma foto do seu computador
                </label>
                <label className="flex items-center justify-center gap-2 p-3 bg-muted hover:bg-muted/80 border border-dashed border-border rounded-xl cursor-pointer font-bold text-xs transition-colors">
                  <Upload className="w-4 h-4 text-primary" />
                  <span>Selecionar Foto no Computador</span>
                  <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, targetProd.id)} className="hidden" />
                </label>
              </div>

              {/* Botões de Ação */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingImageId(null)}
                  className="flex-1 py-3 border border-border rounded-xl font-bold text-xs hover:bg-muted"
                >
                  CANCELAR
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveImage(targetProd.id, editImageUrl)}
                  className="flex-1 py-3 bg-primary text-primary-foreground font-black text-xs rounded-xl shadow-lg hover:bg-primary-600 flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" /> SALVAR NOVA FOTO
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
