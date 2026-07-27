# Manual Técnico de Instalação e Configuração: MercadoPro ERP & PDV
**Versão Comercial:** 2.0.0 Commercial Ready  
**Plataforma:** Windows 10/11 (64-bit)  
**Público-Alvo:** Donos de Estabelecimentos, Gerentes e Técnicos de Implantação  

---

## 1. Requisitos de Hardware e Sistemas Operacionais

### 🖥️ Servidor da Loja (Retaguarda ERP)
- **Sistema Operacional:** Windows 10, Windows 11 ou Windows Server 2019/2022 (64-bit).
- **Processador:** Intel Core i3 / AMD Ryzen 3 ou superior.
- **Memória RAM:** 8 GB ou superior.
- **Armazenamento:** 256 GB SSD (recomendado para respostas em milissegundos).
- **Rede:** Placa de Rede Gigabit (1000 Mbps) para comunicação com os caixas locais.

### 🛒 Máquina do Caixa / Ponto de Venda (PDV Frente de Loja)
- **Sistema Operacional:** Windows 10 / 11 (64-bit).
- **Processador:** Intel Celeron / Pentium ou superior.
- **Memória RAM:** 4 GB ou superior.
- **Portas de Comunicação:**
  - 1 Porta USB para o Leitor de Código de Barras (EAN-13).
  - 1 Porta Serial (COM1/COM2 ou USB-Serial) para a Balança Toledo/Filizola.
  - 1 Porta USB / Rede para Impressora Térmica de Cupom (80mm ESC/POS).
  - 1 Porta USB para PinPad / Maquininha TEF (ou conexão via Wi-Fi/IP).

---

## 2. Passo a Passo de Instalação dos Executáveis (`.exe`)

### 📦 Passo 1: Instalação do Servidor da Loja (`Setup_MercadoPro_Servidor_v2.0.0.exe`)
1. Baixe o instalador `Setup_MercadoPro_Servidor_v2.0.0.exe`.
2. Execute o instalador como **Administrador** (botão direito $\rightarrow$ *Executar como Administrador*).
3. Siga o assistente de instalação aceitando o caminho padrão `C:\Program Files\MercadoProServidor`.
4. Ao finalizar, o serviço backend rodará automaticamente na porta `3000` e abrirá o painel ERP no navegador em `http://localhost:5173/erp`.

### 🛒 Passo 2: Instalação das Máquinas de Caixa (`Setup_MercadoPro_PDV_Caixa_v2.0.0.exe`)
1. Em cada computador de caixa da frente de loja, execute `Setup_MercadoPro_PDV_Caixa_v2.0.0.exe`.
2. Marque a opção **"Iniciar o PDV Caixa automaticamente com o Windows (Modo Kiosk)"**.
3. Ao abrir o aplicativo pela primeira vez, surgirá a tela **"Instalação & Ativação de Caixa"**:
   - Selecione o número do caixa (ex: `Caixa 01`, `Caixa 02`).
   - Digite a **Senha do Terminal** configurada pelo Administrador (ex: `cx101`).
   - O computador será pareado permanentemente a esse número de caixa!

---

## 3. Configuração dos Periféricos de Hardware

### ⚖️ Balança Serial de Check-out (Toledo / Filizola)
1. Conecte o cabo Serial (RS232) da balança no computador do caixa.
2. Acesse a área de trabalho ou o painel do caixa.
3. A balança enviará a amostragem de peso contínua (ex: `0.500 kg`). Ao colocar o produto PLU (ex: Batata ou Mussarela), o peso é lido automaticamente no visor digital verde neon!

### 🖨️ Impressora Térmica de Cupom (80mm ESC/POS)
1. Instale o driver nativo da impressora no Windows (Epson, Daruma, Bematech, Elgin, Diebold).
2. O sistema envia a impressão gráfica e o comando de corte automático do papel ao finalizar cada venda.

### 💳 Integração TEF & Maquininha de Cartão/PIX
1. No ERP, acesse **`Configurações > Integração com Maquininha & TEF`**:
   - **Provedor TEF:** Selecione entre `Simulador Nativo`, `Stone POS Smart`, `Mercado Pago Point`, `SiTef` ou `PayGo`.
   - **Porta COM:** Digite a porta conectada (ex: `COM3` ou `192.168.1.150`).
   - **Envio Automático:** Deixe ativo para que ao pressionar `F4 (Cartão)` ou `F6 (PIX)`, a cobrança seja enviada direto para a tela da maquininha.

---

## 4. Arquitetura de Sincronia Offline-First (Local $\leftrightarrow$ Nuvem)

- **Funcionamento Offline:** Todas as vendas e movimentações de caixa gravam no banco de dados SQLite local com zero latência.
- **Sincronização Automática:** Um processo em segundo plano monitora a conexão de internet e envia os lotes de vendas com IDs únicos globais (`V-20260727-CX01-001001`) para o banco central na nuvem, garantindo **Zero Perda de Dados**!
