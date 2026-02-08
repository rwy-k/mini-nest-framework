import { Module } from '../common/module.decorator';
import { ConfigModule } from '../config/config.module';
import { AppController } from './app.controller';
import { UserModule } from './users/user.module';
import { z } from 'zod';

const ConfigSchema = z.object({
  PORT: z.string().default('3000'),
  NODE_ENV: z.string().default('development'),
  API_PREFIX: z.string().default('api'),
});

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      schema: ConfigSchema,
    }),
    UserModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
