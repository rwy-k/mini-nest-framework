import 'reflect-metadata';
import { NestFactory } from './core/nest-factory';
import { AppModule } from './app/app.module';
import { LoggingInterceptor } from './app/users/interceptors/logging.interceptor';
import { AllExceptionsFilter } from './app/users/filters/http-exception.filter';
import { getConfig } from './config/config.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalInterceptors(new LoggingInterceptor());

  app.useGlobalFilters(new AllExceptionsFilter());

  app.listen(getConfig('PORT'));
}

bootstrap();
