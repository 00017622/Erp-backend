/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PurchaseReceipt } from 'src/common/schemas/purchase/purchase-receipt.schema';
import { DocumentStatus } from 'src/common/enums/document-status.enum';
import { ProductTrackingType } from 'src/common/enums/product-tracking-type.enum';
import { Product } from 'src/common/schemas/products/product.schema';
import { InventoryService } from '../Inventory/inventory.service';
import { CreatePurchaseReceiptRequestDto, PurchaseReceiptResponseDto } from './dto/purchase-receipts.dto';

@Injectable()
export class PurchaseReceiptService {
    constructor(
        @InjectModel(PurchaseReceipt.name)
        private receiptModel: Model<PurchaseReceipt>,
        @InjectModel(Product.name)
        private productModel: Model<Product>,
        private inventoryService: InventoryService,
    ) {}
    
    async create(
  input: CreatePurchaseReceiptRequestDto,
): Promise<PurchaseReceiptResponseDto> {

  const receipt = await this.receiptModel.create({
    supplierId: input.supplierId,
    warehouseId: input.warehouseId,
    receiptDate: new Date(input.receiptDate),
    currency: input.currency,
    invoiceNumber: input.invoiceNumber,
    comment: input.comment,
    lines: input.lines.map(line => ({
      ...line,
      expirationDate: line.expirationDate
        ? new Date(line.expirationDate)
        : undefined,
    })),
    status: DocumentStatus.DRAFT,
  });

  return this.toResponseDto(receipt);
}


async confirm(id: string): Promise<PurchaseReceiptResponseDto> {
    const receipt = await this.receiptModel.findById(id);

    if (!receipt) {
        throw new BadRequestException('Receipt not found');
    }

    if (receipt.status !== DocumentStatus.DRAFT) {
        throw new BadRequestException('Only DRAFT receipts can be confirmed');
    }

    for (const line of receipt.lines) {
        const product = await this.productModel.findById(line.productId);

        if (!product) {
        throw new BadRequestException('Product not found');
        }

        if (product.trackingType === ProductTrackingType.VARIANT) {
        throw new BadRequestException('Variant parent cannot be received');
        }

        await this.inventoryService.increaseStock({
        productId: product._id.toString(),
        warehouseId: receipt.warehouseId,
        quantity: line.quantity,
        trackingType: product.trackingType,
        serialNumbers: line.serialNumbers,
        lotCode: line.lotCode,
        expirationDate: line.expirationDate,
        });
  }

  receipt.status = DocumentStatus.CONFIRMED;
  receipt.confirmedAt = new Date();

  const saved = await receipt.save();
  return this.toResponseDto(saved);
}

    async cancel(id: string, reason: string): Promise<PurchaseReceiptResponseDto> {
  const receipt = await this.receiptModel.findById(id);

  if (!receipt) {
    throw new BadRequestException('No receipt found');
  }

  if (receipt.status !== DocumentStatus.CONFIRMED) {
    throw new BadRequestException('Only CONFIRMED receipts can be cancelled');
  }

  for (const line of receipt.lines) {
    const product = await this.productModel.findById(line.productId);
    if (!product) continue;

    await this.inventoryService.decreaseStock({
      productId: product._id.toString(),
      warehouseId: receipt.warehouseId,
      quantity: line.quantity,
      trackingType: product.trackingType,
      serialNumbers: line.serialNumbers,
      lotCode: line.lotCode,
      expirationDate: line.expirationDate,
    });
  }

  receipt.status = DocumentStatus.CANCELLED;
  receipt.cancelledAt = new Date();
  receipt.cancellationReason = reason;

  const saved = await receipt.save();
  return this.toResponseDto(saved);
}

private toResponseDto(
  receipt: PurchaseReceipt,
): PurchaseReceiptResponseDto {
  return {
    id: receipt._id.toString(),
    supplierId: receipt.supplierId,
    warehouseId: receipt.warehouseId,
    receiptDate: receipt.receiptDate.toISOString(),
    currency: receipt.currency,
    invoiceNumber: receipt.invoiceNumber,
    comment: receipt.comment,

    lines: receipt.lines.map(line => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      expirationDate: line.expirationDate
        ? line.expirationDate.toISOString()
        : undefined,
      lotCode: line.lotCode,
      serialNumbers: line.serialNumbers,
    })),

    status: receipt.status,
    confirmedAt: receipt.confirmedAt
      ? receipt.confirmedAt.toISOString()
      : undefined,
    cancelledAt: receipt.cancelledAt
      ? receipt.cancelledAt.toISOString()
      : undefined,
    cancellationReason: receipt.cancellationReason,
  };
}
    }


