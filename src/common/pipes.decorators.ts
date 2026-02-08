import { PIPES_METADATA } from '../constants';

export function UsePipe(...pipes: any[]): any {
  return (target: any, propertyKey?: string, descriptorOrIndex?: any) => {
    if (typeof descriptorOrIndex === 'number') {
      const existingPipes = Reflect.getMetadata(PIPES_METADATA, target, `${propertyKey}:param:${descriptorOrIndex}`) || [];
      Reflect.defineMetadata(PIPES_METADATA, [...existingPipes, ...pipes], target, `${propertyKey}:param:${descriptorOrIndex}`);
    } 
    else if (propertyKey && descriptorOrIndex) {
      const existingPipes = Reflect.getMetadata(PIPES_METADATA, target, propertyKey) || [];
      Reflect.defineMetadata(PIPES_METADATA, [...existingPipes, ...pipes], target, propertyKey);
    } 
    else {
      const existingPipes = Reflect.getMetadata(PIPES_METADATA, target) || [];
      Reflect.defineMetadata(PIPES_METADATA, [...existingPipes, ...pipes], target);
    }
  };
}
