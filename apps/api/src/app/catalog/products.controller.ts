import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ProductsService, FindProductsQuery } from './products.service';
import { Product } from './schemas/product.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('products')
export class ProductsController {
    constructor(private readonly productsService: ProductsService) { }

    @Get()
    findAll(
        @Query('categoryId') categoryId?: string,
        @Query('skip') skip?: string,
        @Query('limit') limit?: string,
    ): Promise<Product[]> {
        const query: FindProductsQuery = {};
        if (categoryId) query.categoryId = categoryId;
        if (skip) query.skip = parseInt(skip, 10);
        if (limit) query.limit = parseInt(limit, 10);
        return this.productsService.findAll(query);
    }

    @Get(':id')
    findOne(@Param('id') id: string): Promise<Product> {
        return this.productsService.findOne(id);
    }

    @Get('slug/:slug')
    findBySlug(@Param('slug') slug: string): Promise<Product> {
        return this.productsService.findBySlug(slug);
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin')
    create(@Body() data: Partial<Product>): Promise<Product> {
        return this.productsService.create(data);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin')
    update(
        @Param('id') id: string,
        @Body() data: Partial<Product>,
    ): Promise<Product> {
        return this.productsService.update(id, data);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin')
    remove(@Param('id') id: string): Promise<void> {
        return this.productsService.remove(id);
    }
}
