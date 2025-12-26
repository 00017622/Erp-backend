/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

import { InventoryBalance, InventoryBalanceSchema } from 'src/common/schemas/inventory/inventory-balance.schema';
import { Sale, SaleSchema } from 'src/common/schemas/sale/sale.schema';
import { PurchaseReceipt, PurchaseReceiptSchema } from 'src/common/schemas/purchase/purchase-receipt.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InventoryBalance.name, schema: InventoryBalanceSchema },
      { name: Sale.name, schema: SaleSchema },
      { name: PurchaseReceipt.name, schema: PurchaseReceiptSchema },
    ]),
  ],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
