import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type OrderItemDocument = HydratedDocument<OrderItem>;

@Schema({ _id: false })
export class OrderItem {
    @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
    productId!: Types.ObjectId;

    @Prop({ required: true })
    name!: string;

    @Prop({ required: true, min: 1 })
    quantity!: number;

    @Prop({ required: true, min: 0 })
    price!: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

export enum OrderStatus {
    PENDING = 'pending',
    PAID = 'paid',
    PROCESSING = 'processing',
    SHIPPED = 'shipped',
    DELIVERED = 'delivered',
    CANCELLED = 'cancelled',
}

export type OrderDocument = HydratedDocument<Order>;

@Schema({ timestamps: true })
export class Order {
    @Prop({ type: Types.ObjectId, ref: 'User', required: false })
    userId?: Types.ObjectId;

    @Prop()
    email?: string;

    @Prop()
    phone?: string;

    @Prop({ type: [OrderItemSchema], required: true })
    items!: OrderItem[];

    @Prop({ required: true, min: 0 })
    subtotal!: number;

    @Prop({ required: true, min: 0 })
    tax!: number;

    @Prop({ required: true, min: 0 })
    total!: number;

    @Prop({ type: String, enum: OrderStatus, default: OrderStatus.PENDING })
    status!: OrderStatus;

    @Prop()
    stripePaymentIntentId?: string;

    @Prop({ type: Object })
    shippingAddress?: Record<string, string>;

    @Prop()
    notes?: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
