/* eslint-disable prettier/prettier */
import * as z from 'zod';
import { ProductTrackingType } from 'src/common/enums/product-tracking-type.enum';

export const ProductSchema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  unitOfMeasure: z.string().min(1),
  trackingType: z.enum([ProductTrackingType.EXPIRABLE, ProductTrackingType.LOT_TRACKED,
  ProductTrackingType.SERIALIZED, ProductTrackingType.SIMPLE, ProductTrackingType.VARIANT]),
  parentProductId: z.string().optional(),
  variantAttributes: z.array(z.string()).optional(),
});

export type ProductSchemaType = z.infer<typeof ProductSchema>;

export const PurchaseReceiptLineSchema = z.object({
  productId: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  expirationDate: z.iso.datetime().optional(),
  lotCode: z.string().optional(),
  serialNumbers: z.array(z.string()).optional(),
});

export type PurchaseReceiptLineSchemaType = z.infer<typeof PurchaseReceiptLineSchema>;

export const CreatePurchaseReceiptSchema = z.object({
  supplierId: z.string(),
  warehouseId: z.string(),
  receiptDate: z.iso.datetime(),
  currency: z.string(),
  invoiceNumber: z.string().optional(),
  comment: z.string().optional(),
  lines: z.array(PurchaseReceiptLineSchema).min(1),
});

export type CreatePurchaseReceiptSchemaType = z.infer<typeof CreatePurchaseReceiptSchema>;

export const SaleLineSchema = z.object({
  productId: z.string(),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  expirationDate: z.iso.datetime().optional(),
  lotCode: z.string().optional(),
  serialNumbers: z.array(z.string()).optional(),
});

export type SaleLineSchemaType = z.infer<typeof SaleLineSchema>;

export const CreateSaleSchema = z.object({
  customerId: z.string(),
  warehouseId: z.string(),
  saleDate: z.iso.datetime(),
  currency: z.string(),
  comment: z.string().optional(),
  lines: z.array(SaleLineSchema).min(1),
});

export type CreateSaleSchemaType = z.infer<typeof CreateSaleSchema>;

export const SuccessResponseSchema = <T extends z.ZodTypeAny>(dataSchema?: T) =>
  z.object({
    success: z.boolean(),
    statusCode: z.number(),
    message: z.string(),
    data: dataSchema ? dataSchema.optional() : z.any().optional(),
    timestamp: z.string(),
  });

export type SuccessResponseSchemaType<T = z.ZodTypeAny> = z.infer<
  ReturnType<typeof SuccessResponseSchema<z.ZodType<T>>>
>;