/* eslint-disable prettier/prettier */
import { Prop } from "@nestjs/mongoose";
import { DocumentStatus } from "../../enums/document-status.enum";

export class BaseDocument {
    @Prop({type: String, enum: DocumentStatus, default: DocumentStatus.DRAFT})
    status: DocumentStatus;

    @Prop()
    createdBy: string;

    @Prop({ default: Date.now })
    createdAt: Date;

    @Prop()
    confirmedBy?: string;

    @Prop()
    confirmedAt?: Date;

    @Prop()
    cancelledBy?: string;

    @Prop()
    cancelledAt?: Date;

    @Prop()
    cancellationReason?: string;
}