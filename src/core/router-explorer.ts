import { Router, Request, Response, NextFunction } from 'express';
import { 
  PATH_METADATA, 
  METHOD_METADATA, 
  PARAMS_METADATA, 
  RouteParamtypes, 
  PIPES_METADATA,
  GUARDS_METADATA,
  INTERCEPTORS_METADATA,
  FILTERS_METADATA
} from '../constants';
import { HttpException } from '../common/errors';
import { ArgumentsHost } from '../types';

export class RouterExplorer {
  private globalPipes: any[] = [];
  private globalGuards: any[] = [];
  private globalInterceptors: any[] = [];
  private globalFilters: any[] = [];

  constructor(private container: any) {}

  setGlobalPipes(pipes: any[]) {
    this.globalPipes = pipes;
  }

  setGlobalGuards(guards: any[]) {
    this.globalGuards = guards;
  }

  setGlobalInterceptors(interceptors: any[]) {
    this.globalInterceptors = interceptors;
  }

  setGlobalFilters(filters: any[]) {
    this.globalFilters = filters;
  }

  explore(controllerClass: any, expressApp: Router) {
    const instance = this.container.resolve(controllerClass);
    const prefix = Reflect.getMetadata(PATH_METADATA, controllerClass) || '';
    const prototype = Object.getPrototypeOf(instance);
    const methodNames = Object.getOwnPropertyNames(prototype).filter(m => m !== 'constructor');

    methodNames.forEach(methodName => {
      const handler = prototype[methodName];
      const path = Reflect.getMetadata(PATH_METADATA, prototype, methodName);
      const httpMethod: string = Reflect.getMetadata(METHOD_METADATA, prototype, methodName);

      if (path !== undefined && httpMethod) {
        const fullPath = `/${prefix}/${path}`.replace(/\/+/g, '/');
        console.log(`Mapped [${httpMethod.toUpperCase()}] ${fullPath}`);

        (expressApp as any)[httpMethod](fullPath, async (req: Request, res: Response, next: NextFunction) => {
          try {
            const paramsMetadata = Reflect.getMetadata(PARAMS_METADATA, prototype, methodName) || [];
            let args = this.extractParams(req, paramsMetadata);

            args = await this.executePipes(args, paramsMetadata, controllerClass, prototype, methodName);

            const canActivate = await this.executeGuards(req, res, controllerClass, prototype, methodName, handler);
            if (!canActivate) {
              return res.status(403).json({ statusCode: 403, message: 'Forbidden' });
            }

            const result = await this.executeInterceptors(
              req, res, controllerClass, prototype, methodName, handler,
              async () => await instance[methodName](...args)
            );

            res.json(result);
          } catch (err) {
            await this.handleError(err, req, res, next, controllerClass, prototype, methodName);
          }
        });
      }
    });
  }

  private extractParams(req: Request, paramsMetadata: any[]): any[] {
    const args: any[] = [];
    
    paramsMetadata.forEach((param: any) => {
      const { index, type, name } = param;
      
      switch (type) {
        case RouteParamtypes.BODY:
          args[index] = name ? req.body[name] : req.body;
          break;
        case RouteParamtypes.QUERY:
          args[index] = name ? req.query[name] : req.query;
          break;
        case RouteParamtypes.PARAM:
        case 'param':
          args[index] = name ? req.params[name] : req.params;
          break;
      }
    });

    return args;
  }

  private async executePipes(
    args: any[], 
    paramsMetadata: any[], 
    controllerClass: any, 
    prototype: any, 
    methodName: string
  ): Promise<any[]> {
    const controllerPipes = Reflect.getMetadata(PIPES_METADATA, controllerClass) || [];
    const methodPipes = Reflect.getMetadata(PIPES_METADATA, prototype, methodName) || [];
    
    const pipesChain = [...this.globalPipes, ...controllerPipes, ...methodPipes];

    for (const param of paramsMetadata) {
      const { index, type, name, pipe: inlinePipe } = param;
      let value = args[index];

      const meta = { type, name, index };

      for (const pipeOrClass of pipesChain) {
        const pipe = this.resolvePipe(pipeOrClass);
        value = await pipe.transform(value, meta);
      }

      if (inlinePipe) {
        const pipe = this.resolvePipe(inlinePipe);
        value = await pipe.transform(value, meta);
      }

      const paramPipes = Reflect.getMetadata(PIPES_METADATA, prototype, `${methodName}:param:${index}`) || [];
      for (const pipeOrClass of paramPipes) {
        const pipe = this.resolvePipe(pipeOrClass);
        value = await pipe.transform(value, meta);
      }

      args[index] = value;
    }

    return args;
  }

  private resolvePipe(pipeOrClass: any): any {
    if (typeof pipeOrClass?.transform === 'function') {
      return pipeOrClass;
    }
    if (typeof pipeOrClass === 'function') {
      return this.container.resolve(pipeOrClass);
    }
    throw new Error(`Invalid pipe: ${pipeOrClass}`);
  }

  private async executeGuards(
    req: Request,
    res: Response,
    controllerClass: any,
    prototype: any,
    methodName: string,
    handler: Function
  ): Promise<boolean> {
    const controllerGuards = Reflect.getMetadata(GUARDS_METADATA, controllerClass) || [];
    const methodGuards = Reflect.getMetadata(GUARDS_METADATA, prototype, methodName) || [];
    
    const guardsChain = [...this.globalGuards, ...controllerGuards, ...methodGuards];

    const context = {
      request: req,
      response: res,
      handler,
      class: controllerClass
    };

    for (const guardOrClass of guardsChain) {
      const guard = this.resolveGuard(guardOrClass);
      const canActivate = await guard.canActivate(context);
      if (!canActivate) {
        return false;
      }
    }

    return true;
  }

  private resolveGuard(guardOrClass: any): any {
    if (typeof guardOrClass?.canActivate === 'function') {
      return guardOrClass;
    }
    if (typeof guardOrClass === 'function') {
      return this.container.resolve(guardOrClass);
    }
    throw new Error(`Invalid guard: ${guardOrClass}`);
  }

  private async executeInterceptors(
    req: Request,
    res: Response,
    controllerClass: any,
    prototype: any,
    methodName: string,
    handler: Function,
    next: () => Promise<any>
  ): Promise<any> {
    const controllerInterceptors = Reflect.getMetadata(INTERCEPTORS_METADATA, controllerClass) || [];
    const methodInterceptors = Reflect.getMetadata(INTERCEPTORS_METADATA, prototype, methodName) || [];
    
    const interceptorsChain = [...this.globalInterceptors, ...controllerInterceptors, ...methodInterceptors];

    const context = {
      request: req,
      response: res,
      handler,
      class: controllerClass
    };

    let currentNext = next;
    
    for (let i = interceptorsChain.length - 1; i >= 0; i--) {
      const interceptorOrClass = interceptorsChain[i];
      const interceptor = this.resolveInterceptor(interceptorOrClass);
      const previousNext = currentNext;
      currentNext = () => interceptor.intercept(context, previousNext);
    }

    return await currentNext();
  }

  private resolveInterceptor(interceptorOrClass: any): any {
    if (typeof interceptorOrClass?.intercept === 'function') {
      return interceptorOrClass;
    }
    if (typeof interceptorOrClass === 'function') {
      return this.container.resolve(interceptorOrClass);
    }
    throw new Error(`Invalid interceptor: ${interceptorOrClass}`);
  }

  private async handleError(
    err: any, 
    req: Request,
    res: Response, 
    next: NextFunction,
    controllerClass: any,
    prototype: any,
    methodName: string
  ) {
    const controllerFilters = Reflect.getMetadata(FILTERS_METADATA, controllerClass) || [];
    const methodFilters = Reflect.getMetadata(FILTERS_METADATA, prototype, methodName) || [];
    
    const filtersChain = [...methodFilters, ...controllerFilters, ...this.globalFilters];

    const host: ArgumentsHost = {
      getRequest: () => req,
      getResponse: () => res,
      getNext: () => next
    };

    for (const filterOrClass of filtersChain) {
      const filter = this.resolveFilter(filterOrClass);
      
      const catchExceptions = Reflect.getMetadata('catch:exceptions', filter.constructor) || [];
      
      if (catchExceptions.length === 0 || catchExceptions.some((ex: any) => err instanceof ex)) {
        return filter.catch(err, host);
      }
    }

    if (err instanceof HttpException) {
      return res.status(err.statusCode).json({
        statusCode: err.statusCode,
        message: err.message
      });
    }

    next(err);
  }

  private resolveFilter(filterOrClass: any): any {
    if (typeof filterOrClass?.catch === 'function') {
      return filterOrClass;
    }
    if (typeof filterOrClass === 'function') {
      return this.container.resolve(filterOrClass);
    }
    throw new Error(`Invalid filter: ${filterOrClass}`);
  }
}
