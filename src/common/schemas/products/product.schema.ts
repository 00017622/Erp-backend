/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
import { ProductTrackingType } from "src/common/enums/product-tracking-type.enum";

@Schema({timestamps: true})
export class Product extends Document {
    @Prop({required: true})
    name: string;

    @Prop({required: true, unique: true})
    sku: string;

    @Prop({required: true})
    unitOfMeasure: string;

    @Prop({type: String, required: true, enum: ProductTrackingType})
    trackingType: ProductTrackingType

    @Prop({default: true})
    isActive: boolean

    @Prop({type: String, ref: 'Product', default: null})
    parentProductId?: string;

    @Prop({type: [String]})
    variantAttributes?: string[]
}

export const ProductsSchema = SchemaFactory.createForClass(Product);