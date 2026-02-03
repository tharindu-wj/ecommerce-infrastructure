import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    SQSClient,
    ReceiveMessageCommand,
    DeleteMessageCommand,
    Message,
} from '@aws-sdk/client-sqs';

export interface OrderEvent {
    type: 'order.created' | 'order.paid' | 'order.cancelled';
    orderId: string;
    userId: string;
    items: Array<{ productId: string; quantity: number }>;
    timestamp: string;
}

export type EventHandler = (event: OrderEvent) => Promise<void>;

@Injectable()
export class SqsConsumerService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(SqsConsumerService.name);
    private sqsClient: SQSClient;
    private queueUrl: string;
    private isRunning = false;
    private pollInterval: ReturnType<typeof setInterval> | null = null;
    private eventHandlers: Map<string, EventHandler[]> = new Map();

    constructor(private readonly configService: ConfigService) {
        const endpoint = this.configService.get<string>('AWS_ENDPOINT_URL');
        const region = this.configService.get<string>('AWS_REGION') || 'ap-southeast-2';

        this.sqsClient = new SQSClient({
            region,
            ...(endpoint && { endpoint }),
        });

        this.queueUrl =
            this.configService.get<string>('SQS_QUEUE_URL') ||
            `${endpoint || 'http://localhost:4566'}/000000000000/ecom-events-queue-local`;
    }

    onModuleInit() {
        this.start();
    }

    onModuleDestroy() {
        this.stop();
    }

    on(eventType: string, handler: EventHandler): void {
        const handlers = this.eventHandlers.get(eventType) || [];
        handlers.push(handler);
        this.eventHandlers.set(eventType, handlers);
    }

    start(): void {
        if (this.isRunning) return;
        this.isRunning = true;
        this.logger.log(`Starting SQS consumer for queue: ${this.queueUrl}`);
        this.poll();
    }

    stop(): void {
        this.isRunning = false;
        if (this.pollInterval) {
            clearTimeout(this.pollInterval);
            this.pollInterval = null;
        }
        this.logger.log('Stopped SQS consumer');
    }

    private async poll(): Promise<void> {
        if (!this.isRunning) return;

        try {
            const command = new ReceiveMessageCommand({
                QueueUrl: this.queueUrl,
                MaxNumberOfMessages: 10,
                WaitTimeSeconds: 20,
                MessageAttributeNames: ['All'],
            });

            const response = await this.sqsClient.send(command);

            if (response.Messages && response.Messages.length > 0) {
                for (const message of response.Messages) {
                    await this.processMessage(message);
                }
            }
        } catch (error) {
            this.logger.error(`Error polling SQS: ${(error as Error).message}`);
        }

        // Schedule next poll
        if (this.isRunning) {
            this.pollInterval = setTimeout(() => this.poll(), 1000);
        }
    }

    private async processMessage(message: Message): Promise<void> {
        try {
            if (!message.Body) {
                this.logger.warn('Received message with no body');
                return;
            }

            const event: OrderEvent = JSON.parse(message.Body);
            this.logger.log(`Processing event: ${event.type} for order ${event.orderId}`);

            const handlers = this.eventHandlers.get(event.type) || [];
            for (const handler of handlers) {
                await handler(event);
            }

            // Delete message after successful processing
            if (message.ReceiptHandle) {
                await this.sqsClient.send(
                    new DeleteMessageCommand({
                        QueueUrl: this.queueUrl,
                        ReceiptHandle: message.ReceiptHandle,
                    }),
                );
            }

            this.logger.log(`Successfully processed event: ${event.type}`);
        } catch (error) {
            this.logger.error(`Error processing message: ${(error as Error).message}`);
        }
    }
}
