import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class HrService {
  constructor(private prisma: PrismaService) {}

  async findAllEmployees() {
    return this.prisma.employee.findMany({
      include: { payrolls: true },
      orderBy: { name: 'asc' },
    });
  }

  async getPayrolls() {
    return this.prisma.payroll.findMany({
      include: { employee: true },
      orderBy: { id: 'desc' },
    });
  }

  async calculatePayroll(employeeId: number, referenceMonth: string) {
    const employee = await this.prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) throw new Error('Funcionário não encontrado');

    const salary = employee.salary;

    // Cálculo INSS Progressivo (2026 Brasil)
    let inss = 0;
    if (salary <= 1412) inss = salary * 0.075;
    else if (salary <= 2666.68) inss = 1412 * 0.075 + (salary - 1412) * 0.09;
    else if (salary <= 4000) inss = 1412 * 0.075 + (2666.68 - 1412) * 0.09 + (salary - 2666.68) * 0.12;
    else inss = 1412 * 0.075 + (2666.68 - 1412) * 0.09 + (4000 - 2666.68) * 0.12 + (salary - 4000) * 0.14;

    // Cálculo IRRF
    const baseIrrf = salary - inss;
    let irrf = 0;
    if (baseIrrf > 2259.20 && baseIrrf <= 2826.65) irrf = (baseIrrf * 0.075) - 169.44;
    else if (baseIrrf > 2826.65 && baseIrrf <= 3751.05) irrf = (baseIrrf * 0.15) - 381.44;
    else if (baseIrrf > 3751.05 && baseIrrf <= 4664.68) irrf = (baseIrrf * 0.225) - 662.77;
    else if (baseIrrf > 4664.68) irrf = (baseIrrf * 0.275) - 896.00;

    if (irrf < 0) irrf = 0;

    const fgts = salary * 0.08;
    const netSalary = salary - inss - irrf;

    const payroll = await this.prisma.payroll.create({
      data: {
        employeeId: employee.id,
        referenceMonth,
        grossSalary: salary,
        inss: Number(inss.toFixed(2)),
        irrf: Number(irrf.toFixed(2)),
        fgts: Number(fgts.toFixed(2)),
        netSalary: Number(netSalary.toFixed(2)),
      },
      include: { employee: true },
    });

    return payroll;
  }
}
