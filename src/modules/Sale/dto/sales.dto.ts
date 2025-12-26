/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import {
  CreateSaleSchema,
  SaleLineSchema,
} from 'src/utils/zod.schema';
import { DocumentStatus } from 'src/common/enums/document-status.enum';

export const SaleResponseSchema = CreateSaleSchema.extend({
  id: z.string(),

  status: z.enum([
    DocumentStatus.DRAFT,
    DocumentStatus.CONFIRMED,
    DocumentStatus.CANCELLED,
  ]),

  confirmedAt: z.iso.datetime().optional(),
  cancelledAt: z.iso.datetime().optional(),
  cancellationReason: z.string().optional(),
});

export const SalesArrayResponseSchema = SaleResponseSchema.array();

export const CancelSaleSchema = z.object({
  reason: z.string().min(1).describe('Reason for cancelling the sale'),
});

export class CreateSaleRequestDto extends createZodDto(
  CreateSaleSchema,
) {}

export class SaleResponseDto extends createZodDto(
  SaleResponseSchema,
) {}

export class SalesArrayResponseDto extends createZodDto(
  SalesArrayResponseSchema,
) {}

export class CancelSaleRequestDto extends createZodDto(
  CancelSaleSchema,
) {}
