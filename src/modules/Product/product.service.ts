/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ProductTrackingType } from "src/common/enums/product-tracking-type.enum";
import { CreateProductRequestDto, ProductsArrayResponseDto, ProductSingleResponseDto } from "src/modules/Product/dto/products.dto";
import { Product } from "src/common/schemas/products/product.schema";

@Injectable()
export class ProductService {
    constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<Product>) {}

    async create(input: CreateProductRequestDto): Promise<ProductSingleResponseDto> {
        const existingSku = await this.productModel.findOne({sku: input.sku});

        if (existingSku) {
            throw new BadRequestException('SKU must be unique')
        }

        if (input.trackingType === ProductTrackingType.VARIANT) {
            if (!input.variantAttributes || input.variantAttributes.length == 0 ) {
                throw new BadRequestException('Variant type of parent should have variants present')
            }
        } else {
            if (input.parentProductId) {
                throw new BadRequestException('Only VARIANT products can have parentProductId')
            }
        }

        const product = await new this.productModel(input).save();

        return product;
    }

    async findAll(): Promise<ProductsArrayResponseDto> {
        return this.productModel.find({ isActive: true });
    }

    async findById(id: string): Promise<ProductSingleResponseDto> {
        const product = await this.productModel.findById(id);

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        return product;
  }
  
  async update(id: string, input: Partial<CreateProductRequestDto>): Promise<ProductSingleResponseDto> {
    const product = await this.productModel.findById(id);

    if (!product) {
            throw new NotFoundException('Product not found');
        }

    if (input.trackingType && input.trackingType !== product?.trackingType) {
        throw new  BadRequestException('Changing tracking type is forbidden')
    }

    if (input.sku && input.sku !== product?.sku)  {
        throw new BadRequestException('Changing SKU is forbidden');
    }

    Object.assign(product, input);
    return product?.save();
  }

  async deactivate(id: string): Promise<ProductSingleResponseDto> {
        const product = await this.productModel.findById(id);

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        product.isActive = false;

        return product.save();
  }
    
}