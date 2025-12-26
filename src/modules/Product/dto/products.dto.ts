/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ProductSchema } from 'src/utils/zod.schema';

export const CreateProductRequestSchema = ProductSchema;

export const UpdateProductRequestSchema = ProductSchema;

export const ProductsArrayResponseSchema = ProductSchema.array();

export const ProductSingleResponseSchema = ProductSchema;

export class CreateProductRequestDto extends createZodDto(CreateProductRequestSchema) {}

export class UpdateProductRequestDto extends createZodDto(UpdateProductRequestSchema) {}

export class ProductsArrayResponseDto extends createZodDto(ProductsArrayResponseSchema) {}

export class ProductSingleResponseDto extends createZodDto(ProductSingleResponseSchema) {}