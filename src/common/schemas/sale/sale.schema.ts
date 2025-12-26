/* eslint-disable prettier/prettier */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DocumentStatus } from 'src/common/enums/document-status.enum';

@Schema({ timestamps: true })
export class Sale extends Document {
  @Prop({ required: true })
  customerId: string;

  @Prop({ required: true })
  warehouseId: string;

  @Prop({ required: true })
  saleDate: Date;

  @Prop({ required: true })
  currency: string;

  @Prop()
  comment?: string;

  @Prop({ type: Array, required: true })
  lines: {
    productId: string;
    quantity: number;
    unitPrice: number;
    expirationDate?: Date;
    lotCode?: string;
    serialNumbers?: string[];
  }[];

  @Prop({ enum: DocumentStatus, default: DocumentStatus.DRAFT })
  status: DocumentStatus;

  @Prop()
  confirmedAt?: Date;

  @Prop()
  cancelledAt?: Date;

  @Prop()
  cancellationReason?: string;
}

export const SaleSchema =
  SchemaFactory.createForClass(Sale);
