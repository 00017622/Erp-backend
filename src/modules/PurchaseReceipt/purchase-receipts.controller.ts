/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiOperation, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ZodSerializerDto } from 'nestjs-zod';

import { PurchaseReceiptService } from './purchase-receipts.service';
import {
    CancelPurchaseReceiptRequestDto,
  CreatePurchaseReceiptRequestDto,
  PurchaseReceiptResponseDto,
  PurchaseReceiptResponseSchema,
} from './dto/purchase-receipts.dto';
import { createBaseResponseDto } from 'src/helpers/create-base-response.helper';

@ApiTags('Purchase Receipts')
@Controller('purchase-receipts')
export class PurchaseReceiptsController {
  constructor(private readonly service: PurchaseReceiptService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create purchase receipt (DRAFT)' })
  @ApiCreatedResponse({
    type: createBaseResponseDto(
      PurchaseReceiptResponseSchema,
      'PurchaseReceiptResponseSchema',
    ),
  })
  @ZodSerializerDto(PurchaseReceiptResponseSchema)
  async create(
    @Body() dto: CreatePurchaseReceiptRequestDto,
  ): Promise<PurchaseReceiptResponseDto> {
    return this.service.create(dto);
  }

  @Patch(':id/confirm')
  @ApiOperation({ summary: 'Confirm purchase receipt (increase stock)' })
  @ApiOkResponse({
    type: createBaseResponseDto(
      PurchaseReceiptResponseSchema,
      'PurchaseReceiptResponseSchema',
    ),
  })
  @ZodSerializerDto(PurchaseReceiptResponseSchema)
  async confirm(
    @Param('id') id: string,
  ): Promise<PurchaseReceiptResponseDto> {
    return this.service.confirm(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel confirmed purchase receipt (revert stock)' })
  @ApiOkResponse({
    type: createBaseResponseDto(
      PurchaseReceiptResponseSchema,
      'PurchaseReceiptResponseSchema',
    ),
  })
  @ZodSerializerDto(PurchaseReceiptResponseSchema)
  async cancel(
    @Param('id') id: string,
    @Body() dto: CancelPurchaseReceiptRequestDto,
  ): Promise<PurchaseReceiptResponseDto> {
    return this.service.cancel(id, dto.reason);
  }
}