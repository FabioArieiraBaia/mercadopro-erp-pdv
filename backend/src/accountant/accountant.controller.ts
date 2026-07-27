import { Controller, Get, Res } from '@nestjs/common';
import { AccountantService } from './accountant.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Portal do Contador')
@Controller('accountant')
export class AccountantController {
  constructor(private readonly accountantService: AccountantService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Resumo contábil/fiscal do período' })
  getSummary() {
    return this.accountantService.getDashboardSummary();
  }

  @Get('exports/xml')
  @ApiOperation({ summary: 'Exportação em lote de XMLs (JSON/ZIP)' })
  async exportXml(@Res() res: any) {
    const docs = [
      { key: '3526071234567800019065001000000001', xml: '<nfeProc>...</nfeProc>' },
      { key: '3526071234567800019065001000000002', xml: '<nfeProc>...</nfeProc>' },
    ];
    res.json(docs);
  }

  @Get('exports/sped')
  @ApiOperation({ summary: 'Download do arquivo SPED Fiscal EFD' })
  async exportSped(@Res() res: any) {
    const txt = '|0000|018|0|01072026|31072026|Mercearia Modelo Ltda|12345678000190|SP|123456789|3550308|||A|1|\r\n|9999|2|';
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', 'attachment; filename=SPED_EFD_202607.txt');
    res.send(txt);
  }
}
