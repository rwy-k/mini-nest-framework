import { Injectable, Inject } from '../common/decorators';
import { Controller, Get } from '../common/http.decorators';
import { CONFIG_TOKEN } from '../constants';

@Controller()
@Injectable()
export class AppController {
  constructor(@Inject(CONFIG_TOKEN) private config: Record<string, any>) {}

  @Get()
  getHello() {
    return {
      message: 'Welcome to Mini-Nest Framework!',
      environment: this.config.NODE_ENV,
    };
  }
}
