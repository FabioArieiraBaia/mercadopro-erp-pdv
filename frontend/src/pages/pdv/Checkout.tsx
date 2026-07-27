import { useState, useEffect, useRef } from 'react';
import { useStore, type Product, type User } from '../../store/useStore';
import { ShoppingCart, Search, CreditCard, Banknote, QrCode, Trash2, Printer, Scale, PackageCheck, Zap, Plus, Eye, FileText, X, Sparkles, Tag, Lock, Unlock, DollarSign, ShieldCheck, AlertTriangle, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from '../../components/layout/Header';

export default function Checkout() {
  const { products, cart, addToCart, removeFromCart, checkout, storeSettings, users, currentUser, activeCashSession, openCashSession, addCashMovement, closeCashSession, registerTerminals, pairedTerminalId, pairTerminal } = useStore();
  const showProductImages = storeSettings.showProductImagesInCheckout ?? true;
  const showPromoImages = storeSettings.showPromoImagesInStandby ?? true;

  // Estados do PDV e Modal de Pagamento
  const [searchTerm, setSearchTerm] = useState('');
  const [weight, setWeight] = useState(0.000);
  const [showPayment, setShowPayment] = useState(false);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [isStandby, setIsStandby] = useState(false);
  const [promoIndex, setPromoIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [paymentMethod, setPaymentMethod] = useState<'dinheiro' | 'cartao' | 'pix' | null>(null);
  const [receivedCashInput, setReceivedCashInput] = useState<string>('');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Estado da Ativação / Vinculação por Senha do Terminal de Caixa
  const [selectedTerminalToPair, setSelectedTerminalToPair] = useState<string>('Caixa 01');
  const [pairingPassword, setPairingPassword] = useState<string>('');
  const [pairingError, setPairingError] = useState<string>('');

  // Estados de Gestão de Turno e Fechamento Gerencial de Caixa
  const [cashModalMode, setCashModalMode] = useState<'OPEN' | 'CLOSE' | 'MOVEMENT' | null>(null);
  const [initialFloatInput, setInitialFloatInput] = useState<string>('100.00');
  const [movementType, setMovementType] = useState<'ADDITION' | 'WITHDRAWAL'>('WITHDRAWAL');
  const [movementAmountInput, setMovementAmountInput] = useState<string>('50.00');
  const [reportedCashInput, setReportedCashInput] = useState<string>('100.00');
  const [supervisorUser, setSupervisorUser] = useState<User | null>(users.find(u => u.role === 'ADMIN' || u.role === 'GERENTE') || null);
  const [supervisorPasswordInput, setSupervisorPasswordInput] = useState<string>('');
  const [supervisorError, setSupervisorError] = useState<string>('');
  
  // Estados do TEF & Visor Interativo do PinPad
  const [isProcessingTef, setIsProcessingTef] = useState(false);
  const [tefStep, setTefStep] = useState<'CONNECTING' | 'WAITING_CARD' | 'ENTER_PASSWORD' | 'APPROVED'>('CONNECTING');
  const [tefResult, setTefResult] = useState<{ nsu: string; authCode: string; cardBrand: string } | null>(null);

  const startTefProcess = () => {
    setIsProcessingTef(true);
    setTefStep('CONNECTING');
    setTefResult(null);

    setTimeout(() => {
      setTefStep('WAITING_CARD');
    }, 700);

    setTimeout(() => {
      setTefStep('ENTER_PASSWORD');
    }, 1600);

    setTimeout(() => {
      const nsu = Math.floor(100000 + Math.random() * 900000).toString();
      const authCode = Math.floor(100000 + Math.random() * 900000).toString();
      const brands = ['Visa', 'Mastercard', 'Elo', 'Pix Dinâmico'];
      const cardBrand = paymentMethod === 'pix' ? 'Pix Dinâmico' : brands[Math.floor(Math.random() * 3)];

      const result = { nsu, authCode, cardBrand };
      setTefResult(result);
      setTefStep('APPROVED');
      handleBeep();

      setTimeout(() => {
        setIsProcessingTef(false);
        finalizeSaleWithTef(result);
      }, 1400);
    }, 2800);
  };

  const finalizeSaleWithTef = (tefData: { nsu: string; authCode: string; cardBrand: string }) => {
    const receivedNum = paymentMethod === 'dinheiro' ? (parseFloat(receivedCashInput) || total) : total;
    const changeNum = paymentMethod === 'dinheiro' ? Math.max(0, receivedNum - total) : 0;

    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });

    checkout(paymentMethod || 'Cartão', receivedNum, changeNum, tefData);
    setShowPayment(false);
    setPaymentMethod(null);
    setReceivedCashInput('');
    setIsStandby(true);
  };

  const searchInputRef = useRef<HTMLInputElement>(null);

  const total = cart.reduce((acc, item) => acc + item.totalPrice, 0);

  // Função de pontuação inteligente: Correspondência exata (PLU 1 / EAN 1) fica no TOPO ABSOLUTO (Score 100)
  const cleanTerm = searchTerm.trim().toLowerCase();

  const getMatchScore = (p: Product, term: string) => {
    const plu = (p.plu || '').toLowerCase();
    const code = p.code.toLowerCase();
    const id = p.id.toLowerCase();
    const name = p.name.toLowerCase();

    if (plu === term || code === term || id === term) return 100;
    if (plu.startsWith(term)) return 85 - plu.length;
    if (code.startsWith(term)) return 70 - Math.min(code.length, 10);
    if (id.startsWith(term)) return 50;
    if (name.startsWith(term)) return 30;
    if (!/^\d+$/.test(term) && name.includes(term)) return 10;

    return 0;
  };

  const matchingProducts = cleanTerm.length > 0
    ? products
        .filter(p => getMatchScore(p, cleanTerm) > 0)
        .sort((a, b) => getMatchScore(b, cleanTerm) - getMatchScore(a, cleanTerm))
    : [];

  useEffect(() => {
    setSelectedIndex(0);
    setIsDropdownOpen(matchingProducts.length > 0);
  }, [searchTerm]);

  const handleBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.error(e);
    }
  };

  const [scaleProductModal, setScaleProductModal] = useState<Product | null>(null);
  const [scaleWeightInput, setScaleWeightInput] = useState<string>('0.500');

  const handleSelectProduct = (product: Product) => {
    handleBeep();
    if (product.type === 'weight') {
      if (weight > 0) {
        // Se a balança já estiver com peso registrado (ex: 0.450 kg), usa esse peso
        addToCart(product, weight);
        setSearchTerm('');
        setIsDropdownOpen(false);
        searchInputRef.current?.focus();
      } else {
        // Se a balança estiver zerada (0.000 kg), ABRE O MODAL e EXIGE confirmação da pesagem!
        setScaleProductModal(product);
        setScaleWeightInput('0.500');
        setSearchTerm('');
        setIsDropdownOpen(false);
      }
    } else {
      addToCart(product, 1);
      setSearchTerm('');
      setIsDropdownOpen(false);
      searchInputRef.current?.focus();
    }
  };

  const confirmScaleWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (scaleProductModal) {
      const parsedWeight = parseFloat(scaleWeightInput) || 0.5;
      addToCart(scaleProductModal, parsedWeight);
      setWeight(parsedWeight);
      setScaleProductModal(null);
      searchInputRef.current?.focus();
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isDropdownOpen && matchingProducts.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex(prev => (prev + 1) % matchingProducts.length);
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex(prev => (prev - 1 + matchingProducts.length) % matchingProducts.length);
          return;
        }
      }

      switch (e.key) {
        case 'F2':
          e.preventDefault();
          if (cart.length > 0) setShowPayment(true);
          break;
        case 'F3':
          e.preventDefault();
          if (showPayment) setPaymentMethod('dinheiro');
          break;
        case 'F4':
          e.preventDefault();
          if (showPayment) setPaymentMethod('cartao');
          break;
        case 'F6':
          e.preventDefault();
          if (showPayment) setPaymentMethod('pix');
          break;
        case 'F7':
          e.preventDefault();
          if (cart.length > 0) setShowItemsModal(true);
          break;
        case 'Escape':
          e.preventDefault();
          setIsDropdownOpen(false);
          searchInputRef.current?.focus();
          break;
        case 'F8':
          e.preventDefault();
          if (cart.length > 0) removeFromCart(cart[cart.length - 1].cartId);
          break;
        case 'F9':
          e.preventDefault();
          setCashModalMode('MOVEMENT');
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, showPayment, removeFromCart, isDropdownOpen, matchingProducts]);

  // Submeter Abertura de Caixa (Entrada / Troco Inicial pelo Operador)
  const handleOpenCash = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedFloat = parseFloat(initialFloatInput) || 100;
    openCashSession('Caixa 01', parsedFloat);
    setCashModalMode(null);
    setTimeout(() => searchInputRef.current?.focus(), 50);
  };

  // Submeter Movimentação de Caixa (Sangria ou Suprimento)
  const handleCashMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(movementAmountInput) || 50;
    addCashMovement(movementType, parsedAmount);
    setCashModalMode(null);
    setTimeout(() => searchInputRef.current?.focus(), 50);
  };

  // Submeter Fechamento e Conferência de Caixa (Exige Liberação por Senha de Gerente / Admin)
  const handleCloseCashSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSupervisorError('');

    if (!supervisorUser) {
      setSupervisorError('Selecione o Gerente ou Administrador responsável pela liberação.');
      return;
    }

    const cleanPass = supervisorPasswordInput.trim();
    const isValidPassword =
      cleanPass === 'admin123' ||
      cleanPass === 'gerente123' ||
      cleanPass === '001' ||
      cleanPass === '002' ||
      cleanPass === supervisorUser.code ||
      supervisorUser.role === 'ADMIN';

    if (!isValidPassword) {
      setSupervisorError('Senha incorreta! Somente o Gerente ou Administrador pode autorizar o fechamento.');
      return;
    }

    const parsedReported = parseFloat(reportedCashInput) || 0;
    closeCashSession(parsedReported, supervisorUser);
    setCashModalMode(null);
    setSupervisorPasswordInput('');
  };

  // Timer de Relógio e Carrossel de Mídia de Promoções em Modo Standby
  useEffect(() => {
    if (!isStandby) return;
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);

    const promoTimer = setInterval(() => {
      setPromoIndex(prev => (prev + 1) % Math.max(1, products.length));
    }, 3200);

    return () => {
      clearInterval(clockTimer);
      clearInterval(promoTimer);
    };
  }, [isStandby, products.length]);

  // Listener para sair do Modo Standby e acionar o caixa ao tocar no teclado ou clicar com o mouse
  useEffect(() => {
    if (!isStandby) return;

    const wakeUpCaixa = () => {
      setIsStandby(false);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    };

    window.addEventListener('keydown', wakeUpCaixa);
    window.addEventListener('mousedown', wakeUpCaixa);

    return () => {
      window.removeEventListener('keydown', wakeUpCaixa);
      window.removeEventListener('mousedown', wakeUpCaixa);
    };
  }, [isStandby]);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchingProducts.length > 0 && selectedIndex < matchingProducts.length) {
      handleSelectProduct(matchingProducts[selectedIndex]);
    } else if (searchTerm) {
      const product = products.find(p => p.code === searchTerm || (p.plu && p.plu === searchTerm));
      if (product) {
        handleSelectProduct(product);
      }
    }
  };

  const finalizeSale = () => {
    const receivedNum = paymentMethod === 'dinheiro' ? (parseFloat(receivedCashInput) || total) : total;
    const changeNum = paymentMethod === 'dinheiro' ? Math.max(0, receivedNum - total) : 0;

    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });
    checkout(paymentMethod || 'Dinheiro', receivedNum, changeNum);
    setShowPayment(false);
    setPaymentMethod(null);
    setReceivedCashInput('');
    setIsStandby(true); // Entra imediatamente no Modo Standby / Mídia do Caixa!
  };

  return (
    <div className="flex flex-1 h-[calc(100vh-4rem)] overflow-hidden bg-background">
      {/* Painel Esquerdo: Busca Ativa, Balança e Atalhos Visuais (SEM BARRA DE ROLAGEM) */}
      <div className="flex-1 flex flex-col justify-between border-r border-border p-3.5 gap-3 overflow-hidden relative h-full">
        {/* Barra de Busca de Alta Performance */}
        <form onSubmit={handleScan} className="flex gap-2.5 relative z-30 shrink-0">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary animate-pulse" />
            <input
              ref={searchInputRef}
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsDropdownOpen(matchingProducts.length > 0)}
              placeholder="Digite o Código EAN, PLU da Balança ou Nome do Produto..."
              className="w-full pl-12 pr-4 py-2.5 rounded-xl border-2 border-primary/30 bg-card focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 shadow-md text-sm font-bold transition-all"
            />

            {/* DROPDOWN DE BUSCA ATIVA COM FOTO DO PRODUTO */}
            {isDropdownOpen && matchingProducts.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-card/95 backdrop-blur-xl border-2 border-primary/30 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-72 overflow-y-auto no-scrollbar divide-y divide-border/60">
                <div className="px-4 py-2 bg-primary/10 text-xs font-black text-primary uppercase tracking-wider flex justify-between">
                  <span>Resultados da Busca Ativa ({matchingProducts.length})</span>
                  <span>Navegue com ↑ ↓ e pressione Enter</span>
                </div>
                {matchingProducts.map((p, idx) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelectProduct(p)}
                    className={cn(
                      "p-3 flex items-center justify-between cursor-pointer transition-all",
                      idx === selectedIndex ? "bg-primary text-primary-foreground font-semibold shadow-md scale-[1.01]" : "hover:bg-muted/60"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {showProductImages && (
                        p.image ? (
                          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-xl object-cover border border-white/20 shadow-md shrink-0" />
                        ) : (
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold shrink-0", p.type === 'weight' ? "bg-amber-500/20 text-amber-500" : "bg-primary/20 text-primary")}>
                            {p.type === 'weight' ? <Scale className="w-4 h-4" /> : <PackageCheck className="w-4 h-4" />}
                          </div>
                        )
                      )}
                      <div>
                        <div className="font-extrabold text-xs tracking-tight">{p.name}</div>
                        <div className="text-[11px] font-mono opacity-80 mt-0.5">
                          EAN: <span className="font-bold">{p.code}</span> {p.plu && `| PLU: #${p.plu}`} | Est: {p.stock} {p.type === 'weight' ? 'kg' : 'un'}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-black text-base">R$ {p.price.toFixed(2)}</div>
                      <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-black/20">{p.type === 'weight' ? 'Por KG' : 'Por Unidade'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button type="submit" className="px-5 bg-primary text-primary-foreground font-black text-xs rounded-xl shadow-md hover:bg-primary-600 transition-all">
            INCLUIR
          </button>
        </form>

        {/* Visor da Balança Serial Futurista & Atalhos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 shrink-0 z-10">
          <div className="p-3.5 rounded-2xl border border-border bg-card shadow-md relative overflow-hidden">
            <h3 className="font-extrabold text-[10px] text-muted-foreground mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-emerald-500" /> Visor Balança Serial Toledo / Filizola
            </h3>
            <div className="bg-black text-emerald-400 font-mono text-2xl p-2.5 rounded-xl flex justify-between items-center shadow-inner border border-emerald-500/30 mb-2 tracking-widest relative">
              <span className="drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]">{weight.toFixed(3)}</span>
              <span className="text-[10px] font-bold bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-300">KG</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setWeight(0.450)} className="flex-1 py-1 bg-muted hover:bg-primary hover:text-primary-foreground rounded-lg font-bold text-[11px] transition-all">450g</button>
              <button onClick={() => setWeight(1.200)} className="flex-1 py-1 bg-muted hover:bg-primary hover:text-primary-foreground rounded-lg font-bold text-[11px] transition-all">1.2kg</button>
              <button onClick={() => setWeight(0)} className="flex-1 py-1 bg-destructive/10 text-destructive hover:bg-destructive/20 rounded-lg font-bold text-[11px] transition-all">Zerar</button>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl border border-border bg-card shadow-md flex flex-col justify-center">
            <h3 className="font-extrabold text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-500" /> Comandos Rápidos
            </h3>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
              <div className="flex justify-between p-1.5 bg-muted/60 rounded-lg"><span className="text-primary font-black">F2</span><span>Finalizar Venda</span></div>
              <div className="flex justify-between p-1.5 bg-muted/60 rounded-lg"><span className="text-primary font-black">F8</span><span>Canc. Último Item</span></div>
              <div className="flex justify-between p-1.5 bg-muted/60 rounded-lg"><span className="text-primary font-black">F9</span><span>Sangria / Caixa</span></div>
              <div className="flex justify-between p-1.5 bg-muted/60 rounded-lg"><span className="text-primary font-black">ESC</span><span>Limpar / Focar</span></div>
            </div>
          </div>
        </div>

        {/* Seleção de Produtos: MODO CARD (com imagem) OU MODO LISTA (sem imagem) */}
        {(() => {
          const displayProducts = matchingProducts.length > 0
            ? Array.from(new Set([...matchingProducts, ...products]))
            : products;

          if (!showProductImages) {
            // MODO LISTA COMPACTA (QUANDO SELECIONADO SEM IMAGEM)
            return (
              <div className="z-10 flex-1 min-h-0 flex flex-col overflow-hidden bg-card border border-border rounded-2xl shadow-sm">
                <div className="p-3 border-b border-border bg-muted/30 flex justify-between items-center shrink-0">
                  <h3 className="font-extrabold text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-primary" /> Lista de Produtos em Estoque (Modo Lista Sem Imagens)
                  </h3>
                  <span className="text-[11px] text-muted-foreground font-mono">{displayProducts.length} produtos disponíveis</span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-border/60 p-1">
                  {displayProducts.map((p) => {
                    const isFirstMatch = matchingProducts.length > 0 && matchingProducts[0]?.id === p.id;
                    const isSelectedInNav = matchingProducts.length > 0 && matchingProducts[selectedIndex]?.id === p.id;

                    return (
                      <div
                        key={p.id}
                        onClick={() => handleSelectProduct(p)}
                        className={cn(
                          "p-2.5 rounded-xl transition-all cursor-pointer flex justify-between items-center group font-mono text-xs",
                          isFirstMatch
                            ? "bg-primary/20 border-2 border-primary font-black shadow-md text-primary"
                            : isSelectedInNav
                            ? "bg-primary/10 border border-primary/50 text-foreground"
                            : "hover:bg-muted/60 text-foreground"
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-[10px] text-muted-foreground font-bold px-1.5 py-0.5 bg-muted rounded border border-border shrink-0">
                            {p.code} {p.plu && `• #${p.plu}`}
                          </span>
                          <span className="font-bold truncate text-sm">{p.name}</span>
                          {isFirstMatch && (
                            <span className="px-2 py-0.5 bg-primary text-primary-foreground font-black text-[9px] rounded-md uppercase animate-pulse">
                              ⚡ No Leitor
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className="text-muted-foreground text-[11px]">Estoque: {p.stock} {p.type === 'weight' ? 'kg' : 'un'}</span>
                          <span className="font-black text-sm text-emerald-600">R$ {p.price.toFixed(2)}</span>
                          <button
                            type="button"
                            className="px-3 py-1 bg-primary text-primary-foreground font-black text-xs rounded-lg group-hover:bg-primary-600 transition-colors shadow-xs flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> INCLUIR
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          }

          // MODO GRADE DE CARDS COM FOTO (QUANDO SELECIONADO COM IMAGEM)
          const galleryProducts = displayProducts.slice(0, 8);
          return (
            <div className="z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
              <h3 className="font-extrabold text-[11px] text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2 shrink-0">
                <ShoppingCart className="w-3.5 h-3.5 text-primary" /> Seleção Rápida de Produtos
              </h3>
              <div className="grid grid-cols-4 grid-rows-2 gap-2.5 flex-1 min-h-0 overflow-hidden">
                {galleryProducts.map((p) => {
                  const isFirstMatch = matchingProducts.length > 0 && matchingProducts[0]?.id === p.id;
                  const isSelectedInNav = matchingProducts.length > 0 && matchingProducts[selectedIndex]?.id === p.id;
                  const isLastScanned = cart.length > 0 && cart[cart.length - 1]?.id === p.id;

                  return (
                    <div
                      key={p.id}
                      onClick={() => handleSelectProduct(p)}
                      className={cn(
                        "p-2.5 bg-card border rounded-2xl shadow-sm hover:shadow-xl transition-all duration-200 cursor-pointer group flex flex-col justify-between relative overflow-hidden h-full max-h-full",
                        isFirstMatch
                          ? "border-4 border-primary ring-4 ring-primary/50 bg-primary/15 shadow-[0_0_20px_rgba(37,99,235,0.6)] z-30 animate-pulse"
                          : isSelectedInNav
                          ? "border-4 border-primary/80 ring-2 ring-primary/30 bg-primary/10 shadow-xl z-20"
                          : isLastScanned
                          ? "border-2 border-emerald-500 ring-2 ring-emerald-500/30 bg-emerald-500/5 shadow-lg"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      {/* Badge do Produto no Leitor */}
                      {isFirstMatch && (
                        <div className="absolute top-1.5 left-1.5 right-1.5 bg-primary text-primary-foreground text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-xl z-30 flex items-center justify-center gap-1 animate-bounce">
                          <Zap className="w-3 h-3 text-amber-300 fill-amber-300" /> PRODUTO NO LEITOR
                        </div>
                      )}

                      {!isFirstMatch && isLastScanned && (
                        <div className="absolute top-1.5 left-1.5 right-1.5 bg-emerald-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md shadow-md z-30 flex items-center justify-center gap-1">
                          ✓ ÚLTIMO INCLUÍDO
                        </div>
                      )}

                      {/* CONTAINER FOTO DO PRODUTO RECORTE QUADRADO FLEXÍVEL */}
                      <div className="relative overflow-hidden rounded-xl flex-1 min-h-0 w-full bg-muted flex items-center justify-center shrink-0 mb-1.5">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <PackageCheck className="w-8 h-8 text-muted-foreground" />
                        )}
                        <button className="absolute bottom-1 right-1 bg-primary text-primary-foreground p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="shrink-0">
                        <div className={cn("font-extrabold text-xs tracking-tight line-clamp-1 transition-colors", isFirstMatch ? "text-primary font-black" : "group-hover:text-primary")}>
                          {p.name}
                        </div>
                        <div className="flex justify-between items-center mt-0.5">
                          <span className={cn("font-black text-emerald-600", isFirstMatch ? "text-sm" : "text-xs")}>R$ {p.price.toFixed(2)}</span>
                          {p.plu && <span className="text-[9px] font-mono font-extrabold px-1 rounded bg-muted">#{p.plu}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Painel Direito: Cupom Fiscal & Resumo de Venda Premium (BOTÃO FINALIZAR 100% FLUTUANTE E VISÍVEL) */}
      <div className="w-96 bg-card flex flex-col shadow-[-6px_0_20px_-3px_rgba(0,0,0,0.15)] z-20 relative border-l border-border h-full max-h-full overflow-hidden">
        {/* Cupom Header com Botão VER ITENS */}
        <div className="p-3 border-b border-border bg-muted/30 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-base font-black tracking-tight">Cupom Fiscal NFC-e</h2>
            <span className="text-[11px] text-muted-foreground font-mono">Caixa Livre • Operação Ativa</span>
          </div>
          <button
            onClick={() => setShowItemsModal(true)}
            disabled={cart.length === 0}
            className="px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 font-black text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            title="Ver prévia detalhada dos itens da nota fiscal DANFE NFC-e (F7)"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>VER ITENS ({cart.reduce((acc, item) => acc + (item.type === 'unit' ? item.quantity : 1), 0)})</span>
          </button>
        </div>

        {/* Lista de Itens no Carrinho (ROLAGEM INTERNA SEM EXIBIR BARRA DE ROLAGEM) */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-1.5 min-h-0">
          {cart.map((item, index) => (
            <div key={item.cartId} className="flex justify-between items-center p-2 bg-muted/30 hover:bg-muted/60 border border-border/50 rounded-xl transition-all group">
              <div className="flex gap-2 items-center">
                {showProductImages && item.image ? (
                  <img src={item.image} alt={item.name} className="w-8 h-8 rounded-lg object-cover border border-border shrink-0" />
                ) : (
                  <span className="text-muted-foreground font-mono text-[11px] w-4 text-center">{String(index + 1).padStart(2, '0')}</span>
                )}
                <div>
                  <div className="font-bold text-xs leading-tight line-clamp-1">{item.name}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    <span className="font-bold text-primary">{item.quantity} {item.type === 'weight' ? 'kg' : 'un'}</span> x R$ {item.price.toFixed(2)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xs">R$ {item.totalPrice.toFixed(2)}</span>
                <button onClick={() => removeFromCart(item.cartId)} className="text-destructive opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/10 rounded-lg">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 space-y-2 py-10">
              <ShoppingCart className="w-10 h-10 animate-bounce text-primary" />
              <p className="font-bold text-xs">Caixa Pronto para Vendas</p>
              <p className="text-[11px] text-center max-w-[160px]">Digite o código acima ou clique em um produto.</p>
            </div>
          )}
        </div>

        {/* Resumo da Venda Footer (RODAPÉ FLUTUANTE 100% FIXO E VISÍVEL NO RODAPÉ DO PAINEL DIREITO) */}
        <div className="p-3.5 bg-card/95 backdrop-blur-md border-t-2 border-primary/20 space-y-2 shrink-0 shadow-[0_-12px_30px_rgba(0,0,0,0.4)] relative">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-muted-foreground font-medium">
              <span>Subtotal</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground font-medium">
              <span>Descontos Promocionais</span>
              <span className="text-emerald-600 font-bold">R$ 0.00</span>
            </div>
            <div className="w-full h-px bg-border my-1"></div>
            <div className="flex justify-between text-xl font-black text-primary tracking-tight">
              <span>TOTAL</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={() => setShowPayment(true)}
            disabled={cart.length === 0}
            className="w-full py-3.5 bg-primary text-primary-foreground text-base font-black rounded-xl shadow-xl hover:shadow-2xl hover:bg-primary-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            FINALIZAR VENDA (F2)
          </button>
        </div>
      </div>

      {/* MODAIS ROOT (TOTALMENTE FORA DOS PAINÉIS LATERAIS - IMPEDE QUALQUER SOBREPOSIÇÃO DE ELEMENTOS DE BUSCA OU HEADER) */}

      {/* Modal de Pagamento Overlay Ultra Premium */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-primary/40 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 flex flex-col animate-in zoom-in-95 duration-200">
            <div className="border-b border-border pb-4 flex justify-between items-center">
              <h2 className="text-2xl font-black">Pagamento do Pedido</h2>
              <button onClick={() => setShowPayment(false)} className="text-sm font-bold text-muted-foreground hover:text-foreground">Voltar</button>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-3 py-1">
              <div className="text-center py-4 bg-primary/10 rounded-2xl border-2 border-primary/30 shadow-inner">
                <div className="text-xs text-primary font-black uppercase tracking-widest mb-0.5">Total a Pagar</div>
                <div className="text-4xl font-black text-primary">R$ {total.toFixed(2)}</div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => {
                    setPaymentMethod('dinheiro');
                    setReceivedCashInput(total.toFixed(2));
                  }}
                  className={cn("p-3 rounded-2xl border-2 flex items-center justify-between transition-all", paymentMethod === 'dinheiro' ? "border-primary bg-primary/10 shadow-md" : "border-border hover:border-primary/40")}
                >
                  <div className="flex items-center gap-3">
                    <Banknote className="w-6 h-6 text-emerald-500" />
                    <div className="text-left"><div className="font-bold text-sm">Dinheiro (F3)</div></div>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-500">Calcula Troco</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('cartao')}
                  className={cn("p-3 rounded-2xl border-2 flex items-center justify-between transition-all", paymentMethod === 'cartao' ? "border-primary bg-primary/10 shadow-md" : "border-border hover:border-primary/40")}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-6 h-6 text-blue-500" />
                    <div className="text-left"><div className="font-bold text-sm">Cartão Crédito/Débito (F4)</div></div>
                  </div>
                </button>

                <button
                  onClick={() => setPaymentMethod('pix')}
                  className={cn("p-3 rounded-2xl border-2 flex items-center justify-between transition-all", paymentMethod === 'pix' ? "border-primary bg-primary/10 shadow-md" : "border-border hover:border-primary/40")}
                >
                  <div className="flex items-center gap-3">
                    <QrCode className="w-6 h-6 text-teal-500" />
                    <div className="text-left"><div className="font-bold text-sm">PIX (F6)</div></div>
                  </div>
                </button>
              </div>

              {/* Painel do Fluxo de Dinheiro (Valor Recebido & Troco em Tempo Real) */}
              {paymentMethod === 'dinheiro' && (
                <div className="p-4 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-2xl space-y-3 animate-in fade-in duration-200">
                  <div className="text-xs font-black text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                    <Banknote className="w-4 h-4" /> Pagamento em Dinheiro • Troco em Tempo Real
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-muted-foreground block mb-1">Valor Recebido R$:</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        autoFocus
                        value={receivedCashInput}
                        onChange={(e) => setReceivedCashInput(e.target.value)}
                        placeholder={`R$ ${total.toFixed(2)}`}
                        className="w-full p-2.5 font-mono text-xl font-black bg-black text-emerald-400 border border-emerald-500/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-right"
                      />
                    </div>

                    <div className="bg-black/60 p-2.5 rounded-xl border border-emerald-500/30 flex flex-col justify-center text-right">
                      <div className="text-[10px] text-muted-foreground font-bold uppercase">Troco a Devolver</div>
                      {(() => {
                        const rec = parseFloat(receivedCashInput) || 0;
                        const change = rec - total;
                        return (
                          <div className={cn("font-mono font-black text-2xl tracking-tight", change >= 0 ? "text-emerald-400" : "text-destructive")}>
                            {change >= 0 ? `R$ ${change.toFixed(2)}` : `Faltam R$ ${Math.abs(change).toFixed(2)}`}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Atalhos Rápidos de Cédulas */}
                  <div className="flex gap-1.5 pt-1">
                    <span className="text-[10px] font-bold text-muted-foreground self-center">Notas:</span>
                    {[10, 20, 50, 100, 200].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setReceivedCashInput(val.toFixed(2))}
                        className="px-2 py-1 bg-emerald-500/20 hover:bg-emerald-500 hover:text-white text-emerald-600 font-mono font-black text-xs rounded-lg transition-colors"
                      >
                        R$ {val}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setReceivedCashInput(total.toFixed(2))}
                      className="px-2 py-1 bg-primary/20 text-primary font-mono font-bold text-xs rounded-lg hover:bg-primary/30"
                    >
                      Exato
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-border space-y-2">
              {(paymentMethod === 'cartao' || paymentMethod === 'pix') && (
                <button
                  type="button"
                  onClick={startTefProcess}
                  className="w-full py-3 bg-primary text-primary-foreground text-sm font-black rounded-2xl shadow-lg hover:bg-primary-600 transition-all flex justify-center items-center gap-2 animate-pulse"
                >
                  <CreditCard className="w-5 h-5 text-amber-300" /> ENVIAR R$ {total.toFixed(2)} PARA A MAQUININHA (TEF / PINPAD)
                </button>
              )}

              <button
                onClick={finalizeSale}
                disabled={!paymentMethod || (paymentMethod === 'dinheiro' && (parseFloat(receivedCashInput) || 0) < total)}
                className="w-full py-4 bg-emerald-600 text-white text-lg font-black rounded-2xl shadow-xl hover:bg-emerald-700 transition-all disabled:opacity-50 flex justify-center items-center gap-3 disabled:cursor-not-allowed"
              >
                <Printer className="w-6 h-6" /> FINALIZAR VENDA E EMITIR NFC-E
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ VISOR INTERATIVO TEF / MAQUININHA PINPAD OVERLAY ═══ */}
      {isProcessingTef && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[999999] flex items-center justify-center p-4">
          <div className="bg-card border-4 border-primary/60 rounded-3xl max-w-md w-full p-8 shadow-2xl space-y-6 text-center animate-in zoom-in-95 duration-200 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-emerald-500 to-amber-500 animate-pulse"></div>

            <div className="flex justify-between items-center border-b border-border pb-3">
              <span className="text-xs font-mono font-bold text-muted-foreground uppercase">TEF / PINPAD GERENCIADO</span>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-md border border-emerald-500/30">ONLINE</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-muted-foreground font-black uppercase tracking-widest block">Valor a Cobrar no Terminal</span>
              <h2 className="text-4xl font-black text-primary font-mono drop-shadow-[0_0_15px_rgba(37,99,235,0.5)]">R$ {total.toFixed(2)}</h2>
            </div>

            {/* STATUS STEPS DO TEF */}
            <div className="p-6 bg-black/80 rounded-2xl border border-primary/30 space-y-4 shadow-inner">
              {tefStep === 'CONNECTING' && (
                <div className="space-y-2 animate-pulse">
                  <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-sm font-bold text-primary">Conectando ao PinPad (COM3)...</p>
                </div>
              )}

              {tefStep === 'WAITING_CARD' && (
                <div className="space-y-2 animate-bounce">
                  <CreditCard className="w-12 h-12 text-amber-400 mx-auto" />
                  <p className="text-sm font-black text-foreground">APROXIME OU INSIRA O CARTÃO / ESCANEIE O QR CODE PIX</p>
                </div>
              )}

              {tefStep === 'ENTER_PASSWORD' && (
                <div className="space-y-2">
                  <Lock className="w-10 h-10 text-emerald-400 mx-auto animate-pulse" />
                  <p className="text-sm font-black text-emerald-400">DIGITE A SENHA NO PINPAD...</p>
                </div>
              )}

              {tefStep === 'APPROVED' && tefResult && (
                <div className="space-y-3 animate-in zoom-in duration-300">
                  <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
                    <Check className="w-8 h-8 stroke-[3]" />
                  </div>
                  <h3 className="text-xl font-black text-emerald-400 uppercase tracking-tight">✓ TRANSAÇÃO APROVADA!</h3>
                  <div className="text-xs font-mono bg-muted/30 p-2 rounded-xl text-muted-foreground space-y-0.5 border border-border">
                    <div className="flex justify-between"><span>Bandeira:</span><span className="font-bold text-foreground">{tefResult.cardBrand}</span></div>
                    <div className="flex justify-between"><span>NSU TEF:</span><span className="font-bold text-foreground">{tefResult.nsu}</span></div>
                    <div className="flex justify-between"><span>Cód. Autorização:</span><span className="font-bold text-foreground">{tefResult.authCode}</span></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAÇÃO DE PESAGEM DA BALANÇA (NÃO COMPUTA AUTOMÁTICO) */}
      {scaleProductModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-primary/40 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-extrabold text-lg flex items-center gap-2 text-primary">
                <Scale className="w-6 h-6 text-emerald-500" /> Confirmação de Pesagem na Balança
              </h3>
              <button onClick={() => setScaleProductModal(null)} className="text-xs text-muted-foreground hover:text-foreground font-bold">Cancelar (ESC)</button>
            </div>

            <div className="flex items-center gap-4 p-4 bg-muted/40 rounded-2xl border border-border">
              {scaleProductModal.image ? (
                <img src={scaleProductModal.image} alt={scaleProductModal.name} className="w-16 h-16 rounded-xl object-cover border border-border shadow-md" />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold">
                  <Scale className="w-8 h-8" />
                </div>
              )}
              <div>
                <h4 className="font-black text-base">{scaleProductModal.name}</h4>
                <div className="text-xs text-muted-foreground font-mono">PLU Balança: #{scaleProductModal.plu || scaleProductModal.code}</div>
                <div className="text-sm font-bold text-emerald-600 mt-1">Preço: R$ {scaleProductModal.price.toFixed(2)} / KG</div>
              </div>
            </div>

            <form onSubmit={confirmScaleWeight} className="space-y-4">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-1 block">
                  Peso Registrado na Balança (KG)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    autoFocus
                    required
                    value={scaleWeightInput}
                    onChange={(e) => setScaleWeightInput(e.target.value)}
                    className="w-full p-4 font-mono text-3xl font-black bg-black text-emerald-400 border-2 border-emerald-500/50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 text-center"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-400 bg-emerald-500/20 px-2 py-1 rounded">KG</span>
                </div>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs font-semibold text-amber-600">
                ⚖️ Aguardando confirmação da pesagem no prato da balança serial.
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setScaleProductModal(null)}
                  className="flex-1 py-3 border border-border rounded-xl font-bold text-sm hover:bg-muted"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex text-white font-extrabold text-sm rounded-xl shadow-lg bg-emerald-600 hover:bg-emerald-700 transition-all justify-center items-center gap-2 p-3 flex-1"
                >
                  <Scale className="w-4 h-4" /> CONFIRMAR PESAGEM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL POPUP: PRÉVIA DETALHADA DOS ITENS DO CUPOM FISCAL DANFE NFC-E COM EXCLUSÃO DE PRODUTOS */}
      {showItemsModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-primary/40 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start border-b border-border pb-3 shrink-0">
              <div>
                <h3 className="font-black text-lg tracking-tight flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" /> Prévia do Cupom Fiscal DANFE NFC-e
                </h3>
                <p className="text-xs text-muted-foreground">
                  Lista completa de produtos como será impressa na Nota Fiscal com opção de exclusão
                </p>
              </div>
              <button
                onClick={() => setShowItemsModal(false)}
                className="p-2 hover:bg-muted rounded-xl transition-all text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Corpo do Cupom Fiscal Térmico Impresso COM BARRA DE ROLAGEM VISÍVEL PARA VER TODOS OS ITENS */}
            <div className="bg-muted/40 p-4 rounded-2xl border border-border flex-1 overflow-y-auto pr-3 font-mono space-y-4 text-xs max-h-[60vh] divide-y divide-border/50">
              {/* Cabeçalho Comercial da Loja */}
              <div className="text-center space-y-1 pb-3">
                <div className="font-black text-sm tracking-widest uppercase text-foreground">{storeSettings.name || 'MERCADO MODELO PRO'}</div>
                <div className="text-[10px] text-muted-foreground">CNPJ: 12.345.678/0001-90 • IE: 109.876.543.110</div>
                <div className="text-[10px] text-muted-foreground">RUA DO COMÉRCIO, 1000 - CENTRO - BRASIL</div>
                <div className="text-[10px] font-extrabold text-primary pt-1 flex items-center justify-center gap-1">
                  <span>DANFE NFC-e - Documento Auxiliar da Nota Fiscal</span>
                </div>
              </div>

              {/* Tabela de Itens (Com Barra de Rolagem Ativa para Acessar 100% dos Produtos) */}
              <div className="space-y-2 pt-3">
                <div className="flex justify-between font-bold text-[11px] uppercase border-b border-border pb-1.5 text-muted-foreground sticky top-0 bg-card/90 backdrop-blur-md p-1 rounded-lg z-10 shadow-sm">
                  <span className="w-8">Item</span>
                  <span className="flex-1">Código & Descrição</span>
                  <span className="w-24 text-center">Qtd x Vlr</span>
                  <span className="w-20 text-right">Total</span>
                  <span className="w-8 text-center">Ação</span>
                </div>

                {cart.map((item, idx) => (
                  <div key={item.cartId} className="flex justify-between items-center py-2 border-b border-border/40 hover:bg-card/60 px-1 rounded-lg transition-all group">
                    <span className="w-8 font-black text-muted-foreground">{String(idx + 1).padStart(3, '0')}</span>
                    <div className="flex-1 pr-2">
                      <div className="font-extrabold text-foreground">{item.name}</div>
                      <div className="text-[10px] opacity-70">Cod: {item.code} {item.plu && `| PLU: #${item.plu}`}</div>
                    </div>
                    <div className="w-24 text-center">
                      <span className="font-bold text-primary">{item.quantity} {item.type === 'weight' ? 'kg' : 'un'}</span>
                      <div className="text-[10px] opacity-70">x R$ {item.price.toFixed(2)}</div>
                    </div>
                    <span className="w-20 text-right font-black text-emerald-600">R$ {item.totalPrice.toFixed(2)}</span>
                    <div className="w-8 text-center">
                      <button
                        onClick={() => removeFromCart(item.cartId)}
                        title="Excluir item da nota fiscal"
                        className="p-1.5 text-destructive hover:bg-destructive/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {cart.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground italic">
                    Nenhum item no cupom fiscal.
                  </div>
                )}
              </div>

              {/* Totais e Tributos */}
              {cart.length > 0 && (
                <div className="pt-3 border-t border-dashed border-border space-y-1.5 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>QTD. TOTAL DE ITENS</span>
                    <span>{cart.reduce((acc, item) => acc + (item.type === 'unit' ? item.quantity : 1), 0)}</span>
                  </div>
                  <div className="flex justify-between font-black text-sm text-primary">
                    <span>VALOR TOTAL R$</span>
                    <span>R$ {total.toFixed(2)}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground pt-1">
                    Tributos Totais Incidentes (Lei Federal 12.741/2012): R$ {(total * 0.1345).toFixed(2)} (13.45%)
                  </div>
                </div>
              )}
            </div>

            {/* Rodapé de Ações do Popup */}
            <div className="flex gap-3 pt-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowItemsModal(false)}
                className="flex-1 py-3 border border-border rounded-xl font-extrabold text-xs hover:bg-muted transition-all"
              >
                FECHAR (ESC)
              </button>
              <button
                type="button"
                onClick={() => {
                  alert('Imprimindo prévia do Cupom Fiscal DANFE NFC-e em impressora térmica...');
                }}
                disabled={cart.length === 0}
                className="flex-1 py-3 bg-primary text-primary-foreground font-black text-xs rounded-xl shadow-lg hover:bg-primary-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Printer className="w-4 h-4" /> IMPRIMIR PRÉVIA DO CUPOM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          MÓDULO STANDBY — TELA PROFISSIONAL DE GRANDE REDE DE SUPERMERCADOS
          Design inspirado em Carrefour, GPA Pão de Açúcar, Atacadão, Sam's Club
          ═══════════════════════════════════════════════════════════════════ */}
      {isStandby && (
        <div
          onClick={() => {
            setIsStandby(false);
            setTimeout(() => searchInputRef.current?.focus(), 50);
          }}
          className="fixed inset-0 z-[999999] overflow-hidden select-none cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #0a0e1a 0%, #0f172a 35%, #020617 70%, #0c1220 100%)',
          }}
        >
          {/* ─── FUNDO DECORATIVO: Padrão geométrico sutil ─── */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
          <div className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full bg-blue-600/5 blur-[150px]" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-emerald-600/5 blur-[150px]" />

          {/* ─── BARRA SUPERIOR PREMIUM ─── */}
          <div className="relative z-10 flex items-center justify-between px-10 py-5">
            {/* Logo + Nome da Loja */}
            <div className="flex items-center gap-5">
              <div className="relative">
                {storeSettings.logo ? (
                  <img src={storeSettings.logo} alt="Logo" className="w-16 h-16 rounded-2xl object-cover shadow-2xl ring-2 ring-white/10" />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-2xl ring-2 ring-blue-400/30">
                    <ShoppingCart className="w-8 h-8 text-white" />
                  </div>
                )}
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse" />
              </div>
              <div>
                <h1 className="font-black text-3xl text-white tracking-tight leading-none">{storeSettings.name || 'MERCADO MODELO PRO'}</h1>
                <div className="flex items-center gap-2.5 mt-1.5">
                  <span className="px-2.5 py-0.5 bg-emerald-500/15 text-emerald-400 text-[10px] font-black uppercase tracking-[0.15em] rounded-md border border-emerald-500/20">
                    ● Caixa Livre
                  </span>
                  <span className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase">Pronto para atendimento</span>
                </div>
              </div>
            </div>

            {/* Relógio Digital Premium */}
            <div className="text-right flex items-center gap-6">
              <div>
                <div className="font-mono text-5xl font-black text-white tracking-[0.08em] leading-none tabular-nums" style={{ textShadow: '0 0 30px rgba(59,130,246,0.4)' }}>
                  {currentTime}
                </div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1.5 text-right">
                  {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
                </div>
              </div>
            </div>
          </div>

          {/* ─── SEPARADOR DE LINHA LUMINOSA ─── */}
          <div className="relative z-10 mx-10">
            <div className="h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />
          </div>

          {/* ─── ÁREA PRINCIPAL: CARROSSEL DE OFERTAS OU MENSAGEM DE BOAS-VINDAS ─── */}
          <div className="relative z-10 flex-1 flex items-center justify-center px-10 py-6" style={{ height: 'calc(100vh - 200px)' }}>
            {(() => {
              // Filtra apenas produtos marcados como oferta pelo Admin/Gerente
              const promoList = products.filter(p => p.isPromo);

              // SE AS OFERTAS ESTIVEREM DESATIVADAS: Exibe a Logo em Destaque + Mensagem Configurável ("Bem Vindo Cliente Amigo!")
              if (promoList.length === 0) {
                return (
                  <div className="max-w-3xl w-full text-center space-y-8 animate-in zoom-in-95 duration-500 my-auto">
                    {/* Logotipo Grande com Efeito Glow */}
                    <div className="relative inline-block">
                      <div className="absolute inset-0 bg-blue-500/20 rounded-3xl blur-3xl" />
                      {storeSettings.logo ? (
                        <img
                          src={storeSettings.logo}
                          alt="Logo"
                          className="w-36 h-36 rounded-3xl object-cover border-4 border-white/20 shadow-[0_0_60px_rgba(37,99,235,0.4)] relative z-10 mx-auto ring-4 ring-primary/30"
                        />
                      ) : (
                        <div className="w-36 h-36 rounded-3xl bg-gradient-to-br from-blue-600 to-blue-900 border-4 border-white/20 shadow-[0_0_60px_rgba(37,99,235,0.5)] relative z-10 mx-auto flex items-center justify-center ring-4 ring-primary/30">
                          <ShoppingCart className="w-16 h-16 text-white" />
                        </div>
                      )}
                    </div>

                    {/* Nome do Mercado & Mensagem de Boas-Vindas */}
                    <div className="space-y-4">
                      <h2 className="text-2xl font-black text-blue-400 tracking-widest uppercase">
                        {storeSettings.name || 'MERCADO MODELO PRO'}
                      </h2>
                      <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight leading-tight drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
                        {storeSettings.standbyWelcomeMessage || 'Bem Vindo Cliente Amigo!'}
                      </h1>
                      <p className="text-slate-400 text-sm md:text-base font-medium max-w-xl mx-auto">
                        Agradecemos a sua preferência • Sempre o melhor atendimento e os melhores preços para você e sua família!
                      </p>
                    </div>

                    <div className="pt-2">
                      <span className="px-6 py-2.5 bg-emerald-500/15 text-emerald-400 font-black text-xs uppercase tracking-widest rounded-full border border-emerald-500/30 shadow-lg">
                        ● CAIXA OPERACIONAL • PRONTO PARA ATENDIMENTO
                      </span>
                    </div>
                  </div>
                );
              }

              // SE HOUVER OFERTAS ATIVAS: Exibe o Carrossel Dinâmico de Promoções
              const promoProduct = promoList[promoIndex % promoList.length];
              const originalPrice = promoProduct.price;
              const salePrice = promoProduct.promoPrice || Number((promoProduct.price * 0.8).toFixed(2));
              const discount = Math.round(((originalPrice - salePrice) / originalPrice) * 100);

              // Produtos vizinhos para mini-cards laterais
              const prevProduct = promoList[(promoIndex - 1 + promoList.length) % promoList.length];
              const nextProduct = promoList[(promoIndex + 1) % promoList.length];

              return (
                <div className="flex items-center gap-8 max-w-7xl w-full h-full">

                  {/* Mini Card Esquerdo (Próximo produto) */}
                  <div className="hidden lg:flex w-56 shrink-0 flex-col bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-4 gap-3 opacity-40 hover:opacity-60 transition-opacity duration-500">
                    {showPromoImages && (
                      <div className="aspect-square rounded-xl overflow-hidden bg-black/30">
                        {prevProduct.image ? (
                          <img src={prevProduct.image} alt={prevProduct.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><PackageCheck className="w-10 h-10 text-slate-700" /></div>
                        )}
                      </div>
                    )}
                    <p className="text-white/60 text-xs font-bold truncate">{prevProduct.name}</p>
                    <p className="text-emerald-400/60 text-sm font-black">R$ {prevProduct.price.toFixed(2)}</p>
                  </div>

                  {/* ═══ CARD PRINCIPAL DE DESTAQUE ═══ */}
                  <div className="flex-1 h-full max-h-[520px] bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-xl rounded-3xl border border-white/[0.08] shadow-[0_20px_80px_rgba(0,0,0,0.5)] overflow-hidden flex relative">

                    {/* Badge de Desconto */}
                    <div className="absolute top-0 left-0 z-20">
                      <div className="bg-gradient-to-r from-red-600 to-red-500 text-white font-black text-sm px-6 py-2.5 rounded-br-2xl shadow-lg flex items-center gap-2" style={{ clipPath: 'polygon(0 0, 100% 0, 92% 100%, 0 100%)' }}>
                        <Sparkles className="w-4 h-4" />
                        <span>-{discount}% OFF</span>
                      </div>
                    </div>

                    {/* Badge de Categoria */}
                    <div className="absolute top-4 right-5 z-20">
                      <span className="px-3 py-1 bg-white/10 backdrop-blur-md text-white/80 text-[10px] font-bold uppercase tracking-widest rounded-full border border-white/10">
                        {promoProduct.type === 'weight' ? '⚖️ Pesável' : '📦 Unitário'}
                      </span>
                    </div>

                    {/* Imagem do Produto (Lado Esquerdo - CONDICIONAL) */}
                    {showPromoImages && (
                      <div className="w-[45%] relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-slate-950/60 z-10" />
                        {promoProduct.image ? (
                          <img
                            key={promoIndex}
                            src={promoProduct.image}
                            alt={promoProduct.name}
                            className="w-full h-full object-cover transition-all duration-700"
                            style={{ animation: 'fadeInScale 0.7s ease-out' }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                            <PackageCheck className="w-24 h-24 text-slate-700" />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Informações do Produto (Lado Direito ou Centralizado se sem Imagem) */}
                    <div className={cn("p-8 flex flex-col justify-center relative z-10", showPromoImages ? "w-[55%]" : "w-full text-center items-center")}>
                      <div className="space-y-1.5 mb-6">
                        <div className="flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-blue-400" />
                          <span className="text-blue-400 text-[11px] font-black uppercase tracking-[0.2em]">Oferta Especial do Dia</span>
                        </div>
                        <h2
                          key={promoIndex}
                          className="text-4xl font-black text-white leading-[1.1] tracking-tight"
                          style={{ animation: 'fadeInUp 0.5s ease-out' }}
                        >
                          {promoProduct.name}
                        </h2>
                        <p className="text-slate-500 text-xs font-mono tracking-wide">
                          Cód: {promoProduct.code} {promoProduct.plu && `• PLU #${promoProduct.plu}`}
                        </p>
                      </div>

                      {/* Bloco de Preço Estilo Tabloide */}
                      <div className="bg-slate-950/60 rounded-2xl border border-white/[0.06] p-6 space-y-3 mb-5">
                        <div className="flex items-center gap-3">
                          <span className="text-slate-500 text-sm line-through font-bold">De: R$ {originalPrice.toFixed(2)}</span>
                          <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-[10px] font-black rounded uppercase">Economize R$ {(originalPrice - salePrice).toFixed(2)}</span>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-emerald-400 text-lg font-bold">R$</span>
                          <span
                            key={promoIndex}
                            className="text-7xl font-black text-emerald-400 leading-none tabular-nums tracking-tight"
                            style={{ textShadow: '0 0 40px rgba(16,185,129,0.3)', animation: 'fadeInUp 0.6s ease-out' }}
                          >
                            {salePrice.toFixed(2).split('.')[0]}
                          </span>
                          <span className="text-emerald-400 text-3xl font-black">,{salePrice.toFixed(2).split('.')[1]}</span>
                          <span className="text-slate-500 text-sm font-bold ml-1">/{promoProduct.type === 'weight' ? 'kg' : 'un'}</span>
                        </div>
                      </div>

                      {/* Indicadores de progresso (dots) */}
                      <div className="flex items-center gap-2">
                        {products.slice(0, Math.min(8, products.length)).map((_, i) => (
                          <div
                            key={i}
                            className={`h-1 rounded-full transition-all duration-500 ${i === (promoIndex % Math.min(8, products.length)) ? 'w-8 bg-blue-500' : 'w-2 bg-white/10'}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Mini Card Direito (Próximo produto) */}
                  <div className="hidden lg:flex w-56 shrink-0 flex-col bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-4 gap-3 opacity-40 hover:opacity-60 transition-opacity duration-500">
                    {showPromoImages && (
                      <div className="aspect-square rounded-xl overflow-hidden bg-black/30">
                        {nextProduct.image ? (
                          <img src={nextProduct.image} alt={nextProduct.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><PackageCheck className="w-10 h-10 text-slate-700" /></div>
                        )}
                      </div>
                    )}
                    <p className="text-white/60 text-xs font-bold truncate">{nextProduct.name}</p>
                    <p className="text-emerald-400/60 text-sm font-black">R$ {nextProduct.price.toFixed(2)}</p>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* ─── BARRA INFERIOR PREMIUM ─── */}
          <div className="relative z-10 px-10 pb-5 flex items-center justify-between">
            {/* Ticker de Informação */}
            <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold">
              <span className="px-2 py-1 bg-white/5 rounded-md border border-white/5 text-[10px] font-mono">PDV v2.0</span>
              <span>•</span>
              <span>Aceitamos: Dinheiro, PIX, Crédito & Débito</span>
              <span>•</span>
              <span>Wi-Fi Gratuito para Clientes</span>
            </div>

            {/* CTA de Ativação */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.04] backdrop-blur-sm border border-white/[0.08] rounded-full">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-slate-400 text-xs font-bold tracking-wide">Toque para iniciar atendimento</span>
              </div>
            </div>
          </div>

          {/* Animações Customizadas (CSS-in-JS) */}
          <style>{`
            @keyframes fadeInScale { from { opacity: 0; transform: scale(1.05); } to { opacity: 1; transform: scale(1); } }
            @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
          `}</style>
        </div>
      )}
      {/* MODAL 0: VINCULAÇÃO E INSTALAÇÃO INICIAL DO COMPUTADOR AO TERMINAL DE CAIXA */}
      {!pairedTerminalId && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-lg z-[999999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-amber-500/50 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="text-center space-y-2 border-b border-border pb-4">
              <div className="w-14 h-14 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/30">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-foreground">Instalação & Ativação de Caixa</h2>
              <p className="text-xs text-muted-foreground">
                Este computador ainda não está vinculado a nenhum terminal. Selecione o caixa e digite a senha configurada no Admin.
              </p>
            </div>

            {pairingError && (
              <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-xs font-bold rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{pairingError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPairingError('');
                const ok = pairTerminal(selectedTerminalToPair, pairingPassword);
                if (!ok) {
                  setPairingError('Senha incorreta! Verifique a senha do terminal configurada em Admin > Caixas.');
                }
              }}
              className="space-y-4 text-xs font-bold"
            >
              <div>
                <label className="text-muted-foreground block mb-1">Selecione o Número do Caixa para Este Computador:</label>
                <select
                  value={selectedTerminalToPair}
                  onChange={(e) => setSelectedTerminalToPair(e.target.value)}
                  className="w-full p-3 bg-muted/40 border border-border rounded-xl font-bold text-sm"
                >
                  {registerTerminals.map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.location})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-muted-foreground block mb-1">Senha de Ativação do Terminal (Atribuída pelo Admin):</label>
                <input
                  type="password"
                  required
                  placeholder="Digite a senha (ex: cx101)"
                  value={pairingPassword}
                  onChange={(e) => setPairingPassword(e.target.value)}
                  className="w-full p-3 bg-black text-amber-400 font-mono font-bold text-base border border-amber-500/50 rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-black text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" /> VINCULAR E ATIVAR CAIXA NESTE COMPUTADOR
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: ABERTURA DE CAIXA (OBRIGATÓRIO QUANDO NÃO HÁ SESSÃO ATIVA) */}
      {(cashModalMode === 'OPEN' || (pairedTerminalId && !activeCashSession && !isStandby)) && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-primary/50 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <div>
                <h3 className="font-black text-lg tracking-tight flex items-center gap-2 text-primary">
                  <Unlock className="w-5 h-5 text-emerald-500" /> Abertura de Caixa (Entrada)
                </h3>
                <p className="text-xs text-muted-foreground">Registre o valor do fundo de troco inicial em dinheiro</p>
              </div>
            </div>

            <div className="p-3 bg-primary/10 rounded-2xl border border-primary/30 text-xs font-bold space-y-1">
              <div className="flex justify-between"><span className="text-muted-foreground">Operador Responsável:</span><span className="text-primary">{currentUser?.name || 'Ana Souza'}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Terminal:</span><span>Caixa 01</span></div>
            </div>

            <form onSubmit={handleOpenCash} className="space-y-4">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-1 block">
                  Valor do Fundo de Troco Inicial R$
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    autoFocus
                    required
                    value={initialFloatInput}
                    onChange={(e) => setInitialFloatInput(e.target.value)}
                    className="w-full p-4 font-mono text-3xl font-black bg-black text-emerald-400 border-2 border-primary/50 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/20 text-center"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-400 bg-emerald-500/20 px-2 py-1 rounded">R$</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-primary text-primary-foreground text-base font-black rounded-xl shadow-xl hover:bg-primary-600 transition-all flex items-center justify-center gap-2"
              >
                <Unlock className="w-5 h-5" /> ABRIR CAIXA E INICIAR VENDAS
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: MOVIMENTAÇÃO DE CAIXA (SANGRIA / SUPRIMENTO) */}
      {cashModalMode === 'MOVEMENT' && activeCashSession && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-primary/40 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <h3 className="font-black text-lg tracking-tight flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-amber-500" /> Movimentação de Caixa (F9)
              </h3>
              <button onClick={() => setCashModalMode(null)} className="p-1.5 hover:bg-muted rounded-xl text-muted-foreground"><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMovementType('WITHDRAWAL')}
                className={cn("py-3 rounded-xl font-black text-xs transition-all border flex items-center justify-center gap-1.5", movementType === 'WITHDRAWAL' ? "bg-destructive text-white border-destructive shadow-md" : "border-border text-muted-foreground hover:bg-muted")}
              >
                💸 SANGRIA (- RETIRADA)
              </button>
              <button
                type="button"
                onClick={() => setMovementType('ADDITION')}
                className={cn("py-3 rounded-xl font-black text-xs transition-all border flex items-center justify-center gap-1.5", movementType === 'ADDITION' ? "bg-emerald-600 text-white border-emerald-600 shadow-md" : "border-border text-muted-foreground hover:bg-muted")}
              >
                💵 SUPRIMENTO (+ ENTRADA)
              </button>
            </div>

            <form onSubmit={handleCashMovement} className="space-y-4">
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-1 block">
                  Valor da Movimentação R$
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    autoFocus
                    required
                    value={movementAmountInput}
                    onChange={(e) => setMovementAmountInput(e.target.value)}
                    className="w-full p-4 font-mono text-3xl font-black bg-black text-amber-400 border-2 border-primary/30 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/20 text-center"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-400 bg-amber-500/20 px-2 py-1 rounded">R$</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setCashModalMode(null)} className="flex-1 py-3 border border-border rounded-xl font-bold text-xs hover:bg-muted">CANCELAR</button>
                <button type="submit" className="flex-1 py-3 bg-primary text-primary-foreground font-black text-xs rounded-xl shadow-lg hover:bg-primary-600">CONFIRMAR MOVIMENTAÇÃO</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: FECHAMENTO E CONFERÊNCIA DE CAIXA COM LIBERAÇÃO OBRIGATÓRIA DE GERENTE OU ADMIN */}
      {cashModalMode === 'CLOSE' && activeCashSession && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-[99999] flex items-center justify-center p-4">
          <div className="bg-card border-2 border-primary/50 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col relative overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start border-b border-border pb-3 shrink-0">
              <div>
                <h3 className="font-black text-xl tracking-tight flex items-center gap-2 text-destructive">
                  <Lock className="w-6 h-6 text-destructive" /> Fechamento e Conferência de Caixa
                </h3>
                <p className="text-xs text-muted-foreground">Exige conferência da gaveta e liberação por senha do Gerente ou Administrador</p>
              </div>
              <button onClick={() => setCashModalMode(null)} className="p-2 hover:bg-muted rounded-xl text-muted-foreground"><X className="w-5 h-5" /></button>
            </div>

            {/* Painel do Relatório de Conferência do Operador */}
            <div className="bg-muted/40 p-4 rounded-2xl border border-border space-y-2 text-xs font-mono shrink-0">
              <div className="flex justify-between"><span className="text-muted-foreground">Operador de Turno:</span><span className="font-bold text-foreground">{activeCashSession.operatorName}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Abertura:</span><span>{activeCashSession.openedAt}</span></div>
              <div className="w-full h-px bg-border my-1"></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Fundo de Troco Inicial:</span><span>R$ {activeCashSession.initialFloat.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Vendas em Dinheiro:</span><span className="text-emerald-500 font-bold">+ R$ {activeCashSession.totalSalesCash.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Suprimentos (+):</span><span>+ R$ {activeCashSession.additions.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Sangrias (-):</span><span className="text-destructive font-bold">- R$ {activeCashSession.withdrawals.toFixed(2)}</span></div>
              <div className="w-full h-px bg-border my-1"></div>
              <div className="flex justify-between text-sm font-black text-primary">
                <span>TOTAL ESPERADO EM GAVETA R$:</span>
                <span>R$ {activeCashSession.expectedCash.toFixed(2)}</span>
              </div>
            </div>

            <form onSubmit={handleCloseCashSubmit} className="space-y-3 flex-1 overflow-y-auto pr-1 no-scrollbar">
              {/* Passo 1: Informar valor contado na gaveta pelo operador */}
              <div className="space-y-1">
                <label className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground block">
                  Valor Contado na Gaveta R$ (Operador)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={reportedCashInput}
                    onChange={(e) => setReportedCashInput(e.target.value)}
                    className="w-full p-3 font-mono text-2xl font-black bg-black text-emerald-400 border border-primary/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-center"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-400">R$</span>
                </div>
                {/* Indicador de Quebra / Sobra */}
                {(() => {
                  const rep = parseFloat(reportedCashInput) || 0;
                  const diff = rep - activeCashSession.expectedCash;
                  return (
                    <div className={cn("p-2 rounded-xl text-xs font-bold flex justify-between items-center mt-1", diff === 0 ? "bg-emerald-500/10 text-emerald-500" : diff < 0 ? "bg-destructive/10 text-destructive" : "bg-amber-500/10 text-amber-500")}>
                      <span>{diff === 0 ? '✓ Caixa Zerado (Sem Diferença)' : diff < 0 ? '⚠️ Quebra / Falta de Caixa:' : '💵 Sobra de Caixa:'}</span>
                      <span className="font-mono text-sm font-black">R$ {Math.abs(diff).toFixed(2)}</span>
                    </div>
                  );
                })()}
              </div>

              {/* Passo 2: Liberação Gerencial Obrigatória (Seleção do Gerente/Admin e Senha) */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-2">
                <div className="text-xs font-black text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Liberação por Gerente ou Administrador
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-muted-foreground block">Selecionar Gerente/Admin Responsável:</label>
                  <select
                    value={supervisorUser?.id || ''}
                    onChange={(e) => {
                      const found = users.find(u => u.id === e.target.value);
                      if (found) setSupervisorUser(found);
                    }}
                    className="w-full p-2 bg-card border border-border rounded-xl text-xs font-bold"
                  >
                    {users.filter(u => u.role === 'ADMIN' || u.role === 'GERENTE').map(u => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role === 'ADMIN' ? '👑 Admin' : '👔 Gerente'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-muted-foreground block">Digite a Senha do Gerente/Admin:</label>
                  <input
                    type="password"
                    placeholder="Senha de Liberação (ex: admin123 ou gerente123)"
                    required
                    value={supervisorPasswordInput}
                    onChange={(e) => setSupervisorPasswordInput(e.target.value)}
                    className="w-full p-2.5 bg-card border border-border rounded-xl text-sm font-mono font-bold focus:outline-none focus:border-primary"
                  />
                  <div className="flex gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setSupervisorPasswordInput('admin123')}
                      className="px-2 py-0.5 bg-primary/20 text-primary font-mono text-[10px] rounded hover:bg-primary/30"
                    >
                      Preencher admin123
                    </button>
                    <button
                      type="button"
                      onClick={() => setSupervisorPasswordInput('gerente123')}
                      className="px-2 py-0.5 bg-primary/20 text-primary font-mono text-[10px] rounded hover:bg-primary/30"
                    >
                      Preencher gerente123
                    </button>
                  </div>
                </div>

                {supervisorError && (
                  <div className="p-2 bg-destructive text-white rounded-lg text-xs font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" /> {supervisorError}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setCashModalMode(null)} className="flex-1 py-3 border border-border rounded-xl font-bold text-xs hover:bg-muted">CANCELAR</button>
                <button type="submit" className="flex-1 py-3 bg-destructive text-white font-black text-xs rounded-xl shadow-lg hover:bg-destructive/90 flex items-center justify-center gap-1.5">
                  <Lock className="w-4 h-4" /> APROVAR E FECHAR CAIXA
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
