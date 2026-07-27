import { useState } from 'react';
import { useStore, type UserRole } from '../../store/useStore';
import { Settings as SettingsIcon, Store, Palette, UserPlus, Users, Upload, ShieldCheck, Check } from 'lucide-react';

const COLOR_PALETTES = [
  { name: 'Azul Pro (Padrão)', hex: '#2563eb', bgClass: 'bg-blue-600' },
  { name: 'Verde Esmeralda', hex: '#10b981', bgClass: 'bg-emerald-500' },
  { name: 'Roxo Neon', hex: '#8b5cf6', bgClass: 'bg-purple-500' },
  { name: 'Vermelho Rubi', hex: '#ef4444', bgClass: 'bg-red-500' },
  { name: 'Laranja Ouro', hex: '#f97316', bgClass: 'bg-orange-500' },
];

export default function Settings() {
  const { storeSettings, updateStoreSettings, users, addUser, currentUser } = useStore();
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  // Form de Configurações da Loja
  const [storeName, setStoreName] = useState(storeSettings.name);
  const [storeLogo, setStoreLogo] = useState(storeSettings.logo || '');
  const [selectedColor, setSelectedColor] = useState(storeSettings.primaryColor || '#2563eb');
  const [standbyWelcomeMessage, setStandbyWelcomeMessage] = useState(storeSettings.standbyWelcomeMessage || 'Bem Vindo Cliente Amigo!');
  const [showProductImagesInCheckout, setShowProductImagesInCheckout] = useState(storeSettings.showProductImagesInCheckout ?? true);
  const [showPromoImagesInStandby, setShowPromoImagesInStandby] = useState(storeSettings.showPromoImagesInStandby ?? true);

  // TEF & Maquininha de Cartão
  const [tefProvider, setTefProvider] = useState<'SIMULATOR' | 'STONE' | 'MERCADOPAGO' | 'SITEF' | 'PAYGO'>(storeSettings.tefProvider || 'SIMULATOR');
  const [tefPinpadPort, setTefPinpadPort] = useState(storeSettings.tefPinpadPort || 'COM3 (PinPad USB/Serial)');
  const [tefAutoSend, setTefAutoSend] = useState(storeSettings.tefAutoSend ?? true);

  // Form de Novo Usuário
  const [newUser, setNewUser] = useState({
    name: '',
    username: '',
    role: 'CAIXA' as UserRole,
    code: '00' + (users.length + 1),
  });

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStoreLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings({
      name: storeName,
      logo: storeLogo,
      primaryColor: selectedColor,
      standbyWelcomeMessage: standbyWelcomeMessage,
      showProductImagesInCheckout,
      showPromoImagesInStandby,
      tefProvider,
      tefPinpadPort,
      tefAutoSend,
    });

    // Atualiza a variável de cor CSS global --primary
    document.documentElement.style.setProperty('--primary', selectedColor);

    setSavedMsg('Configurações da Loja e TEF salvas com sucesso!');
    setTimeout(() => setSavedMsg(''), 4000);
  };

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.username) return;

    addUser(newUser);
    setShowAddUserModal(false);
    setNewUser({ name: '', username: '', role: 'CAIXA', code: '00' + (users.length + 2) });
  };

  const isAdmin = currentUser?.role === 'ADMIN';

  if (!isAdmin) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center text-muted-foreground space-y-4">
        <ShieldCheck className="w-16 h-16 text-destructive opacity-50" />
        <h2 className="text-xl font-bold text-foreground">Acesso Restrito ao Administrador</h2>
        <p className="text-sm">Apenas usuários com perfil 👑 ADMIN podem alterar as configurações da loja e cadastrar usuários.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-muted/20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <SettingsIcon className="w-8 h-8 text-primary" /> Configurações & Personalização
          </h1>
          <p className="text-muted-foreground">Personalize o Nome da Loja, Logotipo, Cor da Marca e Gestão de Usuários.</p>
        </div>

        <button
          onClick={() => setShowAddUserModal(true)}
          className="px-5 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-sm hover:bg-primary-600 transition-all shadow-md shadow-primary/20 flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Cadastrar Novo Usuário
        </button>
      </div>

      {savedMsg && (
        <div className="p-4 mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 rounded-xl font-bold text-sm flex items-center gap-2">
          <Check className="w-5 h-5" /> {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Formulário de Personalização da Loja */}
        <div className="lg:col-span-2 bg-card border border-border rounded-3xl p-6 shadow-sm space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Store className="w-5 h-5 text-primary" /> Identidade Visual & Nome da Loja
          </h2>

          <form onSubmit={handleSaveSettings} className="space-y-6 text-sm">
            {/* Nome do Mercado */}
            <div>
              <label className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-1 block">Nome do Mercado / Empresa</label>
              <input
                type="text"
                required
                value={storeName}
                onChange={e => setStoreName(e.target.value)}
                className="w-full p-3 rounded-xl border border-input bg-muted/30 font-bold text-base focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Mensagem de Boas-Vindas no Standby (Telão sem Ofertas) */}
            <div>
              <label className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-1 block">
                Mensagem de Boas-Vindas no Standby (Telão sem Ofertas)
              </label>
              <input
                type="text"
                required
                value={standbyWelcomeMessage}
                onChange={e => setStandbyWelcomeMessage(e.target.value)}
                placeholder="Ex: Bem Vindo Cliente Amigo!"
                className="w-full p-3 rounded-xl border border-input bg-muted/30 font-bold text-base focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Esta mensagem será exibida em destaque com o logotipo no telão de descanso do caixa quando as ofertas estiverem desativadas.
              </p>
            </div>

            {/* Opções de Exibição de Imagens (Com ou Sem Imagens) */}
            <div className="p-4 bg-muted/40 rounded-2xl border border-border space-y-4">
              <label className="font-extrabold text-xs uppercase tracking-wider text-primary block">
                🖼️ Configuração de Exibição de Imagens (Com ou Sem Fotos)
              </label>

              {/* 1. Imagens no Caixa / PDV */}
              <div className="flex items-center justify-between p-3 bg-card rounded-xl border border-border">
                <div>
                  <div className="font-bold text-sm">Imagens de Produtos na Frente de Caixa (PDV)</div>
                  <div className="text-xs text-muted-foreground">Exibir miniaturas dos produtos na busca, nos cards e na lista do carrinho</div>
                </div>
                <div className="flex items-center bg-muted p-1 rounded-xl border border-border gap-1">
                  <button
                    type="button"
                    onClick={() => setShowProductImagesInCheckout(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${showProductImagesInCheckout ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Com Imagens
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductImagesInCheckout(false)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${!showProductImagesInCheckout ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Sem Imagens
                  </button>
                </div>
              </div>

              {/* 2. Imagens nas Promoções do Standby */}
              <div className="flex items-center justify-between p-3 bg-card rounded-xl border border-border">
                <div>
                  <div className="font-bold text-sm">Imagens das Ofertas no Telão do Standby</div>
                  <div className="text-xs text-muted-foreground">Exibir foto do produto em destaque no carrossel de ofertas da tela de descanso</div>
                </div>
                <div className="flex items-center bg-muted p-1 rounded-xl border border-border gap-1">
                  <button
                    type="button"
                    onClick={() => setShowPromoImagesInStandby(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${showPromoImagesInStandby ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Com Imagens
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPromoImagesInStandby(false)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${!showPromoImagesInStandby ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Sem Imagens
                  </button>
                </div>
              </div>
            </div>

            {/* Seção Integração TEF & Maquininha */}
            <div className="p-4 bg-muted/40 rounded-2xl border border-border space-y-4">
              <label className="font-extrabold text-xs uppercase tracking-wider text-primary block">
                💳 Integração com Maquininhas de Cartão & TEF (PinPad)
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-xs text-muted-foreground block mb-1">Provedor TEF / Maquininha *</label>
                  <select
                    value={tefProvider}
                    onChange={(e) => setTefProvider(e.target.value as any)}
                    className="w-full p-2.5 bg-card border border-border rounded-xl font-bold text-xs"
                  >
                    <option value="SIMULATOR">⚡ Simulador Nativo Integrado (Homologação)</option>
                    <option value="STONE">🟢 Stone POS / PinPad Smart (API Direct)</option>
                    <option value="MERCADOPAGO">🔵 Mercado Pago Point (API Direct)</option>
                    <option value="SITEF">🛡️ SiTef / Software Express (Dedicado)</option>
                    <option value="PAYGO">🔷 PayGo / NTK (Dedicado)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-xs text-muted-foreground block mb-1">Porta COM / Conexão PinPad</label>
                  <input
                    type="text"
                    value={tefPinpadPort}
                    onChange={(e) => setTefPinpadPort(e.target.value)}
                    placeholder="Ex: COM3 / USB / IP 192.168.1.150"
                    className="w-full p-2.5 bg-card border border-border rounded-xl font-mono text-xs font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-card rounded-xl border border-border">
                <div>
                  <div className="font-bold text-sm">Envio Automático do Valor para a Maquininha</div>
                  <div className="text-xs text-muted-foreground">Enviar a cobrança para a máquina assim que o operador selecionar Cartão (F4) ou PIX (F6)</div>
                </div>
                <button
                  type="button"
                  onClick={() => setTefAutoSend(!tefAutoSend)}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${tefAutoSend ? 'bg-emerald-600 text-white shadow-xs' : 'bg-muted text-muted-foreground'}`}
                >
                  {tefAutoSend ? '✓ AUTOMÁTICO ATIVO' : 'MANUAL'}
                </button>
              </div>
            </div>

            {/* Upload de Logotipo */}
            <div>
              <label className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Logotipo da Loja</label>
              <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-2xl border border-dashed border-border">
                {storeLogo ? (
                  <img src={storeLogo} alt="Logo Preview" className="w-20 h-20 rounded-xl object-cover border border-border shadow-md" />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center text-muted-foreground border border-border">
                    <Store className="w-8 h-8" />
                  </div>
                )}
                <div className="space-y-2 flex-1">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-xl text-xs font-bold hover:bg-muted transition-colors">
                    <Upload className="w-4 h-4 text-primary" /> Fazer Upload da Logo
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  <input
                    type="url"
                    value={storeLogo}
                    onChange={e => setStoreLogo(e.target.value)}
                    placeholder="Ou cole a URL do logotipo..."
                    className="w-full p-2 rounded-lg border border-input bg-card text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Seletor da Cor Primária da Marca */}
            <div>
              <label className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-primary" /> Cor de Destaque da Marca (Tema)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {COLOR_PALETTES.map(p => (
                  <div
                    key={p.hex}
                    onClick={() => setSelectedColor(p.hex)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex flex-col items-center gap-2 ${selectedColor === p.hex ? 'border-foreground shadow-md bg-muted' : 'border-border hover:border-muted-foreground'}`}
                  >
                    <div className={`w-8 h-8 rounded-full ${p.bgClass} shadow-md flex items-center justify-center text-white`}>
                      {selectedColor === p.hex && <Check className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-bold text-center">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 bg-primary text-primary-foreground font-extrabold text-sm rounded-xl shadow-lg hover:bg-primary-600 transition-all"
              >
                Salvar Alterações
              </button>
            </div>
          </form>
        </div>

        {/* Tabela de Usuários Registrados */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-primary" /> Usuários do Sistema ({users.length})
            </h2>

            <div className="space-y-3">
              {users.map(u => (
                <div key={u.id} className="p-3.5 bg-muted/40 rounded-2xl border border-border flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold text-sm">{u.name}</div>
                    <div className="text-muted-foreground font-mono">@{u.username} | Código: {u.code}</div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${u.role === 'ADMIN' ? 'bg-primary/20 text-primary' : u.role === 'GERENTE' ? 'bg-purple-500/20 text-purple-600' : 'bg-emerald-500/20 text-emerald-600'}`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setShowAddUserModal(true)}
            className="w-full py-3 border border-border rounded-xl font-bold text-xs hover:bg-muted transition-colors flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" /> Cadastrar Novo Usuário
          </button>
        </div>
      </div>

      {/* MODAL: CADASTRO DE NOVO USUÁRIO */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold">Cadastrar Novo Usuário</h2>
            <form onSubmit={handleAddUserSubmit} className="space-y-3 text-sm">
              <div>
                <label className="font-medium">Nome Completo</label>
                <input type="text" required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="w-full p-2.5 rounded-lg border border-input bg-muted/30" placeholder="Ex: Roberto Silva" />
              </div>
              <div>
                <label className="font-medium">Nome de Usuário (Login)</label>
                <input type="text" required value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} className="w-full p-2.5 rounded-lg border border-input bg-muted/30" placeholder="Ex: roberto" />
              </div>
              <div>
                <label className="font-medium">Perfil / Nível de Acesso</label>
                <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as UserRole})} className="w-full p-2.5 rounded-lg border border-input bg-muted/30">
                  <option value="CAIXA">🛒 Operador de Caixa (PDV Restrito)</option>
                  <option value="GERENTE">👔 Gerente de Loja (Estoque & Vendas)</option>
                  <option value="ADMIN">👑 Administrador (Acesso Total)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <button type="button" onClick={() => setShowAddUserModal(false)} className="px-4 py-2 border border-border rounded-xl">Cancelar</button>
                <button type="submit" className="px-5 py-2 bg-primary text-primary-foreground font-bold rounded-xl">Cadastrar Usuário</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
