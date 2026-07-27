import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { SalesModule } from './sales/sales.module';
import { FiscalModule } from './fiscal/fiscal.module';
import { HrModule } from './hr/hr.module';
import { AccountantModule } from './accountant/accountant.module';
import { HardwareModule } from './hardware/hardware.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ProductsModule,
    SalesModule,
    FiscalModule,
    HrModule,
    AccountantModule,
    HardwareModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
