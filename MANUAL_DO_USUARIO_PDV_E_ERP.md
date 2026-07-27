# Manual Operacional do Usuário: MercadoPro PDV & ERP Web
**Versão Comercial:** 2.0.0 Commercial Ready  
**Público-Alvo:** Operadores de Caixa, Fiscais de Loja, Gerentes e Administradores  

---

## 1. Módulo Frente de Caixa (PDV)

### ⌨️ Atalhos de Teclado Rápidos para Operação Ágil
| Tecla | Ação | Descrição |
| :--- | :--- | :--- |
| **`F2`** | **Finalizar Venda** | Abre o modal de pagamento (Dinheiro, Cartão, PIX). |
| **`F3`** | **Pagamento Dinheiro** | Seleciona dinheiro, calcula troco em tempo real em neon verde. |
| **`F4`** | **Pagamento Cartão** | Envia a cobrança para a Maquininha TEF / PinPad. |
| **`F6`** | **Pagamento PIX** | Exibe o QR Code dinâmico do valor exato para leitura do cliente. |
| **`F8`** | **Cancelar Último Item** | Remove o último item lançado no cupom. |
| **`F9`** | **Sangria / Suprimento** | Solcita retirada ou entrada de troco no caixa. |
| **`ESC`** | **Focar / Limpar** | Limpa a busca e foca a barra de leitura EAN-13. |

### 🛒 Registro de Produtos por Peso ou Unidade
1. **Produtos por Unidade (EAN-13):** Digite ou passe o produto no leitor de código de barras. O produto é incluído instantaneamente.
2. **Produtos por Peso (Balança PLU):** Coloque a fruta, carne ou queijo na balança. Digite o código PLU (ex: `100` para Batata ou `1001` para Mussarela). O sistema lê o peso da balança (ex: `0.500 kg`) e calcula o valor exato!

### 🔒 Sangria (Retiradas de Caixa) e Liberação Gerencial
- Ao realizar uma sangria (retirada de excesso de dinheiro da gaveta):
  1. Pressione **`F9`** no caixa ou clique no card do caixa em **`ERP > Caixas`**.
  2. Digite o valor a retirar (ex: `R$ 100,00`).
  3. Selecione a **Conta Destino** (ex: *Recolhimento Cofre Central*, *Pagamento de Fornecedor*).
  4. Informe a senha de autorização do Gerente ou Administrador (`admin123` ou `gerente123`).
  5. A sangria é registrada na hora na Trilha de Auditoria ao vivo!

---

## 2. Módulo Retaguarda ERP

### 📊 Dashboard & Métricas Reais
- Visualização ao vivo do faturamento do dia (sem contagem duplicada), ticket médio real, unidades em estoque e alertas de validade FEFO.
- **Gráfico do Dia:** Alternador para visualizar as vendas divididas por faixa horária (08h às 22h) ou por dia da semana.

### 🏷️ Cadastro e Ofertas do Dia (`✨ Ofertas`)
- Cadastre promoções com percentual de desconto (`% OFF`), preço promocional e fotos em alta definição dos produtos.
- **Mensagem de Boas-Vindas:** Quando as ofertas estiverem desativadas, o telão de descanso do caixa exibe o logotipo da loja com a mensagem configurável (`"Bem Vindo Cliente Amigo!"`).

### 📦 Controle de Estoque & FEFO (`Estoque & Vencidos`)
- **Reposição Rápida:** Clique em **`➕ REPOR`** em qualquer produto para adicionar unidades ou quilos ao estoque com 1 clique.
- **Destaque de Estoque:** Badges visuais em azul/verde neon para estoque normal e vermelho para alerta crítico.
- **Baixa de Vencidos/Perdas:** Exclusivo para Administradores (`ADMIN`).

---

## 3. Guia de Resolução de Dúvidas Rápidas

- **O que fazer se a internet cair?**  
  Continue vendendo normalmente! O caixa grava no banco local e sincroniza com a nuvem assim que a conexão retornar.
- **Como trocar a senha de um caixa?**  
  Acesse **`ERP > Caixas`** como Admin e edite a Senha de Vinculação do terminal.
