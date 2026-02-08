import { z } from 'zod';

export interface ExecutionContext {
  request: any;
  response: any;
  handler: Function;
  class: any;
}

export interface ArgumentMetadata {
  type: 'body' | 'query' | 'param';
  name?: string;
  index: number;
}

export interface PipeTransform {
  transform(value: any, metadata?: ArgumentMetadata): any | Promise<any>;
}

export interface CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean>;
}

export interface NestInterceptor {
  intercept(context: ExecutionContext, next: () => Promise<any>): Promise<any>;
}

export interface ArgumentsHost {
  getRequest(): any;
  getResponse(): any;
  getNext(): any;
}

export interface ExceptionFilter {
  catch(exception: any, host: ArgumentsHost): void;
}

export interface ConfigModuleOptions {
  envFilePath?: string;
  schema?: z.ZodSchema;
  isGlobal?: boolean;
}

export interface NestApplication {
  useGlobalPipes(...pipes: any[]): this;
  useGlobalGuards(...guards: any[]): this;
  useGlobalInterceptors(...interceptors: any[]): this;
  useGlobalFilters(...filters: any[]): this;
  listen(port: number): void;
}
