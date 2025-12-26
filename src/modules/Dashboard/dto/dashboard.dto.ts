/* eslint-disable prettier/prettier */
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const InventorySummarySchema = z.object({
  productId: z.string(),
  warehouseId: z.string(),
  quantity: z.number(),
});

export const InventorySummaryArraySchema =
  InventorySummarySchema.array();

export class InventorySummaryResponseDto extends createZodDto(
  InventorySummaryArraySchema,
) {}

export const SalesSummarySchema = z.object({
  totalSalesCount: z.number(),
  totalRevenue: z.number(),
});

export class SalesSummaryResponseDto extends createZodDto(
  SalesSummarySchema,
) {}

export const DailySalesItemSchema = z.object({
  date: z.iso.datetime(),
  saleCount: z.number(),
  totalRevenue: z.number(),
});

export const DailySalesArraySchema =
  DailySalesItemSchema.array();

export class DailySalesResponseDto extends createZodDto(
  DailySalesArraySchema,
) {}

export const TopProductSchema = z.object({
  productId: z.string(),
  totalQuantity: z.number(),
});

export const TopProductsArraySchema =
  TopProductSchema.array();

export class TopProductsResponseDto extends createZodDto(
  TopProductsArraySchema,
) {}

export const PurchaseSummarySchema = z.object({
  totalReceipts: z.number(),
  totalCost: z.number(),
});

export class PurchaseSummaryResponseDto extends createZodDto(
  PurchaseSummarySchema,
) {}
