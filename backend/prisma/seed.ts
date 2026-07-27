import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const store = await prisma.store.create({
    data: {
      name: 'Mercearia & Mercado Modelo Ltda',
      cnpj: '12.345.678/0001-90',
      stateRegistration: '123456789',
      address: 'Rua das Flores, 123',
      taxRegime: 'Simples Nacional',
    },
  });

  const user = await prisma.user.create({
    data: {
      username: 'admin',
      password: 'password123', // In a real app this should be hashed
      role: 'ADMIN',
    },
  });

  const prodRefrigerante = await prisma.product.create({
    data: {
      barcode: '7891010101010',
      name: 'Refrigerante Cola 2L',
      price: 8.5,
      costPrice: 5.0,
      unit: 'UN',
      ncm: '22021000',
      cfop: '5102',
      stock: 100,
      minStock: 20,
    },
  });

  const prodCarne = await prisma.product.create({
    data: {
      plu: '1001',
      name: 'Carne Bovina Kg',
      price: 35.0,
      costPrice: 20.0,
      unit: 'KG',
      ncm: '02013000',
      cfop: '5102',
      isWeighted: true,
      stock: 50,
      minStock: 10,
    },
  });

  const emp = await prisma.employee.create({
    data: {
      name: 'João da Silva',
      cpf: '123.456.789-00',
      role: 'Caixa',
      salary: 1500.0,
      admissionDate: new Date('2023-01-01'),
    },
  });

  await prisma.payroll.create({
    data: {
      employeeId: emp.id,
      referenceMonth: '2023-10',
      grossSalary: 1500.0,
      inss: 112.5,
      irrf: 0.0,
      fgts: 120.0,
      netSalary: 1387.5,
    },
  });

  const sale = await prisma.sale.create({
    data: {
      storeId: store.id,
      userId: user.id,
      total: 43.5,
      status: 'CLOSED',
      items: {
        create: [
          {
            productId: prodRefrigerante.id,
            productName: prodRefrigerante.name,
            quantity: 1,
            unitPrice: 8.5,
            total: 8.5,
          },
          {
            productId: prodCarne.id,
            productName: prodCarne.name,
            quantity: 1,
            unitPrice: 35.0,
            total: 35.0,
          },
        ],
      },
      payments: {
        create: [
          {
            method: 'PIX',
            amount: 43.5,
          },
        ],
      },
    },
  });

  await prisma.fiscalDocument.create({
    data: {
      saleId: sale.id,
      type: 'NFCE',
      key: '12345678901234567890123456789012345678901234',
      xml: '<xml>nota fiscal ficticia</xml>',
      status: 'AUTHORIZED',
      protocol: '123456789',
    },
  });

  console.log('Database seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
