import { NestInterceptor, ExecutionContext } from '../../../types';

export class LoggingInterceptor implements NestInterceptor {
  async intercept(context: ExecutionContext, next: () => Promise<any>): Promise<any> {
    const { request } = context;
    const start = Date.now();
    
    console.log(`[${request.method}] ${request.url} - Request started`);
    
    const result = await next();
    
    const duration = Date.now() - start;
    console.log(`[${request.method}] ${request.url} - Response in ${duration}ms`);
    
    return result;
  }
}

export class TransformInterceptor implements NestInterceptor {
  async intercept(context: ExecutionContext, next: () => Promise<any>): Promise<any> {
    const result = await next();
    
    return {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };
  }
}

