/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Sale } from 'src/common/schemas/sale/sale.schema';
import { Product } from 'src/common/schemas/products/product.schema';

import { DocumentStatus } from 'src/common/enums/document-status.enum';
import { ProductTrackingType } from 'src/common/enums/product-tracking-type.enum';

import { InventoryService } from '../Inventory/inventory.service';
import {
  CreateSaleRequestDto,
  SaleResponseDto,
} from './dto/sales.dto';

@Injectable()
export class SalesService {
  constructor(
    @InjectModel(Sale.name)
    private readonly saleModel: Model<Sale>,

    @InjectModel(Product.name)
    private readonly productModel: Model<Product>,

    private readonly inventoryService: InventoryService,
  ) {}

  async create(
    input: CreateSaleRequestDto,
  ): Promise<SaleResponseDto> {
    const sale = await this.saleModel.create({
      customerId: input.customerId,
      warehouseId: input.warehouseId,
      saleDate: new Date(input.saleDate),
      currency: input.currency,
      comment: input.comment,
      lines: input.lines.map(line => ({
        ...line,
        expirationDate: line.expirationDate
          ? new Date(line.expirationDate)
          : undefined,
      })),
      status: DocumentStatus.DRAFT,
    });

    return this.toResponseDto(sale);
  }

  async confirm(id: string): Promise<SaleResponseDto> {
    const sale = await this.saleModel.findById(id);
    if (!sale) {
      throw new BadRequestException('Sale not found');
    }

    if (sale.status !== DocumentStatus.DRAFT) {
      throw new BadRequestException(
        'Only DRAFT sales can be confirmed',
      );
    }

    for (const line of sale.lines) {
      const product = await this.productModel.findById(line.productId);
      if (!product) {
        throw new BadRequestException('Product not found');
      }

      if (product.trackingType === ProductTrackingType.VARIANT) {
        throw new BadRequestException(
          'Variant parent cannot be sold',
        );
      }

      await this.inventoryService.decreaseStock({
        productId: product._id.toString(),
        warehouseId: sale.warehouseId,
        quantity: line.quantity,
        trackingType: product.trackingType,
        serialNumbers: line.serialNumbers,
        lotCode: line.lotCode,
        expirationDate: line.expirationDate,
      });
    }

    sale.status = DocumentStatus.CONFIRMED;
    sale.confirmedAt = new Date();

    return this.toResponseDto(await sale.save());
  }

  async cancel(
    id: string,
    reason: string,
  ): Promise<SaleResponseDto> {
    const sale = await this.saleModel.findById(id);
    if (!sale) {
      throw new BadRequestException('Sale not found');
    }

    if (sale.status !== DocumentStatus.CONFIRMED) {
      throw new BadRequestException(
        'Only CONFIRMED sales can be cancelled',
      );
    }

    for (const line of sale.lines) {
      const product = await this.productModel.findById(line.productId);
      if (!product) continue;

      await this.inventoryService.increaseStock({
        productId: product._id.toString(),
        warehouseId: sale.warehouseId,
        quantity: line.quantity,
        trackingType: product.trackingType,
        serialNumbers: line.serialNumbers,
        lotCode: line.lotCode,
        expirationDate: line.expirationDate,
      });
    }

    sale.status = DocumentStatus.CANCELLED;
    sale.cancelledAt = new Date();
    sale.cancellationReason = reason;

    return this.toResponseDto(await sale.save());
  }

  private toResponseDto(sale: Sale): SaleResponseDto {
    return {
      id: sale._id.toString(),
      customerId: sale.customerId,
      warehouseId: sale.warehouseId,
      saleDate: sale.saleDate.toISOString(),
      currency: sale.currency,
      comment: sale.comment,

      lines: sale.lines.map(line => ({
        productId: line.productId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        expirationDate: line.expirationDate
          ? line.expirationDate.toISOString()
          : undefined,
        lotCode: line.lotCode,
        serialNumbers: line.serialNumbers,
      })),

      status: sale.status,
      confirmedAt: sale.confirmedAt
        ? sale.confirmedAt.toISOString()
        : undefined,
      cancelledAt: sale.cancelledAt
        ? sale.cancelledAt.toISOString()
        : undefined,
      cancellationReason: sale.cancellationReason,
    };
  }
}
