/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { InventoryBalance } from 'src/common/schemas/inventory/inventory-balance.schema';
import { Sale } from 'src/common/schemas/sale/sale.schema';
import { PurchaseReceipt } from 'src/common/schemas/purchase/purchase-receipt.schema';
import { DocumentStatus } from 'src/common/enums/document-status.enum';
import { DailySalesResponseDto, InventorySummaryResponseDto, PurchaseSummaryResponseDto, SalesSummaryResponseDto, TopProductsResponseDto } from './dto/dashboard.dto';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(InventoryBalance.name)
    private readonly inventoryBalanceModel: Model<InventoryBalance>,

    @InjectModel(Sale.name)
    private readonly saleModel: Model<Sale>,

    @InjectModel(PurchaseReceipt.name)
    private readonly purchaseReceiptModel: Model<PurchaseReceipt>,
  ) {}

  async getInventorySummary(): Promise<InventorySummaryResponseDto> {
    return this.inventoryBalanceModel.find().lean();
  }

  async getSalesSummary(): Promise<SalesSummaryResponseDto> {
    const result = await this.saleModel.aggregate([
      { $match: { status: DocumentStatus.CONFIRMED } },
      { $unwind: '$lines' },
      {
        $group: {
          _id: null,
          totalSalesCount: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $multiply: ['$lines.quantity', '$lines.unitPrice'],
            },
          },
        },
      },
    ]);

    return (
      result[0] ?? { totalSalesCount: 0, totalRevenue: 0 }
    );
  }

  async getDailySales(from?: string, to?: string): Promise<DailySalesResponseDto> {
    const match: any = {
      status: DocumentStatus.CONFIRMED,
    };

    if (from || to) {
      match.saleDate = {};
      if (from) match.saleDate.$gte = new Date(from);
      if (to) match.saleDate.$lte = new Date(to);
    }

    return this.saleModel.aggregate([
      { $match: match },
      { $unwind: '$lines' },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$saleDate',
            },
          },
          saleCount: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $multiply: ['$lines.quantity', '$lines.unitPrice'],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          date: '$_id',
          saleCount: 1,
          totalRevenue: 1,
        },
      },
      { $sort: { date: 1 } },
    ]);
  }

  async getTopProducts(limit = 5): Promise<TopProductsResponseDto> {
    return this.saleModel.aggregate([
      { $match: { status: DocumentStatus.CONFIRMED } },
      { $unwind: '$lines' },
      {
        $group: {
          _id: '$lines.productId',
          totalQuantity: { $sum: '$lines.quantity' },
        },
      },
      {
        $project: {
          _id: 0,
          productId: '$_id',
          totalQuantity: 1,
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: limit },
    ]);
  }

  async getPurchaseSummary(): Promise<PurchaseSummaryResponseDto> {
    const result = await this.purchaseReceiptModel.aggregate([
      { $match: { status: DocumentStatus.CONFIRMED } },
      { $unwind: '$lines' },
      {
        $group: {
          _id: null,
          totalReceipts: { $sum: 1 },
          totalCost: {
            $sum: {
              $multiply: ['$lines.quantity', '$lines.unitPrice'],
            },
          },
        },
      },
    ]);

    return (
      result[0] ?? { totalReceipts: 0, totalCost: 0 }
    );
  }
}