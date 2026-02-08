import { INJECT_METADATA } from "../constants";

export function Injectable(): ClassDecorator {
    return (target) => {
      Reflect.defineMetadata(INJECT_METADATA, true, target);
    };
  }

export function Inject(token: any): ParameterDecorator {
    return (target, propertyKey, parameterIndex) => {
        const existingInjections = Reflect.getMetadata(INJECT_METADATA, target) || {};
        
        existingInjections[parameterIndex] = token;
        
        Reflect.defineMetadata(INJECT_METADATA, existingInjections, target);
    };
}