/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ProductTrackingType } from "src/common/enums/product-tracking-type.enum";
import { InventoryBalance } from "src/common/schemas/inventory/inventory-balance.schema";
import { InventoryTracking } from "src/common/schemas/inventory/inventory-tracking.schema";

@Injectable()
export class InventoryService {
    constructor(
        @InjectModel(InventoryBalance.name)
        private balanceModel: Model<InventoryBalance>,
        @InjectModel(InventoryTracking.name)
        private trackingModel: Model<InventoryTracking>,
    ) {}

    async increaseStock(params: {
        productId: string;
        warehouseId: string;
        quantity: number;
        trackingType: ProductTrackingType;
        serialNumbers?: string[];
        lotCode?: string;
        expirationDate?: Date;
  }) {
        await this.balanceModel.updateOne(
            {productId: params.productId, warehouseId: params.warehouseId},
            {$inc: {quantity: params.quantity}},
            {upsert: true},
        )

        switch(params.trackingType) {
            case ProductTrackingType.SERIALIZED:
            if (!params.serialNumbers || params.serialNumbers.length !== params.quantity) {
                throw new BadRequestException('Serial count mismatch');
            }

            for (const serial of params.serialNumbers) {
                const exists  = await this.trackingModel.findOne({serialNumber: serial});

                if (exists) {
                    throw new BadRequestException(`Serial ${serial} already exists`);
                }

                await this.trackingModel.create({
                productId: params.productId,
                warehouseId: params.warehouseId,
                serialNumber: serial,
                quantity: 1,
                });
        }
            break;

            case ProductTrackingType.LOT_TRACKED:
                if (!params.lotCode) {
                    throw new BadRequestException('lotCode required')
                }

                await this.trackingModel.updateOne(
                { productId: params.productId, warehouseId: params.warehouseId, lotCode: params.lotCode },
                { $inc: { quantity: params.quantity } },
                { upsert: true },
                );
            break;

            case ProductTrackingType.EXPIRABLE:
                if(!params.expirationDate) {
                    throw new BadRequestException('expirationDate required')
                }

                await this.trackingModel.updateOne(
                    {
                        productId: params.productId,
                        warehouseId: params.warehouseId,
                        expirationDate: params.expirationDate,
                    },
                    { $inc: { quantity: params.quantity } },
                    { upsert: true },
                );
            break;

               case ProductTrackingType.SIMPLE:
                break;

             case ProductTrackingType.VARIANT:
              throw new BadRequestException(
                'Variant products cannot have inventory',
             );

            default:
                throw new BadRequestException(
                  `Unsupported tracking type: ${params.trackingType}`,
                );
            }
        }

        async checkAvailability(productId: string, warehouseId: string, qty: number) {
            const balance = await this.balanceModel.findOne({ productId, warehouseId });

            return balance && balance.quantity >= qty;
        }
        
         async decreaseStock(params: {
        productId: string;
        warehouseId: string;
        quantity: number;
        trackingType: ProductTrackingType;
        serialNumbers?: string[];
        lotCode?: string;
        expirationDate?: Date;
  }) {
    const balance = await this.balanceModel.findOne({productId: params.productId, warehouseId: params.warehouseId});

    if (!balance || balance.quantity < params.quantity) {
        throw new BadRequestException('Insufficient stock');
    }

    switch(params.trackingType) {
        case ProductTrackingType.SERIALIZED: {
            if (!params.serialNumbers || params.serialNumbers.length !== params.quantity) {
                throw new BadRequestException('Serial count mismatch');
            }

            const serialRecords = await this.trackingModel.find({
                productId: params.productId,
                warehouseId: params.warehouseId,
                serialNumber: {$in: params.serialNumbers},
                isSold: false,
            });

            if (serialRecords.length !== params.quantity) {
                throw new BadRequestException('One or more serials not available');
            }

            for (const record of serialRecords) {
                record.isSold = true;
                await record.save();
            }

            break;
    }

        case ProductTrackingType.LOT_TRACKED: {
            if (!params.lotCode) {
                throw new BadRequestException('lotCode required');
            }

            const lot = await this.trackingModel.findOne({productId: params.productId, warehouseId: params.warehouseId, lotCode: params.lotCode});

            if (!lot || lot.quantity < params.quantity) {
                throw new BadRequestException('Insufficient stock in lot');
            }

            lot.quantity -= params.quantity;

            await lot.save();

            break;
        }

        case ProductTrackingType.EXPIRABLE: {
            if (!params.expirationDate) {
                throw new BadRequestException('expirationDate required');
            }

            const expirableRecord = await this.trackingModel.findOne({productId: params.productId, warehouseId: params.warehouseId, 
                expirationDate: params.expirationDate
            });

            if (!params.expirationDate) {
                throw new BadRequestException('expirationDate required');
            }

            if (!expirableRecord || expirableRecord.quantity < params.quantity) {
                 throw new BadRequestException(
                    'Insufficient stock for the expirable product',
                 );
            }

            expirableRecord.quantity -= params.quantity;

            await expirableRecord.save();

            break;
        }

         case ProductTrackingType.SIMPLE:
         break;

         case ProductTrackingType.VARIANT:
          throw new BadRequestException(
            'Variant products cannot have inventory',
         );

         default:
                throw new BadRequestException(
                  `Unsupported tracking type: ${params.trackingType}`,
                );
  }

  balance.quantity -= params.quantity;

  await balance.save();

    }
  }