import { Injectable, NotFoundException, ConflictException, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';

export interface FindProductsQuery {
    categoryId?: string;
    isActive?: boolean;
    skip?: number;
    limit?: number;
}

@Injectable()
export class ProductsService {
    private readonly logger = new Logger(ProductsService.name);

    constructor(
        @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    ) { }

    async create(data: Partial<Product>): Promise<Product> {
        const product = new this.productModel(data);
        try {
            return await product.save();
        } catch (error: any) {
            this.logger.error(`Failed to create product: ${error?.message}`, error?.stack);
            if (error.code === 11000) {
                throw new ConflictException('Product already exists');
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    async findAll(query: FindProductsQuery = {}): Promise<Product[]> {
        const { categoryId, isActive = true, skip = 0, limit = 20 } = query;
        const filter: Record<string, unknown> = { isActive };
        if (categoryId) {
            filter.categoryId = categoryId;
        }
        return this.productModel.find(filter).skip(skip).limit(limit).exec();
    }

    async findOne(id: string): Promise<Product> {
        const product = await this.productModel.findById(id).exec();
        if (!product) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
        return product;
    }

    async findBySlug(slug: string): Promise<Product> {
        const product = await this.productModel.findOne({ slug }).exec();
        if (!product) {
            throw new NotFoundException(`Product with slug ${slug} not found`);
        }
        return product;
    }

    async update(id: string, data: Partial<Product>): Promise<Product> {
        const product = await this.productModel
            .findByIdAndUpdate(id, data, { new: true })
            .exec();
        if (!product) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
        return product;
    }

    async updateStock(id: string, delta: number): Promise<Product> {
        const product = await this.productModel
            .findByIdAndUpdate(id, { $inc: { stock: delta } }, { new: true })
            .exec();
        if (!product) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
        return product;
    }

    async remove(id: string): Promise<void> {
        const result = await this.productModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
    }
}
