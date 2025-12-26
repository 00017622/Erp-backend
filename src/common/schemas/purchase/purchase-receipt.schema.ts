import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DocumentStatus } from 'src/common/enums/document-status.enum';

@Schema({ timestamps: true })
export class PurchaseReceiptLine {
  @Prop({ required: true, ref: 'Product' })
  productId: string;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  unitPrice: number;

  // tracking
  @Prop()
  expirationDate?: Date;

  @Prop()
  lotCode?: string;

  @Prop({ type: [String] })
  serialNumbers?: string[];
}

@Schema({ timestamps: true })
export class PurchaseReceipt extends Document {
  @Prop({ required: true })
  supplierId: string;

  @Prop({ required: true })
  warehouseId: string;

  @Prop({ required: true })
  receiptDate: Date;

  @Prop({ required: true })
  currency: string;

  @Prop()
  invoiceNumber?: string;

  @Prop()
  comment?: string;

  @Prop({
    type: String,
    enum: DocumentStatus,
    default: DocumentStatus.DRAFT,
  })
  status: DocumentStatus;

  @Prop({ type: [PurchaseReceiptLine], required: true })
  lines: PurchaseReceiptLine[];

  // audit
  @Prop()
  confirmedAt?: Date;

  @Prop()
  cancelledAt?: Date;

  @Prop()
  cancellationReason?: string;
}

export const PurchaseReceiptSchema =
  SchemaFactory.createForClass(PurchaseReceipt);
