import { Stack, StackProps, CfnOutput, Duration, SecretValue } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Bucket } from 'aws-cdk-lib/aws-s3';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';

export class LocalStackDependenciesStack extends Stack {
    constructor(scope: Construct, id: string, props?: StackProps) {
        super(scope, id, props);

        // S3 Bucket
        const bucket = new Bucket(this, 'AssetsBucket', {
            bucketName: 'ecom-assets-local',
        });

        new CfnOutput(this, 'BucketName', { value: bucket.bucketName });

        // SQS DLQ
        const dlq = new Queue(this, 'EventsDlq', {
            queueName: 'ecom-events-dlq-local'
        });

        // SQS Queue
        const queue = new Queue(this, 'EventsQueue', {
            queueName: 'ecom-events-queue-local',
            deadLetterQueue: {
                queue: dlq,
                maxReceiveCount: 3,
            },
            visibilityTimeout: Duration.seconds(30),
        });

        new CfnOutput(this, 'QueueUrl', { value: queue.queueUrl });

        // Secrets (Placeholders)
        const stripeSecret = new Secret(this, 'StripeSecret', {
            secretName: 'stripe-secret-local',
            description: 'Stripe API keys for local dev',
            secretObjectValue: {
                STRIPE_SECRET_KEY: SecretValue.unsafePlainText('sk_test_placeholder'),
            } as any
        });
        // Note: Creating secret with specific value in CDK is hard without unsafe plain text. 
        // In LocalStack we can just create the secret and update it via awslocal later. 
        // But defining it here ensures it exists.

        const authSecret = new Secret(this, 'AuthSecret', {
            secretName: 'auth-secret-local',
            description: 'Auth secrets for local dev',
        });

        new CfnOutput(this, 'StripeSecretArn', { value: stripeSecret.secretArn });
        new CfnOutput(this, 'AuthSecretArn', { value: authSecret.secretArn });
    }
}
