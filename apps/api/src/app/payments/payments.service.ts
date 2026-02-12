import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { OrdersService } from '../orders/orders.service';
import { OrderStatus } from '../orders/schemas/order.schema';

@Injectable()
export class PaymentsService {
    private readonly logger = new Logger(PaymentsService.name);
    private stripe: Stripe;

    constructor(
        private readonly configService: ConfigService,
        private readonly ordersService: OrdersService,
    ) {
        const stripeSecretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
        if (!stripeSecretKey) {
            this.logger.warn('STRIPE_SECRET_KEY not configured - payments disabled');
        }
        this.stripe = new Stripe(stripeSecretKey || 'sk_test_placeholder');
    }

    async createPaymentIntent(
        orderId: string,
        amount: number,
        currency = 'aud',
    ): Promise<{ clientSecret: string }> {
        const paymentIntent = await this.stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Stripe expects cents
            currency,
            metadata: { orderId },
        });

        await this.ordersService.setPaymentIntent(orderId, paymentIntent.id);

        return { clientSecret: paymentIntent.client_secret! };
    }

    async handleWebhook(
        payload: Buffer,
        signature: string,
    ): Promise<{ received: boolean }> {
        const endpointSecret = this.configService.get<string>(
            'STRIPE_WEBHOOK_SECRET',
        );

        let event: Stripe.Event;
        try {
            event = this.stripe.webhooks.constructEvent(
                payload,
                signature,
                endpointSecret || '',
            );
        } catch (err) {
            throw new BadRequestException(`Webhook Error: ${(err as Error).message}`);
        }

        switch (event.type) {
            case 'payment_intent.succeeded': {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const orderId = paymentIntent.metadata.orderId;
                if (orderId) {
                    await this.ordersService.updateStatus(orderId, OrderStatus.PAID);
                }
                break;
            }
            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                const orderId = paymentIntent.metadata.orderId;
                if (orderId) {
                    await this.ordersService.updateStatus(orderId, OrderStatus.CANCELLED);
                }
                break;
            }
        }

        return { received: true };
    }
}
