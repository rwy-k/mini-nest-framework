import { INJECT_METADATA, DESIGN_PARAMTYPES } from '../constants';

export interface Provider {
  provide: any;
  useValue?: any;
  useClass?: any;
  useFactory?: (...args: any[]) => any;
  inject?: any[];
}

export class Container {
  private instances = new Map<any, any>();

  register(provider: Provider | any): void {
    if (typeof provider === 'function') {
      return;
    }

    const { provide, useValue, useClass, useFactory, inject } = provider;

    if (useValue !== undefined) {
      this.instances.set(provide, useValue);
    } else if (useClass) {
      const instance = this.resolve(useClass);
      this.instances.set(provide, instance);
    } else if (useFactory) {
      const deps = (inject || []).map((dep: any) => this.resolve(dep));
      const instance = useFactory(...deps);
      this.instances.set(provide, instance);
    }
  }

  resolve<T>(token: any): T {
    if (this.instances.has(token)) {
      return this.instances.get(token);
    }

    if (typeof token !== 'function') {
      throw new Error(`Cannot resolve token: ${String(token)}`);
    }

    const paramTypes: any[] = Reflect.getMetadata(DESIGN_PARAMTYPES, token) || [];
    const manualInjections = Reflect.getMetadata(INJECT_METADATA, token) || {};

    const dependencies = paramTypes.map((type, index) => {
      const overrideToken = manualInjections[index];
      return this.resolve(overrideToken || type);
    });

    const instance = new token(...dependencies);
    this.instances.set(token, instance);
    
    return instance;
  }
}
