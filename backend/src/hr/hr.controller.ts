import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Controller('hr')
export class HrController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('employees')
  async getEmployees() {
    return this.prisma.employee.findMany();
  }

  @Post('employees')
  async createEmployee(@Body() data: any) {
    return this.prisma.employee.create({ data });
  }

  @Post('payroll/calculate')
  async calculatePayroll(@Body() data: { employeeId: number; referenceMonth: string }) {
    const employee = await this.prisma.employee.findUnique({ where: { id: data.employeeId } });
    if (!employee) return { error: 'Employee not found' };

    const inss = employee.salary * 0.075; // Simplification
    const irrf = 0; // Simplification
    const fgts = employee.salary * 0.08;
    const netSalary = employee.salary - inss - irrf;

    return this.prisma.payroll.create({
      data: {
        employeeId: employee.id,
        referenceMonth: data.referenceMonth,
        grossSalary: employee.salary,
        inss,
        irrf,
        fgts,
        netSalary,
      }
    });
  }

  @Get('payslip/:id')
  async getPayslip(@Param('id') id: string) {
    return this.prisma.payroll.findUnique({
      where: { id: +id },
      include: { employee: true }
    });
  }
}
