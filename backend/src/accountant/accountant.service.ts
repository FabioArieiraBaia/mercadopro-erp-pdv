import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AccountantService {
  constructor(private prisma: PrismaService) {}

  async getDashboardSummary() {
    const totalSales = await this.prisma.sale.count();
    const totalFiscalDocs = await this.prisma.fiscalDocument.count();
    const sales = await this.prisma.sale.findMany({ select: { total: true } });
    const totalFaturamento = sales.reduce((acc, s) => acc + s.total, 0);

    return {
      totalSales,
      totalFiscalDocs,
      totalFaturamento,
      icmsEstimado: totalFaturamento * 0.07, // Estimativa Simples Nacional
      pisCofinsEstimado: totalFaturamento * 0.0365,
    };
  }
}
