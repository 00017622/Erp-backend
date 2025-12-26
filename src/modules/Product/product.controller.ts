/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ZodSerializerDto } from 'nestjs-zod';
import { ProductService } from './product.service';
import {
  CreateProductRequestDto,
  ProductSingleResponseDto,
  ProductsArrayResponseDto,
  UpdateProductRequestDto,
  ProductSingleResponseSchema,
  ProductsArrayResponseSchema,
} from 'src/modules/Product/dto/products.dto';
import { createBaseResponseDto } from 'src/helpers/create-base-response.helper';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productsService: ProductService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create product' })
  @ApiCreatedResponse({
    type: createBaseResponseDto(
      ProductSingleResponseSchema,
      'ProductSingleResponse',
    ),
  })
  @ZodSerializerDto(ProductSingleResponseSchema)
  async create(
    @Body() input: CreateProductRequestDto,
  ): Promise<ProductSingleResponseDto> {
    return this.productsService.create(input);
  }

  @Get()
  @ApiOperation({ summary: 'Get all active products' })
  @ApiOkResponse({
    type: createBaseResponseDto(
      ProductsArrayResponseSchema,
      'ProductsArrayResponse',
    ),
  })
  @ZodSerializerDto(ProductsArrayResponseSchema)
  async findAll(): Promise<ProductsArrayResponseDto> {
    return this.productsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by id' })
  @ApiOkResponse({
    type: createBaseResponseDto(
      ProductSingleResponseSchema,
      'ProductSingleResponse',
    ),
  })
  @ZodSerializerDto(ProductSingleResponseSchema)
  async findOne(
    @Param('id') id: string,
  ): Promise<ProductSingleResponseDto> {
    return this.productsService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update product (ERP-safe)' })
  @ApiOkResponse({
    type: createBaseResponseDto(
      ProductSingleResponseSchema,
      'ProductSingleResponse',
    ),
  })
  @ZodSerializerDto(ProductSingleResponseSchema)
  async update(
    @Param('id') id: string,
    @Body() input: UpdateProductRequestDto,
  ): Promise<ProductSingleResponseDto> {
    return this.productsService.update(id, input);
  }

  @Patch(':id/deactivate')
  @ApiOperation({ summary: 'Deactivate product (soft delete)' })
  @ApiOkResponse({
    type: createBaseResponseDto(
      ProductSingleResponseSchema,
      'ProductSingleResponse',
    ),
  })
  @ZodSerializerDto(ProductSingleResponseSchema)
  async deactivate(
    @Param('id') id: string,
  ): Promise<ProductSingleResponseDto> {
    return this.productsService.deactivate(id);
  }
}
