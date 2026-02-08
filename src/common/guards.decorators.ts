import { GUARDS_METADATA } from '../constants';

export { CanActivate, ExecutionContext } from '../types';

export function UseGuard(...guards: any[]): any {
  return (target: any, propertyKey?: string, descriptor?: any) => {
    if (propertyKey && descriptor) {
      const existingGuards = Reflect.getMetadata(GUARDS_METADATA, target, propertyKey) || [];
      Reflect.defineMetadata(GUARDS_METADATA, [...existingGuards, ...guards], target, propertyKey);
    } 
    else {
      const existingGuards = Reflect.getMetadata(GUARDS_METADATA, target) || [];
      Reflect.defineMetadata(GUARDS_METADATA, [...existingGuards, ...guards], target);
    }
  };
}
