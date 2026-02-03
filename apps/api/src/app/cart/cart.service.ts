import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart, CartDocument, CartItem } from './schemas/cart.schema';

@Injectable()
export class CartService {
    constructor(@InjectModel(Cart.name) private cartModel: Model<CartDocument>) { }

    async getCart(userId: string): Promise<Cart> {
        let cart = await this.cartModel.findOne({ userId }).exec();
        if (!cart) {
            cart = await this.cartModel.create({ userId, items: [] });
        }
        return cart;
    }

    async addItem(
        userId: string,
        productId: string,
        quantity: number,
        price: number,
    ): Promise<Cart> {
        const cart = await this.getCart(userId);
        const existingItem = cart.items.find(
            (item) => item.productId.toString() === productId,
        );

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.items.push({
                productId: new Types.ObjectId(productId),
                quantity,
                price,
            } as CartItem);
        }

        return this.cartModel
            .findOneAndUpdate({ userId }, { items: cart.items }, { new: true })
            .exec() as Promise<Cart>;
    }

    async updateItemQuantity(
        userId: string,
        productId: string,
        quantity: number,
    ): Promise<Cart> {
        const cart = await this.getCart(userId);
        const item = cart.items.find(
            (i) => i.productId.toString() === productId,
        );

        if (!item) {
            throw new NotFoundException(`Product ${productId} not in cart`);
        }

        if (quantity <= 0) {
            return this.removeItem(userId, productId);
        }

        item.quantity = quantity;
        return this.cartModel
            .findOneAndUpdate({ userId }, { items: cart.items }, { new: true })
            .exec() as Promise<Cart>;
    }

    async removeItem(userId: string, productId: string): Promise<Cart> {
        const cart = await this.getCart(userId);
        cart.items = cart.items.filter(
            (item) => item.productId.toString() !== productId,
        );
        return this.cartModel
            .findOneAndUpdate({ userId }, { items: cart.items }, { new: true })
            .exec() as Promise<Cart>;
    }

    async clearCart(userId: string): Promise<Cart> {
        return this.cartModel
            .findOneAndUpdate({ userId }, { items: [] }, { new: true, upsert: true })
            .exec() as Promise<Cart>;
    }
}
