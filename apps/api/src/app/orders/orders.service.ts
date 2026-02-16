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

export interface GuestCheckoutItemDto {
    productId: string;
    quantity: number;
    price: number;
}

export interface GuestCheckoutDto {
    items: GuestCheckoutItemDto[];
    email: string;
    phone?: string;
    shippingAddress: Record<string, string>;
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

    async createGuestOrder(dto: GuestCheckoutDto): Promise<Order> {
        if (!dto.items || dto.items.length === 0) {
            throw new Error('Cart is empty');
        }

        const items: OrderItem[] = [];
        let subtotal = 0;

        for (const cartItem of dto.items) {
            const product = await this.productsService.findOne(cartItem.productId);
            items.push({
                productId: new Types.ObjectId(cartItem.productId),
                name: product.name,
                quantity: cartItem.quantity,
                price: product.price, // Use server-side price for security
            } as OrderItem);
            subtotal += product.price * cartItem.quantity;
        }

        const shipping = subtotal >= 150 ? 0 : 15;
        const tax = Math.round(subtotal * 0.1 * 100) / 100;
        const total = Math.round((subtotal + shipping + tax) * 100) / 100;

        const order = new this.orderModel({
            items,
            subtotal,
            tax,
            total,
            status: OrderStatus.PENDING,
            shippingAddress: dto.shippingAddress,
            email: dto.email,
            phone: dto.phone,
        });

        return order.save();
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
