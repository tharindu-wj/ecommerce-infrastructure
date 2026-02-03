import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { OrdersService, CreateOrderDto } from './orders.service';
import { Order } from './schemas/order.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @Post()
    create(
        @Request() req: { user: { userId: string } },
        @Body() dto: CreateOrderDto,
    ): Promise<Order> {
        return this.ordersService.create(req.user.userId, dto);
    }

    @Get()
    findAll(@Request() req: { user: { userId: string } }): Promise<Order[]> {
        return this.ordersService.findAll(req.user.userId);
    }

    @Get(':id')
    findOne(
        @Request() req: { user: { userId: string } },
        @Param('id') id: string,
    ): Promise<Order> {
        return this.ordersService.findOne(id, req.user.userId);
    }
}
