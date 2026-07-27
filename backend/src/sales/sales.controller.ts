import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Controller('sales')
export class SalesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.sale.findMany({ include: { items: true, payments: true } });
  }

  @Post()
  async create(@Body() data: any) {
    const sale = await this.prisma.sale.create({
      data: {
        storeId: data.storeId,
        userId: data.userId,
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
    
    // Simulate fiscal document generation
    await this.prisma.fiscalDocument.create({
      data: {
        saleId: sale.id,
        type: 'NFCE',
        key: Math.random().toString().slice(2, 46).padEnd(44, '0'),
        xml: '<xml>nota fiscal ficticia gerada</xml>',
        status: 'AUTHORIZED',
        protocol: Math.random().toString().slice(2, 11),
      }
    });

    return sale;
  }

  @Post('cash-register/close')
  async closeCashRegister() {
    return { status: 'success', message: 'Caixa fechado' };
  }

  @Post('cash-register/bleed')
  async bleed(@Body() data: { amount: number }) {
    return { status: 'success', message: `Sangria de ${data.amount} registrada` };
  }
}
