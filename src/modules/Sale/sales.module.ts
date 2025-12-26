/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Sale, SaleSchema } from 'src/common/schemas/sale/sale.schema';
import { Product, ProductsSchema } from 'src/common/schemas/products/product.schema';

import { SalesService } from './sales.service';
import { SalesController } from './sales.controller';

import { InventoryModule } from '../Inventory/inventory.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Sale.name, schema: SaleSchema },
      { name: Product.name, schema: ProductsSchema },
    ]),
    InventoryModule,
  ],
  providers: [SalesService],
  controllers: [SalesController],
})
export class SalesModule {}
