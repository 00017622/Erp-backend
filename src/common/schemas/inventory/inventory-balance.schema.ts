/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

@Schema({ timestamps: true })
export class InventoryBalance extends Document {
  @Prop({ required: true, ref: 'Product' })
  productId: string;

  @Prop({ required: true })
  warehouseId: string;

  @Prop({ required: true, default: 0 })
  quantity: number;
}

export const InventoryBalanceSchema =
  SchemaFactory.createForClass(InventoryBalance);