import { INTERCEPTORS_METADATA } from '../constants';

export { NestInterceptor, ExecutionContext } from '../types';

export function UseInterceptor(...interceptors: any[]): any {
  return (target: any, propertyKey?: string, descriptor?: any) => {
    if (propertyKey && descriptor) {
      const existingInterceptors = Reflect.getMetadata(INTERCEPTORS_METADATA, target, propertyKey) || [];
      Reflect.defineMetadata(INTERCEPTORS_METADATA, [...existingInterceptors, ...interceptors], target, propertyKey);
    } 
    else {
      const existingInterceptors = Reflect.getMetadata(INTERCEPTORS_METADATA, target) || [];
      Reflect.defineMetadata(INTERCEPTORS_METADATA, [...existingInterceptors, ...interceptors], target);
    }
  };
}
