# MercadoPro — ERP + PDV para Mercados e Mercearias

Sistema de frente de caixa (PDV) e retaguarda (ERP) para pequenos mercados e mercearias. Versão 2.0.0 Commercial Ready.

Produto comercial do **Xploit Sistemas** — https://fabioarieira.com

## O que faz

### Frente de caixa (PDV)

- Registro por unidade (EAN-13, leitor de código de barras) e por peso (balança PLU — ex.: `100` para batata, `1001` para mussarela)
- Pagamento em dinheiro (com troco em tempo real), cartão via TEF/PinPad e PIX com QR Code dinâmico do valor exato
- Atalhos de teclado: `F2` finalizar venda · `F3` dinheiro · `F4` cartão · `F6` PIX · `F8` cancelar último item · `F9` sangria/suprimento · `ESC` focar/limpar busca
- Sangria com autorização gerencial e registro na trilha de auditoria
- **Funciona offline:** sem internet o caixa grava no banco local e sincroniza com a nuvem quando a conexão volta

### Retaguarda (ERP)

- Dashboard ao vivo: faturamento do dia (sem contagem duplicada), ticket médio, estoque e alertas de validade
- Controle de estoque com FEFO (primeiro a vencer, primeiro a sair) e baixa de vencidos/perdas
- Ofertas do dia com `% OFF`, preço promocional e fotos
- Cadastro de produtos, caixas, contas e auditoria ao vivo

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | NestJS 11 + TypeScript + Prisma 5 + Swagger |
| Frontend | React 19 + Vite + Tailwind CSS 4 + Zustand + Recharts |
| Testes | Jest + Supertest |

## Como rodar

Pré-requisito: Node.js + npm.

```bash
npm install
npm run dev          # sobe backend (NestJS) e frontend (Vite) juntos
```

Comandos separados:

```bash
npm run dev:backend    # cd backend && npm run start:dev
npm run dev:frontend   # cd frontend && npm run dev
npm run build          # build do backend e do frontend
```

## Manuais

- [MANUAL_DE_INSTALACAO_E_CONFIGURACAO.md](MANUAL_DE_INSTALACAO_E_CONFIGURACAO.md) — instalação e configuração
- [MANUAL_DO_USUARIO_PDV_E_ERP.md](MANUAL_DO_USUARIO_PDV_E_ERP.md) — manual operacional do usuário (caixa e retaguarda)

## Contato

- Fábio Arieira — https://github.com/FabioArieiraBaia
- https://fabioarieira.com · fabio@fabioarieira.com · WhatsApp +55 24 99305-0256
