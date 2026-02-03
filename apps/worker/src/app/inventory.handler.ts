import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { SqsConsumerService, OrderEvent } from './sqs-consumer.service';

@Injectable()
export class InventoryHandler implements OnModuleInit {
    private readonly logger = new Logger(InventoryHandler.name);

    constructor(private readonly sqsConsumer: SqsConsumerService) { }

    onModuleInit() {
        this.sqsConsumer.on('order.paid', this.handleOrderPaid.bind(this));
        this.sqsConsumer.on('order.cancelled', this.handleOrderCancelled.bind(this));
        this.logger.log('Inventory handler registered for order events');
    }

    async handleOrderPaid(event: OrderEvent): Promise<void> {
        this.logger.log(`Decrementing inventory for order ${event.orderId}`);

        for (const item of event.items) {
            // TODO: Implement actual database call to decrement inventory
            // await this.productsService.updateStock(item.productId, -item.quantity);
            this.logger.log(
                `Decremented stock for product ${item.productId} by ${item.quantity}`,
            );
        }
    }

    async handleOrderCancelled(event: OrderEvent): Promise<void> {
        this.logger.log(`Restoring inventory for cancelled order ${event.orderId}`);

        for (const item of event.items) {
            // TODO: Implement actual database call to restore inventory
            // await this.productsService.updateStock(item.productId, item.quantity);
            this.logger.log(
                `Restored stock for product ${item.productId} by ${item.quantity}`,
            );
        }
    }
}
