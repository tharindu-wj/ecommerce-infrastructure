import { Module, Global } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { validate } from './validation.schema';

@Global()
@Module({
    imports: [
        NestConfigModule.forRoot({
            validate,
            isGlobal: true,
            cache: true,
            envFilePath: ['.env.local', '.env'],
        }),
    ],
    exports: [NestConfigModule],
})
export class SharedConfigModule { }
