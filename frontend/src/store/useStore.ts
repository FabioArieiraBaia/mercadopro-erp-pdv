import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'ADMIN' | 'GERENTE' | 'CAIXA';

export interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  code: string;
}

export interface StoreSettings {
  name: string;
  logo?: string;
  primaryColor: string; // ex: '#2563eb' (Azul), '#10b981' (Verde), '#8b5cf6' (Roxo), '#ef4444' (Vermelho)
  standbyWelcomeMessage?: string; // Mensagem configurável para o standby sem ofertas (ex: "Bem Vindo Cliente Amigo!")
  showProductImagesInCheckout?: boolean; // com imagens ou sem imagens no caixa
  showPromoImagesInStandby?: boolean; // com imagens ou sem imagens nas promoções do standby
  tefProvider?: 'SIMULATOR' | 'STONE' | 'MERCADOPAGO' | 'SITEF' | 'PAYGO';
  tefPinpadPort?: string;
  tefAutoSend?: boolean;
}

export interface Product {
  id: string;
  code: string;
  plu?: string;
  name: string;
  price: number;
  costPrice: number;
  type: 'unit' | 'weight';
  ncm: string;
  cfop: string;
  stock: number;
  minStock: number;
  expiryDate?: string;
  batchNumber?: string;
  image?: string;
  isPromo?: boolean;
  promoPrice?: number;
}

export interface CartItem extends Product {
  cartId: string;
  quantity: number;
  totalPrice: number;
}

export interface Employee {
  id: string;
  name: string;
  cpf: string;
  role: string;
  salary: number;
  admissionDate: string;
}

export interface Payroll {
  id: string;
  employeeId: string;
  employeeName: string;
  referenceMonth: string;
  grossSalary: number;
  inss: number;
  irrf: number;
  fgts: number;
  netSalary: number;
  createdAt: string;
}

export interface Expense {
  id: string;
  description: string;
  category: string;
  amount: number;
  dueDate: string;
  status: 'PAGO' | 'PENDENTE';
  isRecurring?: boolean;
}

export interface InventoryLoss {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  reason: 'VENCIMENTO' | 'AVARIA' | 'CONSUMO_INTERNO';
  date: string;
}

export interface SaleRecord {
  id: string;
  cashRegisterId: string;
  total: number;
  itemsCount: number;
  paymentMethod: string;
  receivedAmount?: number;
  changeAmount?: number;
  date: string;
  operator: string;
  tefNsu?: string;
  tefAuthCode?: string;
  cardBrand?: string;
}

export interface CashMovementLog {
  id: string;
  timestamp: string;
  cashRegisterId: string;
  operatorName: string;
  type: 'ABERTURA' | 'VENDA_DINHEIRO' | 'VENDA_CARTAO' | 'VENDA_PIX' | 'SANGRIA' | 'SUPRIMENTO' | 'FECHAMENTO';
  amount: number;
  details: string;
  receivedAmount?: number;
  changeAmount?: number;
  supervisorName?: string;
  destinationAccount?: string; // Conta destino / motivo da sangria
}

export interface RegisterTerminal {
  id: string;
  name: string;
  password: string;
  location: string;
  status: 'ACTIVE' | 'INACTIVE';
  isPaired?: boolean;
}

export interface CashSession {
  id: string;
  cashRegisterId: string;
  operatorId: string;
  operatorName: string;
  openedAt: string;
  closedAt?: string;
  initialFloat: number;
  status: 'OPEN' | 'CLOSED';
  
  // Totais acumulados durante a sessão
  totalSalesCash: number;
  totalSalesCard: number;
  totalSalesPix: number;
  totalSales: number;

  // Suprimentos (+) e Sangrias (-)
  additions: number;
  withdrawals: number;

  // Fechamento e Conferência
  expectedCash: number; // initialFloat + totalSalesCash + additions - withdrawals
  reportedCash?: number; // Contado pelo operador
  difference?: number; // reportedCash - expectedCash (Falta - ou Sobra +)

  // Liberação Gerencial Obrigatória
  approvedBy?: string; // Nome do Admin/Gerente que liberou
  approvedRole?: UserRole;
}

interface AppState {
  currentUser: User | null;
  users: User[];
  storeSettings: StoreSettings;
  activeCashRegister: string;
  cashSessions: CashSession[];
  activeCashSession: CashSession | null;
  products: Product[];
  cart: CartItem[];
  employees: Employee[];
  payrolls: Payroll[];
  expenses: Expense[];
  losses: InventoryLoss[];
  salesRecords: SaleRecord[];
  cashMovementLogs: CashMovementLog[];
  theme: 'light' | 'dark';

  setCurrentUser: (user: User | null) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  updateStoreSettings: (settings: Partial<StoreSettings>) => void;
  setActiveCashRegister: (registerId: string) => void;
  toggleTheme: () => void;
  
  // Gestão de Sessões de Caixa (Abertura, Sangria, Suprimento e Fechamento Gerencial)
  openCashSession: (cashRegisterId: string, initialFloat: number) => void;
  addCashMovement: (type: 'ADDITION' | 'WITHDRAWAL', amount: number, details?: string, destinationAccount?: string, supervisorName?: string) => void;
  closeCashSession: (reportedCash: number, supervisorUser: User) => void;

  // Produtos & Estoque
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  togglePromo: (id: string, promoPrice?: number) => void;
  recordInventoryLoss: (loss: Omit<InventoryLoss, 'id' | 'date'>) => void;
  replenishStock: (productId: string, addedQuantity: number, batchNumber?: string, expiryDate?: string) => void;

  // PDV
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (cartId: string) => void;
  clearCart: () => void;
  checkout: (paymentMethod: string, receivedAmount?: number, changeAmount?: number, tefData?: { nsu?: string; authCode?: string; cardBrand?: string }) => void;

  // RH
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  calculatePayroll: (employeeId: string, referenceMonth: string) => void;

  // Terminais de Caixa & Vinculação por Senha
  registerTerminals: RegisterTerminal[];
  pairedTerminalId: string | null;

  addRegisterTerminal: (terminal: Omit<RegisterTerminal, 'isPaired'>) => void;
  deleteRegisterTerminal: (id: string) => void;
  pairTerminal: (terminalId: string, password: string) => boolean;
  unpairTerminal: () => void;

  // Financeiro
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  payExpense: (id: string) => void;
}

const INITIAL_USERS: User[] = [
  { id: '1', name: 'Fabio (Administrador)', username: 'admin', role: 'ADMIN', code: '001' },
  { id: '2', name: 'Carlos (Gerente)', username: 'gerente', role: 'GERENTE', code: '002' },
  { id: '3', name: 'Ana (Operadora Caixa)', username: 'caixa', role: 'CAIXA', code: '003' },
];

const INITIAL_STORE_SETTINGS: StoreSettings = {
  name: 'MercadoPro Modelo',
  logo: '',
  primaryColor: '#2563eb', // Azul Pro por padrão
  standbyWelcomeMessage: 'Bem Vindo Cliente Amigo!',
  showProductImagesInCheckout: true,
  showPromoImagesInStandby: true,
  tefProvider: 'SIMULATOR',
  tefPinpadPort: 'COM3 (PinPad USB/Serial)',
  tefAutoSend: true,
};

const INITIAL_PRODUCTS: Product[] = [
  { id: '100', code: '100', plu: '100', name: 'Batata Lavada Kg', price: 2.99, costPrice: 1.50, type: 'weight', ncm: '07019000', cfop: '5102', stock: 100.0, minStock: 20.0, expiryDate: '2026-08-01', batchNumber: 'L-100', image: '/products/batata.jpg', isPromo: true, promoPrice: 1.99 },
  { id: '1', code: '1000000000001', plu: '1', name: 'Leite Integral 1L', price: 4.50, costPrice: 3.20, type: 'unit', ncm: '04012010', cfop: '5102', stock: 85, minStock: 20, expiryDate: '2026-08-05', batchNumber: 'L-8821', image: '/products/leite.jpg' },
  { id: '2', code: '2000000000000', plu: '1001', name: 'Queijo Mussarela Fatiado', price: 45.90, costPrice: 28.00, type: 'weight', ncm: '04061010', cfop: '5102', stock: 12.5, minStock: 5.0, expiryDate: '2026-07-30', batchNumber: 'L-4412', image: '/products/queijo.jpg', isPromo: true, promoPrice: 35.90 },
  { id: '3', code: '7899876543210', plu: '1002', name: 'Café Torrado e Moído 500g', price: 18.90, costPrice: 12.50, type: 'unit', ncm: '09012100', cfop: '5102', stock: 40, minStock: 10, expiryDate: '2027-01-15', batchNumber: 'L-1092', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=200&auto=format&fit=crop&q=80' },
  { id: '4', code: '4000000000004', plu: '4001', name: 'Arroz Agulhinha Tipo 1 5kg', price: 29.90, costPrice: 21.00, type: 'unit', ncm: '10063021', cfop: '5102', stock: 30, minStock: 10, expiryDate: '2027-06-01', batchNumber: 'L-9012', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200&auto=format&fit=crop&q=80', isPromo: true, promoPrice: 22.90 },
  { id: '5', code: '7891000123456', plu: '1003', name: 'Iogurte Morango 170g', price: 3.20, costPrice: 1.80, type: 'unit', ncm: '04031000', cfop: '5102', stock: 15, minStock: 10, expiryDate: '2026-07-28', batchNumber: 'L-3011', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&auto=format&fit=crop&q=80' },
  { id: '6', code: '2000000000001', plu: '1004', name: 'Peito de Frango Resfriado', price: 19.90, costPrice: 13.00, type: 'weight', ncm: '02071300', cfop: '5102', stock: 25.0, minStock: 8.0, expiryDate: '2026-07-29', batchNumber: 'L-7712', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&auto=format&fit=crop&q=80' },
];

const INITIAL_EMPLOYEES: Employee[] = [
  { id: '1', name: 'Ana Souza', cpf: '123.456.789-01', role: 'Operadora de Caixa', salary: 1650.00, admissionDate: '2023-03-15' },
  { id: '2', name: 'Carlos Roberto', cpf: '987.654.321-02', role: 'Gerente de Loja', salary: 3800.00, admissionDate: '2022-01-10' },
  { id: '3', name: 'Marcos Lima', cpf: '456.789.123-03', role: 'Repositor de Estoque', salary: 1550.00, admissionDate: '2024-02-01' },
];

const INITIAL_EXPENSES: Expense[] = [
  { id: '1', description: 'Aluguel do Imóvel Comercial', category: 'Instalações', amount: 3500.00, dueDate: '2026-08-05', status: 'PAGO', isRecurring: true },
  { id: '2', description: 'Conta de Energia Elétrica (Enel)', category: 'Utilidades', amount: 1240.50, dueDate: '2026-07-30', status: 'PENDENTE', isRecurring: true },
  { id: '3', description: 'Fatura Fornecedor Laticínios Ltda', category: 'Fornecedores', amount: 4850.00, dueDate: '2026-08-12', status: 'PENDENTE', isRecurring: false },
  { id: '4', description: 'Internet Fibra Óptica Empresarial', category: 'Utilidades', amount: 250.00, dueDate: '2026-07-28', status: 'PENDENTE', isRecurring: true },
];

const INITIAL_REGISTERS: RegisterTerminal[] = [
  { id: 'Caixa 01', name: 'Caixa 01 - Frente de Loja', password: 'cx101', location: 'Entrada Principal', status: 'ACTIVE', isPaired: true },
  { id: 'Caixa 02', name: 'Caixa 02 - Expresso', password: 'cx102', location: 'Corredor Central', status: 'ACTIVE', isPaired: false },
  { id: 'Caixa 03', name: 'Caixa 03 - Autoatendimento', password: 'cx103', location: 'Saída Lateral', status: 'ACTIVE', isPaired: false },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      currentUser: INITIAL_USERS[0],
      users: INITIAL_USERS,
      storeSettings: INITIAL_STORE_SETTINGS,
      activeCashRegister: 'Caixa 01',
      registerTerminals: INITIAL_REGISTERS,
      pairedTerminalId: 'Caixa 01',
      cashSessions: [],
      activeCashSession: null,
      products: INITIAL_PRODUCTS,
      cart: [],
      employees: INITIAL_EMPLOYEES,
      payrolls: [],
      expenses: INITIAL_EXPENSES,
      losses: [],
      salesRecords: [
        { id: 'V-1001', cashRegisterId: 'Caixa 01', total: 43.50, itemsCount: 3, paymentMethod: 'PIX', date: '27/07/2026 14:30:00', operator: 'Ana Souza' },
        { id: 'V-1002', cashRegisterId: 'Caixa 02', total: 112.90, itemsCount: 6, paymentMethod: 'Cartão Crédito', date: '27/07/2026 15:10:00', operator: 'Carlos Roberto' },
      ],
      cashMovementLogs: [
        { id: 'LOG-001', timestamp: '27/07/2026 08:00:00', cashRegisterId: 'Caixa 01', operatorName: 'Ana Souza', type: 'ABERTURA', amount: 100.00, details: 'Abertura de Caixa com Fundo de Troco R$ 100,00' },
        { id: 'LOG-002', timestamp: '27/07/2026 14:30:00', cashRegisterId: 'Caixa 01', operatorName: 'Ana Souza', type: 'VENDA_PIX', amount: 43.50, details: 'Venda V-1001 concluída via PIX' },
        { id: 'LOG-003', timestamp: '27/07/2026 15:10:00', cashRegisterId: 'Caixa 02', operatorName: 'Carlos Roberto', type: 'VENDA_CARTAO', amount: 112.90, details: 'Venda V-1002 concluída via Cartão Crédito' },
      ],
      theme: 'light',

      setCurrentUser: (user) => set({ currentUser: user }),
      
      addUser: (userData) => set((state) => ({
        users: [
          ...state.users,
          { ...userData, id: Math.random().toString(36).substring(2, 9) }
        ]
      })),

      addRegisterTerminal: (data) => set((state) => ({
        registerTerminals: [...state.registerTerminals, { ...data, isPaired: false }]
      })),

      deleteRegisterTerminal: (id) => set((state) => ({
        registerTerminals: state.registerTerminals.filter(r => r.id !== id)
      })),

      pairTerminal: (terminalId, password) => {
        let success = false;
        set((state) => {
          const terminal = state.registerTerminals.find(r => r.id === terminalId);
          if (terminal && terminal.password === password) {
            success = true;
            const updatedTerminals = state.registerTerminals.map(r =>
              r.id === terminalId ? { ...r, isPaired: true } : r
            );
            return {
              registerTerminals: updatedTerminals,
              pairedTerminalId: terminalId,
              activeCashRegister: terminalId,
            };
          }
          return state;
        });
        return success;
      },

      unpairTerminal: () => set({ pairedTerminalId: null }),

      updateStoreSettings: (data) => set((state) => ({
        storeSettings: { ...state.storeSettings, ...data }
      })),

      setActiveCashRegister: (registerId) => set({ activeCashRegister: registerId }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),

      openCashSession: (cashRegisterId, initialFloat) => set((state) => {
        const operatorName = state.currentUser?.name || 'Operador';
        const timestamp = new Date().toLocaleString('pt-BR');
        const newSession: CashSession = {
          id: `SESS-${Math.floor(100 + Math.random() * 900)}`,
          cashRegisterId,
          operatorId: state.currentUser?.id || '3',
          operatorName,
          openedAt: timestamp,
          initialFloat,
          status: 'OPEN',
          totalSalesCash: 0,
          totalSalesCard: 0,
          totalSalesPix: 0,
          totalSales: 0,
          additions: 0,
          withdrawals: 0,
          expectedCash: initialFloat,
        };

        const auditLog: CashMovementLog = {
          id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp,
          cashRegisterId,
          operatorName,
          type: 'ABERTURA',
          amount: initialFloat,
          details: `Abertura de caixa com Fundo de Troco R$ ${initialFloat.toFixed(2)}`,
        };

        return {
          activeCashSession: newSession,
          cashMovementLogs: [auditLog, ...state.cashMovementLogs],
        };
      }),

      addCashMovement: (type, amount, customDetails, destinationAccount, supervisorName) => set((state) => {
        if (!state.activeCashSession) return state;
        const current = state.activeCashSession;
        const newAdditions = type === 'ADDITION' ? current.additions + amount : current.additions;
        const newWithdrawals = type === 'WITHDRAWAL' ? current.withdrawals + amount : current.withdrawals;
        const newExpected = current.initialFloat + current.totalSalesCash + newAdditions - newWithdrawals;
        const timestamp = new Date().toLocaleString('pt-BR');
        const defaultSupervisor = supervisorName || state.currentUser?.name || 'Administrador';

        const baseMsg = customDetails || (type === 'ADDITION' ? `Suprimento de entrada R$ ${amount.toFixed(2)}` : `Sangria de retirada R$ ${amount.toFixed(2)}`);

        const auditLog: CashMovementLog = {
          id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp,
          cashRegisterId: current.cashRegisterId,
          operatorName: current.operatorName,
          type: type === 'ADDITION' ? 'SUPRIMENTO' : 'SANGRIA',
          amount,
          details: destinationAccount ? `${baseMsg} (Conta/Destino: ${destinationAccount})` : baseMsg,
          supervisorName: defaultSupervisor,
          destinationAccount: destinationAccount || 'Recolhimento Cofre',
        };

        return {
          activeCashSession: {
            ...current,
            additions: newAdditions,
            withdrawals: newWithdrawals,
            expectedCash: Number(newExpected.toFixed(2)),
          },
          cashMovementLogs: [auditLog, ...state.cashMovementLogs],
        };
      }),

      closeCashSession: (reportedCash, supervisorUser) => set((state) => {
        if (!state.activeCashSession) return state;
        const current = state.activeCashSession;
        const expected = current.expectedCash;
        const difference = Number((reportedCash - expected).toFixed(2));
        const timestamp = new Date().toLocaleString('pt-BR');

        const closedSession: CashSession = {
          ...current,
          closedAt: timestamp,
          status: 'CLOSED',
          reportedCash,
          difference,
          approvedBy: supervisorUser.name,
          approvedRole: supervisorUser.role,
        };

        const auditLog: CashMovementLog = {
          id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp,
          cashRegisterId: current.cashRegisterId,
          operatorName: current.operatorName,
          type: 'FECHAMENTO',
          amount: reportedCash,
          details: `Fechamento auditado. Esperado R$ ${expected.toFixed(2)}, Contado R$ ${reportedCash.toFixed(2)} (Diferença: R$ ${difference.toFixed(2)})`,
          supervisorName: supervisorUser.name,
        };

        return {
          cashSessions: [closedSession, ...state.cashSessions],
          activeCashSession: null,
          cashMovementLogs: [auditLog, ...state.cashMovementLogs],
        };
      }),

      addProduct: (productData) => set((state) => ({
        products: [
          ...state.products,
          { ...productData, id: Math.random().toString(36).substring(2, 9) }
        ]
      })),

      updateProduct: (id, data) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, ...data } : p)
      })),

      togglePromo: (id, promoPrice) => set((state) => ({
        products: state.products.map(p => {
          if (p.id !== id) return p;
          if (p.isPromo) {
            // Desativa a promoção
            return { ...p, isPromo: false, promoPrice: undefined };
          }
          // Ativa a promoção com preço informado ou 20% de desconto automático
          return { ...p, isPromo: true, promoPrice: promoPrice ?? Number((p.price * 0.8).toFixed(2)) };
        })
      })),

      recordInventoryLoss: (lossData) => set((state) => {
        const newLoss: InventoryLoss = {
          ...lossData,
          id: Math.random().toString(36).substring(2, 9),
          date: new Date().toISOString().substring(0, 10),
        };
        const updatedProducts = state.products.map(p => {
          if (p.id === lossData.productId) {
            return { ...p, stock: Math.max(0, p.stock - lossData.quantity) };
          }
          return p;
        });
        return {
          losses: [newLoss, ...state.losses],
          products: updatedProducts,
        };
      }),

      replenishStock: (productId, addedQuantity, batchNumber, expiryDate) => set((state) => ({
        products: state.products.map(p => {
          if (p.id === productId) {
            const newStock = Number((p.stock + addedQuantity).toFixed(3));
            return {
              ...p,
              stock: newStock,
              batchNumber: batchNumber || p.batchNumber,
              expiryDate: expiryDate || p.expiryDate,
            };
          }
          return p;
        })
      })),

      addToCart: (product, quantity) => {
        set((state) => {
          const existingItemIndex = state.cart.findIndex((item) => item.id === product.id);
          if (existingItemIndex > -1) {
            const updatedCart = [...state.cart];
            const existingItem = updatedCart[existingItemIndex];
            const newQty = Number((existingItem.quantity + quantity).toFixed(3));
            const newTotal = Number((product.price * newQty).toFixed(2));

            updatedCart[existingItemIndex] = {
              ...existingItem,
              quantity: newQty,
              totalPrice: newTotal,
            };
            return { cart: updatedCart };
          }

          const newItem: CartItem = {
            ...product,
            cartId: Math.random().toString(36).substring(2, 9),
            quantity,
            totalPrice: Number((product.price * quantity).toFixed(2)),
          };
          return { cart: [...state.cart, newItem] };
        });
      },

      removeFromCart: (cartId) => set((state) => ({ cart: state.cart.filter((item) => item.cartId !== cartId) })),
      clearCart: () => set({ cart: [] }),

      checkout: (paymentMethod, receivedAmount, changeAmount, tefData) => set((state) => {
        const total = state.cart.reduce((acc, item) => acc + item.totalPrice, 0);
        const timestamp = new Date().toLocaleString('pt-BR');
        const operatorName = state.currentUser ? state.currentUser.name : 'Operador';

        const saleRecord: SaleRecord = {
          id: `V-${Math.floor(1000 + Math.random() * 9000)}`,
          cashRegisterId: state.activeCashRegister,
          total,
          itemsCount: state.cart.length,
          paymentMethod,
          receivedAmount,
          changeAmount,
          date: timestamp,
          operator: operatorName,
          tefNsu: tefData?.nsu,
          tefAuthCode: tefData?.authCode,
          cardBrand: tefData?.cardBrand,
        };

        const isCash = paymentMethod.toLowerCase().includes('dinheiro');
        const isCard = paymentMethod.toLowerCase().includes('cartao') || paymentMethod.toLowerCase().includes('cartão');
        const isPix = paymentMethod.toLowerCase().includes('pix');

        const tefSuffix = tefData?.nsu ? ` [TEF NSU: ${tefData.nsu} | ${tefData.cardBrand || 'Cartão'}]` : '';

        const auditLog: CashMovementLog = {
          id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp,
          cashRegisterId: state.activeCashRegister,
          operatorName,
          type: isCash ? 'VENDA_DINHEIRO' : isCard ? 'VENDA_CARTAO' : 'VENDA_PIX',
          amount: total,
          details: `Venda ${saleRecord.id} (${state.cart.length} itens)${tefSuffix}`,
          receivedAmount,
          changeAmount,
        };

        // Atualiza sessão de caixa ativa
        let updatedSession = state.activeCashSession;
        if (updatedSession) {
          const newCash = isCash ? updatedSession.totalSalesCash + total : updatedSession.totalSalesCash;
          const newCard = isCard ? updatedSession.totalSalesCard + total : updatedSession.totalSalesCard;
          const newPix = isPix ? updatedSession.totalSalesPix + total : updatedSession.totalSalesPix;
          const newTotal = updatedSession.totalSales + total;
          const newExpected = updatedSession.initialFloat + newCash + updatedSession.additions - updatedSession.withdrawals;

          updatedSession = {
            ...updatedSession,
            totalSalesCash: Number(newCash.toFixed(2)),
            totalSalesCard: Number(newCard.toFixed(2)),
            totalSalesPix: Number(newPix.toFixed(2)),
            totalSales: Number(newTotal.toFixed(2)),
            expectedCash: Number(newExpected.toFixed(2)),
          };
        }

        const updatedProducts = state.products.map(p => {
          const cartItemsForProduct = state.cart.filter(item => item.id === p.id);
          if (cartItemsForProduct.length > 0) {
            const totalQtyDeducted = cartItemsForProduct.reduce((sum, item) => sum + item.quantity, 0);
            return { ...p, stock: Math.max(0, Number((p.stock - totalQtyDeducted).toFixed(3))) };
          }
          return p;
        });

        return {
          salesRecords: [saleRecord, ...state.salesRecords],
          cashMovementLogs: [auditLog, ...state.cashMovementLogs],
          products: updatedProducts,
          activeCashSession: updatedSession,
          cart: [],
        };
      }),

      addEmployee: (empData) => set((state) => ({
        employees: [
          ...state.employees,
          { ...empData, id: Math.random().toString(36).substring(2, 9) }
        ]
      })),

      calculatePayroll: (employeeId, referenceMonth) => set((state) => {
        const emp = state.employees.find(e => e.id === employeeId);
        if (!emp) return state;

        const salary = emp.salary;
        let inss = 0;
        if (salary <= 1412) inss = salary * 0.075;
        else if (salary <= 2666.68) inss = 1412 * 0.075 + (salary - 1412) * 0.09;
        else if (salary <= 4000) inss = 1412 * 0.075 + (2666.68 - 1412) * 0.09 + (salary - 2666.68) * 0.12;
        else inss = 1412 * 0.075 + (2666.68 - 1412) * 0.09 + (4000 - 2666.68) * 0.12 + (salary - 4000) * 0.14;

        const baseIrrf = salary - inss;
        let irrf = 0;
        if (baseIrrf > 2259.20 && baseIrrf <= 2826.65) irrf = (baseIrrf * 0.075) - 169.44;
        else if (baseIrrf > 2826.65 && baseIrrf <= 3751.05) irrf = (baseIrrf * 0.15) - 381.44;
        else if (baseIrrf > 3751.05 && baseIrrf <= 4664.68) irrf = (baseIrrf * 0.225) - 662.77;
        else if (baseIrrf > 4664.68) irrf = (baseIrrf * 0.275) - 896.00;
        if (irrf < 0) irrf = 0;

        const fgts = salary * 0.08;
        const netSalary = salary - inss - irrf;

        const newPayroll: Payroll = {
          id: Math.random().toString(36).substring(2, 9),
          employeeId: emp.id,
          employeeName: emp.name,
          referenceMonth,
          grossSalary: Number(salary.toFixed(2)),
          inss: Number(inss.toFixed(2)),
          irrf: Number(irrf.toFixed(2)),
          fgts: Number(fgts.toFixed(2)),
          netSalary: Number(netSalary.toFixed(2)),
          createdAt: new Date().toISOString().substring(0, 10),
        };

        return { payrolls: [newPayroll, ...state.payrolls] };
      }),

      addExpense: (expenseData: Omit<Expense, 'id'>) => set((state) => ({
        expenses: [
          ...state.expenses,
          { ...expenseData, id: Math.random().toString(36).substring(2, 9) }
        ]
      })),

      deleteExpense: (id: string) => set((state) => ({
        expenses: state.expenses.filter(e => e.id !== id)
      })),

      payExpense: (id: string) => set((state) => ({
        expenses: state.expenses.map(e => e.id === id ? { ...e, status: 'PAGO' } : e)
      })),
    }),
    {
      name: 'mercado-pro-v15-storage',
    }
  )
);
