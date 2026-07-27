import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.product.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException('Produto não encontrado');
    return product;
  }

  async findByCode(code: string) {
    // Busca por barcode ou PLU
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [
          { barcode: code },
          { plu: code },
        ],
      },
    });
    if (!product) throw new NotFoundException('Produto não encontrado pelo código/PLU');
    return product;
  }

  async getFefoAlerts() {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    return this.prisma.product.findMany({
      where: {
        expirationDate: {
          lte: thirtyDaysFromNow,
        },
      },
      orderBy: { expirationDate: 'asc' },
    });
  }

  async create(data: any) {
    return this.prisma.product.create({ data });
  }

  async update(id: number, data: any) {
    return this.prisma.product.update({
      where: { id },
      data,
    });
  }
}
