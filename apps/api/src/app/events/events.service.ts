import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    SQSClient,
    SendMessageCommand,
    SendMessageCommandOutput,
} from '@aws-sdk/client-sqs';

export interface OrderEvent {
    type: 'order.created' | 'order.paid' | 'order.cancelled';
    orderId: string;
    userId: string;
    items: Array<{ productId: string; quantity: number }>;
    timestamp: string;
}

@Injectable()
export class EventsService {
    private sqsClient: SQSClient;
    private queueUrl: string;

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

    async publishOrderEvent(event: OrderEvent): Promise<SendMessageCommandOutput> {
        const command = new SendMessageCommand({
            QueueUrl: this.queueUrl,
            MessageBody: JSON.stringify(event),
            MessageAttributes: {
                EventType: {
                    DataType: 'String',
                    StringValue: event.type,
                },
            },
        });

        return this.sqsClient.send(command);
    }
}
