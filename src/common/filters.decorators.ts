import { FILTERS_METADATA } from '../constants';

export { ExceptionFilter, ArgumentsHost } from '../types';

export function UseFilter(...filters: any[]): any {
  return (target: any, propertyKey?: string, descriptor?: any) => {
    if (propertyKey && descriptor) {
      const existingFilters = Reflect.getMetadata(FILTERS_METADATA, target, propertyKey) || [];
      Reflect.defineMetadata(FILTERS_METADATA, [...existingFilters, ...filters], target, propertyKey);
    } 
    else {
      const existingFilters = Reflect.getMetadata(FILTERS_METADATA, target) || [];
      Reflect.defineMetadata(FILTERS_METADATA, [...existingFilters, ...filters], target);
    }
  };
}

export function Catch(...exceptions: any[]): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata('catch:exceptions', exceptions, target);
  };
}

