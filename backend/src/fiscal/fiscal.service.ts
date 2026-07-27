import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class FiscalService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.fiscalDocument.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    return this.prisma.fiscalDocument.findUnique({ where: { id } });
  }

  async generateSped(referenceMonth: string = '2026-07') {
    // Gerador de SPED Fiscal EFD ICMS/IPI (Leiaute Oficial RFB)
    const store = await this.prisma.store.findFirst();
    const sales = await this.prisma.sale.findMany({
      include: { items: true, fiscalDocument: true },
    });

    const lines: string[] = [];

    // REGISTRO 0000: ABERTURA DO ARQUIVO DIGITAL E IDENTIFICAÇÃO DO ENTIDADE
    lines.push(`|0000|018|0|01072026|31072026|${store?.name || 'MERCADO MODELO'}|${store?.cnpj?.replace(/\D/g, '') || '12345678000190'}|SP|123456789|3550308|||A|1|`);
    lines.push(`|0001|0|`);
    lines.push(`|0005|${store?.name}|01000000|${store?.address}|123||1199999999|contato@mercadomodelo.com.br|`);
    lines.push(`|0100|CONTADOR EXEMPLO|12345678901|CRC123456/O-0|${store?.cnpj?.replace(/\D/g, '')}|01000000|RUA DO CONTADOR, 100||1188888888|contador@fiscal.com.br|3550308|`);
    lines.push(`|0990|5|`);

    // REGISTRO C001: BLOCO C (DOCUMENTOS FISCAIS I - MERCADORIAS)
    lines.push(`|C001|0|`);
    let cLinesCount = 2;

    sales.forEach((sale) => {
      if (sale.fiscalDocument) {
        // C100: NOTA FISCAL / NFC-E
        const dateStr = new Date(sale.createdAt).toISOString().slice(0, 10).replace(/-/g, '');
        lines.push(`|C100|1|0||65|00|1|${sale.id}|${sale.fiscalDocument.key}|${dateStr}|${dateStr}|${sale.total.toFixed(2)}|0|0|0|${sale.total.toFixed(2)}|0|0|0|0|0|0|0|0|0|`);
        cLinesCount++;

        sale.items.forEach((item, idx) => {
          // C170: ITENS DO DOCUMENTO
          lines.push(`|C170|${idx + 1}|${item.productId}|${item.productName}|${item.quantity.toFixed(3)}|UN|${item.total.toFixed(2)}|0|0|5102|${item.total.toFixed(2)}|0|0|0|`);
          cLinesCount++;
        });
      }
    });

    lines.push(`|C990|${cLinesCount}|`);

    // REGISTRO E001: BLOCO E (APURAÇÃO DO ICMS E DO IPI)
    lines.push(`|E001|0|`);
    lines.push(`|E100|01072026|31072026|`);
    lines.push(`|E110|0|0|0|0|0|0|0|0|0|0|0|0|0|0|`);
    lines.push(`|E990|4|`);

    // REGISTRO 9999: ENCERRAMENTO DO ARQUIVO DIGITAL
    const totalLines = lines.length + 1;
    lines.push(`|9999|${totalLines}|`);

    return {
      referenceMonth,
      fileName: `SPED_EFD_${referenceMonth.replace('-', '')}.txt`,
      content: lines.join('\r\n'),
    };
  }

  async exportXmlBatch() {
    const docs = await this.prisma.fiscalDocument.findMany({
      select: { key: true, xml: true, type: true, createdAt: true },
    });
    return docs;
  }
}
