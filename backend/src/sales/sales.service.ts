import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.sale.findMany({
      include: {
        items: true,
        payments: true,
        fiscalDocument: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    return this.prisma.sale.findUnique({
      where: { id },
      include: { items: true, payments: true, fiscalDocument: true },
    });
  }

  async createSale(data: {
    storeId: number;
    userId: number;
    total: number;
    items: { productId: number; productName: string; quantity: number; unitPrice: number; total: number }[];
    payments: { method: string; amount: number }[];
  }) {
    // Transação Prisma: Criar Venda, Itens, Pagamentos e dar baixa no estoque dos produtos
    return this.prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          storeId: data.storeId || 1,
          userId: data.userId || 1,
          total: data.total,
          status: 'CLOSED',
          items: {
            create: data.items,
          },
          payments: {
            create: data.payments,
          },
        },
        include: { items: true, payments: true },
      });

      // Baixa no estoque dos produtos
      for (const item of data.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

      // Emissão automática de documento fiscal NFC-e simulado
      const fiscalKey = '3526071234567800019065001000000' + String(sale.id).padStart(6, '0') + '12345678';
      const fiscalXml = `<nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><NFe><infNFe Id="NFe${fiscalKey}"><ide><cUF>35</cUF><cNF>12345678</cNF><natOp>VENDA MERCADORIA</natOp><mod>65</mod><serie>1</serie><nNF>${sale.id}</nNF><dhEmi>${new Date().toISOString()}</dhEmi></ide><total><ICMSTot><vNF>${sale.total.toFixed(2)}</vNF></ICMSTot></total></infNFe></NFe></nfeProc>`;

      await tx.fiscalDocument.create({
        data: {
          type: 'NFCE',
          key: fiscalKey,
          xml: fiscalXml,
          status: 'AUTHORIZED',
          protocol: '135260001234567',
          saleId: sale.id,
        },
      });

      return sale;
    });
  }

  async getMetrics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySales = await this.prisma.sale.findMany({
      where: {
        createdAt: { gte: today },
      },
    });

    const totalRevenue = todaySales.reduce((acc, s) => acc + s.total, 0);
    const totalCount = todaySales.length;
    const averageTicket = totalCount > 0 ? totalRevenue / totalCount : 0;

    return {
      todayRevenue: totalRevenue,
      todaySalesCount: totalCount,
      averageTicket,
    };
  }
}
