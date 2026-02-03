import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true })
export class Category {
    @Prop({ required: true, unique: true })
    name!: string;

    @Prop({ required: true, unique: true })
    slug!: string;

    @Prop()
    description?: string;

    @Prop({ type: Types.ObjectId, ref: 'Category' })
    parentId?: Types.ObjectId;

    @Prop({ default: true })
    isActive!: boolean;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
