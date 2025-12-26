/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PurchaseReceipt, PurchaseReceiptSchema } from 'src/common/schemas/purchase/purchase-receipt.schema';
import { PurchaseReceiptService } from './purchase-receipts.service';
import { PurchaseReceiptsController } from './purchase-receipts.controller';
import { InventoryModule } from '../Inventory/inventory.module';
import { ProductsModule } from '../Product/product.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PurchaseReceipt.name, schema: PurchaseReceiptSchema },
    ]),
    ProductsModule,
    InventoryModule,
  ],
  providers: [PurchaseReceiptService],
  controllers: [PurchaseReceiptsController],
})
export class PurchaseReceiptsModule {}
