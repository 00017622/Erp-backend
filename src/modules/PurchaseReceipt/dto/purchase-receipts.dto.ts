/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CreatePurchaseReceiptSchema, ProductSchema } from 'src/utils/zod.schema';
import { DocumentStatus } from 'src/common/enums/document-status.enum';

export const PurchaseReceiptResponseSchema = CreatePurchaseReceiptSchema.extend({
  id: z.string(),
  status: z.enum([DocumentStatus.DRAFT, DocumentStatus.CONFIRMED, DocumentStatus.CANCELLED]),
  confirmedAt: z.iso.datetime().optional(),
  cancelledAt: z.iso.datetime().optional(),
  cancellationReason: z.coerce.string().optional(),
});

export const PurchaseReceiptsArrayResponseSchema =
  PurchaseReceiptResponseSchema.array();

export const CancelPurchaseReceiptSchema = z.object({
  reason: z.string().min(1).describe('Reason for cancelling the receipt'),
});

export class CancelPurchaseReceiptRequestDto extends createZodDto(
  CancelPurchaseReceiptSchema,
) {}

export class PurchaseReceiptResponseDto extends createZodDto(PurchaseReceiptResponseSchema) {}

export const CreatePurchaseReceiptRequestSchema = CreatePurchaseReceiptSchema;

export class CreatePurchaseReceiptRequestDto extends createZodDto(CreatePurchaseReceiptRequestSchema) {}

export class PurchaseReceiptsArrayResponseDto extends createZodDto(
  PurchaseReceiptsArrayResponseSchema,
) {}