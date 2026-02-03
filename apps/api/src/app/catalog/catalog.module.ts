import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Category, CategorySchema } from './schemas/category.schema';
import { Product, ProductSchema } from './schemas/product.schema';
import { CategoriesService } from './categories.service';
import { ProductsService } from './products.service';
import { CategoriesController } from './categories.controller';
import { ProductsController } from './products.controller';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Category.name, schema: CategorySchema },
            { name: Product.name, schema: ProductSchema },
        ]),
    ],
    controllers: [CategoriesController, ProductsController],
    providers: [CategoriesService, ProductsService],
    exports: [CategoriesService, ProductsService],
})
export class CatalogModule { }
