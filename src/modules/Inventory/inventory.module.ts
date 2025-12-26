/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { MongooseModule } from '@nestjs/mongoose';
import { InventoryTracking, InventoryTrackingSchema } from 'src/common/schemas/inventory/inventory-tracking.schema';
import { InventoryBalance, InventoryBalanceSchema } from 'src/common/schemas/inventory/inventory-balance.schema';

@Module({
   imports: [
    MongooseModule.forFeature([
      { name: InventoryBalance.name, schema: InventoryBalanceSchema },
      { name: InventoryTracking.name, schema: InventoryTrackingSchema },
    ]),
  ],
  providers: [InventoryService],
  controllers: [],
  exports: [InventoryService]
})
export class InventoryModule {}