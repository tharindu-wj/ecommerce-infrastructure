import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderItem, OrderStatus } from './schemas/order.schema';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../catalog/products.service';

export interface CreateOrderDto {
    shippingAddress?: Record<string, string>;
    notes?: string;
}

@Injectable()
export class OrdersService {
    constructor(
        @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
        private readonly cartService: CartService,
        private readonly productsService: ProductsService,
    ) { }

    async create(userId: string, dto: CreateOrderDto): Promise<Order> {
        const cart = await this.cartService.getCart(userId);
        if (cart.items.length === 0) {
            throw new Error('Cart is empty');
        }

        const items: OrderItem[] = [];
        let subtotal = 0;

        for (const cartItem of cart.items) {
            const product = await this.productsService.findOne(
                cartItem.productId.toString(),
            );
            items.push({
                productId: cartItem.productId,
                name: product.name,
                quantity: cartItem.quantity,
                price: cartItem.price,
            } as OrderItem);
            subtotal += cartItem.price * cartItem.quantity;
        }

        const tax = Math.round(subtotal * 0.1 * 100) / 100; // 10% tax
        const total = subtotal + tax;

        const order = new this.orderModel({
            userId: new Types.ObjectId(userId),
            items,
            subtotal,
            tax,
            total,
            status: OrderStatus.PENDING,
            shippingAddress: dto.shippingAddress,
            notes: dto.notes,
        });

        const savedOrder = await order.save();

        // Clear the cart after order creation
        await this.cartService.clearCart(userId);

        return savedOrder;
    }

    async findAll(userId: string): Promise<Order[]> {
        return this.orderModel.find({ userId }).sort({ createdAt: -1 }).exec();
    }

    async findOne(id: string, userId: string): Promise<Order> {
        const order = await this.orderModel.findOne({
            _id: id,
            userId,
        }).exec();
        if (!order) {
            throw new NotFoundException(`Order with ID ${id} not found`);
        }
        return order;
    }

    async updateStatus(id: string, status: OrderStatus): Promise<Order> {
        const order = await this.orderModel
            .findByIdAndUpdate(id, { status }, { new: true })
            .exec();
        if (!order) {
            throw new NotFoundException(`Order with ID ${id} not found`);
        }
        return order;
    }

    async setPaymentIntent(id: string, paymentIntentId: string): Promise<Order> {
        const order = await this.orderModel
            .findByIdAndUpdate(
                id,
                { stripePaymentIntentId: paymentIntentId },
                { new: true },
            )
            .exec();
        if (!order) {
            throw new NotFoundException(`Order with ID ${id} not found`);
        }
        return order;
    }
}
