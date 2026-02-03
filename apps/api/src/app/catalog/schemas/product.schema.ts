import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true })
export class Product {
    @Prop({ required: true })
    name!: string;

    @Prop({ required: true, unique: true })
    slug!: string;

    @Prop()
    description?: string;

    @Prop({ required: true, min: 0 })
    price!: number;

    @Prop({ required: true, min: 0 })
    stock!: number;

    @Prop({ type: [String], default: [] })
    images!: string[];

    @Prop({ type: Types.ObjectId, ref: 'Category' })
    categoryId?: Types.ObjectId;

    @Prop({ default: true })
    isActive!: boolean;

    @Prop({ type: Object, default: {} })
    attributes!: Record<string, string>;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
