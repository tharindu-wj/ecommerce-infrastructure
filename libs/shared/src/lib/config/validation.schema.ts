import { z } from 'zod';

export const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    APP_ORIGIN: z.string().url().default('http://localhost:4200'),
    API_BASE_URL: z.string().url().default('http://localhost:3000/api'),
    MONGODB_URI: z.string().url().default('mongodb://localhost:27017/ecom'),

    // AWS
    AWS_REGION: z.string().default('us-east-1'),
    AWS_ENDPOINT_URL: z.string().url().optional(), // For LocalStack
    SQS_QUEUE_URL: z.string().url(),
    S3_BUCKET_NAME: z.string().min(1),

    // Stripe
    STRIPE_SECRET_KEY: z.string().min(1),
    STRIPE_WEBHOOK_SECRET: z.string().min(1).optional(), // optional locally if not verifying

    // Auth
    AUTH_SECRET: z.string().min(32), // JWT secret

    PORT: z.coerce.number().default(3000),
});

export type EnvConfig = z.infer<typeof envSchema>;

export const validate = (config: Record<string, unknown>) => {
    const result = envSchema.safeParse(config);
    if (!result.success) {
        console.error('Environment validation failed:', result.error.format());
        throw new Error('Invalid environment variables');
    }
    return result.data;
};
