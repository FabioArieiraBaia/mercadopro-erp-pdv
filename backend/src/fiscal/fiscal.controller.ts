import { Controller, Get, Post, Body, Query, Res } from '@nestjs/common';
import { FiscalService } from './fiscal.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Fiscal & SPED')
@Controller('fiscal')
export class FiscalController {
  constructor(private readonly fiscalService: FiscalService) {}

  @Get('documents')
  @ApiOperation({ summary: 'Listar documentos fiscais emitidos (NFC-e / NF-e)' })
  findAll() {
    return this.fiscalService.findAll();
  }

  @Post('nfce')
  @ApiOperation({ summary: 'Simular emissão de NFC-e' })
  async emitNfce(@Body() data: any) {
    const key = '3526071234567800019065001' + Math.floor(Math.random() * 89999999 + 10000000);
    return {
      status: 'AUTHORIZED',
      key,
      protocol: '135260009876543',
      message: 'NFC-e emitida e autorizada com sucesso',
    };
  }

  @Get('sped/generate')
  @ApiOperation({ summary: 'Gerar arquivo SPED Fiscal EFD ICMS/IPI em formato TXT' })
  async generateSped(@Query('month') month: string, @Res() res: any) {
    const result = await this.fiscalService.generateSped(month || '2026-07');
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename=${result.fileName}`);
    res.send(result.content);
  }

  @Get('exports/xml')
  @ApiOperation({ summary: 'Exportar lote de XMLs para contabilidade' })
  exportXmlBatch() {
    return this.fiscalService.exportXmlBatch();
  }
}
