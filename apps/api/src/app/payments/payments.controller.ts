import {
    Controller,
    Post,
    Body,
    Headers,
    RawBodyRequest,
    Req,
    UseGuards,
    Request,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrdersService } from '../orders/orders.service';
import { Request as ExpressRequest } from 'express';

interface CreatePaymentIntentDto {
    orderId: string;
}

@Controller('payments')
export class PaymentsController {
    constructor(
        private readonly paymentsService: PaymentsService,
        private readonly ordersService: OrdersService,
    ) { }

    @Post('create-intent')
    @UseGuards(JwtAuthGuard)
    async createPaymentIntent(
        @Request() req: { user: { userId: string } },
        @Body() dto: CreatePaymentIntentDto,
    ): Promise<{ clientSecret: string }> {
        const order = await this.ordersService.findOne(dto.orderId, req.user.userId);
        return this.paymentsService.createPaymentIntent(dto.orderId, order.total);
    }

    @Post('webhook')
    async handleWebhook(
        @Req() req: RawBodyRequest<ExpressRequest>,
        @Headers('stripe-signature') signature: string,
    ): Promise<{ received: boolean }> {
        const rawBody = req.rawBody;
        if (!rawBody) {
            throw new Error('Raw body not available');
        }
        return this.paymentsService.handleWebhook(rawBody, signature);
    }
}
