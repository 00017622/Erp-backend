/* eslint-disable prettier/prettier */
import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOkResponse } from '@nestjs/swagger';
import { ZodSerializerDto } from 'nestjs-zod';

import { DashboardService } from './dashboard.service';
import {
  InventorySummaryArraySchema,
  SalesSummarySchema,
  DailySalesArraySchema,
  TopProductsArraySchema,
  PurchaseSummarySchema,
} from './dto/dashboard.dto';
import { createBaseResponseDto } from 'src/helpers/create-base-response.helper';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  @Get('inventory')
  @ApiOkResponse({ type: createBaseResponseDto(
    InventorySummaryArraySchema,
    'InventorySummaryArraySchema'
  )})
  @ZodSerializerDto(InventorySummaryArraySchema)
  getInventory() {
    return this.service.getInventorySummary();
  }

  @Get('sales/summary')
  @ApiOkResponse({ type: createBaseResponseDto(
    SalesSummarySchema,
    'SalesSummarySchema'
  )})
  @ZodSerializerDto(SalesSummarySchema)
  getSalesSummary() {
    return this.service.getSalesSummary();
  }

  @Get('sales/daily')
  @ApiOkResponse({ type: createBaseResponseDto(
    DailySalesArraySchema,
    'DailySalesArraySchema'
  )})
  @ZodSerializerDto(DailySalesArraySchema)
  getDailySales(
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.getDailySales(from, to);
  }

  @Get('products/top')
  @ApiOkResponse({ type: createBaseResponseDto(
    TopProductsArraySchema,
    'TopProductsArraySchema'
  )})
  @ZodSerializerDto(TopProductsArraySchema)
  getTopProducts(
    @Query('limit') limit?: string,
  ) {
    return this.service.getTopProducts(
      limit ? Number(limit) : 5,
    );
  }

  @Get('purchases/summary')
  @ApiOkResponse({ type: createBaseResponseDto(
    PurchaseSummarySchema,
    'PurchaseSummarySchema'
  )})
  @ZodSerializerDto(PurchaseSummarySchema)
  getPurchaseSummary() {
    return this.service.getPurchaseSummary();
  }
}