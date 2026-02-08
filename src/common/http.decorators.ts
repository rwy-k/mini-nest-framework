import { PATH_METADATA, METHOD_METADATA, HttpMethods } from '../constants';

export function Controller(prefix: string = ''): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata(PATH_METADATA, prefix, target);
  };
}

const createMappingDecorator = (method: HttpMethods) => (path: string = ''): MethodDecorator => {
  return (target, propertyKey) => {
    Reflect.defineMetadata(PATH_METADATA, path, target, propertyKey);
    Reflect.defineMetadata(METHOD_METADATA, method, target, propertyKey);
  };
};

export const Get = createMappingDecorator(HttpMethods.GET);
export const Post = createMappingDecorator(HttpMethods.POST);
export const Delete = createMappingDecorator(HttpMethods.DELETE);
export const Put = createMappingDecorator(HttpMethods.PUT);
export const Patch = createMappingDecorator(HttpMethods.PATCH);