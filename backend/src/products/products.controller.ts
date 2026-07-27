import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findAll(@Query('barcode') barcode?: string, @Query('plu') plu?: string) {
    if (barcode) return this.prisma.product.findUnique({ where: { barcode } });
    if (plu) return this.prisma.product.findUnique({ where: { plu } });
    return this.prisma.product.findMany();
  }

  @Get('fefo-alerts')
  async fefoAlerts() {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return this.prisma.product.findMany({
      where: {
        expirationDate: {
          lte: thirtyDaysFromNow,
        },
      },
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.prisma.product.findUnique({ where: { id: +id } });
  }

  @Post()
  async create(@Body() data: any) {
    return this.prisma.product.create({ data });
  }
}
