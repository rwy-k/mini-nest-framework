import 'reflect-metadata';
import { PARAMS_METADATA, RouteParamtypes } from '../constants';

function createParamDecorator(type: RouteParamtypes) {
  return (name?: string): ParameterDecorator => (target, propertyKey, parameterIndex) => {
    const existingParams = Reflect.getMetadata(PARAMS_METADATA, target, propertyKey!) || [];
    
    existingParams.push({
      index: parameterIndex,
      type,
      name,
    });

    Reflect.defineMetadata(PARAMS_METADATA, existingParams, target, propertyKey!);
  };
}

export const Body = createParamDecorator(RouteParamtypes.BODY);
export const Query = createParamDecorator(RouteParamtypes.QUERY);
export function Param(name: string, pipe?: any): ParameterDecorator {
    return (target, propertyKey, parameterIndex) => {
      const existingParams = Reflect.getMetadata(PARAMS_METADATA, target, propertyKey!) || [];
      
      existingParams.push({
        index: parameterIndex,
        type: 'param',
        name,
        pipe,
      });
  
      Reflect.defineMetadata(PARAMS_METADATA, existingParams, target, propertyKey!);
    };
  }
