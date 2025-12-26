/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EnvModule } from './config/env/env-module';
import { ConfigService } from '@nestjs/config';
import { EnvType } from './config/env/env-validation';
import { ProductsModule } from './modules/Product/product.module';
import { PurchaseReceiptsModule } from './modules/PurchaseReceipt/purchase-receipts.module';
import { SalesModule } from './modules/Sale/sales.module';
import { DashboardModule } from './modules/Dashboard/dashboard.module';

@Module({
  imports: [
    EnvModule,
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<EnvType>) => ({
        uri: configService.getOrThrow<EnvType['MONGO_URI']>('MONGO_URI'),
      }),
    }),
    ProductsModule,
    PurchaseReceiptsModule,
    SalesModule,
    DashboardModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
