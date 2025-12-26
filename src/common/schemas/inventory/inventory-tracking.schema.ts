/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

@Schema({ timestamps: true })
export class InventoryTracking extends Document {
  @Prop({ required: true, ref: 'Product' })
  productId: string;

  @Prop({ required: true })
  warehouseId: string;

  @Prop()
  serialNumber?: string;

  @Prop()
  lotCode?: string;

  @Prop()
  expirationDate?: Date;

  @Prop({ required: true, default: 0 })
  quantity: number;

  @Prop({ default: false })
  isSold: boolean;
}

export const InventoryTrackingSchema =
  SchemaFactory.createForClass(InventoryTracking);