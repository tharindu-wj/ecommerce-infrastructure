import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    ) { }

    async create(data: Partial<Category>): Promise<Category> {
        const category = new this.categoryModel(data);
        return category.save();
    }

    async findAll(): Promise<Category[]> {
        return this.categoryModel.find({ isActive: true }).exec();
    }

    async findOne(id: string): Promise<Category> {
        const category = await this.categoryModel.findById(id).exec();
        if (!category) {
            throw new NotFoundException(`Category with ID ${id} not found`);
        }
        return category;
    }

    async findBySlug(slug: string): Promise<Category> {
        const category = await this.categoryModel.findOne({ slug }).exec();
        if (!category) {
            throw new NotFoundException(`Category with slug ${slug} not found`);
        }
        return category;
    }

    async update(id: string, data: Partial<Category>): Promise<Category> {
        const category = await this.categoryModel
            .findByIdAndUpdate(id, data, { new: true })
            .exec();
        if (!category) {
            throw new NotFoundException(`Category with ID ${id} not found`);
        }
        return category;
    }

    async remove(id: string): Promise<void> {
        const result = await this.categoryModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new NotFoundException(`Category with ID ${id} not found`);
        }
    }
}
