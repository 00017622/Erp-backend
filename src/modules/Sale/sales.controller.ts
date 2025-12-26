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
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ZodSerializerDto } from 'nestjs-zod';

import { SalesService } from './sales.service';
import {
  CreateSaleRequestDto,
  SaleResponseDto,
  SaleResponseSchema,
  CancelSaleRequestDto,
} from './dto/sales.dto';
import { createBaseResponseDto } from 'src/helpers/create-base-response.helper';

@ApiTags('Sales')
@Controller('sales')
export class SalesController {
  constructor(private readonly service: SalesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create sale (DRAFT)' })
  @ApiCreatedResponse({
    type: createBaseResponseDto(
      SaleResponseSchema,
      'SaleResponseSchema',
    ),
  })
  @ZodSerializerDto(SaleResponseSchema)
  async create(
    @Body() dto: CreateSaleRequestDto,
  ): Promise<SaleResponseDto> {
    return this.service.create(dto);
  }

  @Patch(':id/confirm')
  @ApiOperation({ summary: 'Confirm sale (decrease stock)' })
  @ApiOkResponse({
    type: createBaseResponseDto(
      SaleResponseSchema,
      'SaleResponseSchema',
    ),
  })
  @ZodSerializerDto(SaleResponseSchema)
  async confirm(
    @Param('id') id: string,
  ): Promise<SaleResponseDto> {
    return this.service.confirm(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel confirmed sale (restore stock)' })
  @ApiOkResponse({
    type: createBaseResponseDto(
      SaleResponseSchema,
      'SaleResponseSchema',
    ),
  })
  @ZodSerializerDto(SaleResponseSchema)
  async cancel(
    @Param('id') id: string,
    @Body() dto: CancelSaleRequestDto,
  ): Promise<SaleResponseDto> {
    return this.service.cancel(id, dto.reason);
  }
}
