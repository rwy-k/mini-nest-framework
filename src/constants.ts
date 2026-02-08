export const INJECT_METADATA = 'di:inject_tokens';
export const DESIGN_PARAMTYPES = 'design:paramtypes';
export const MODULE_METADATA = 'nest:module';
export const PATH_METADATA = 'path';
export const METHOD_METADATA = 'method';
export const PIPES_METADATA = 'pipes';
export const PARAMS_METADATA = 'params';
export const GUARDS_METADATA = 'guards';
export const INTERCEPTORS_METADATA = 'interceptors';

export enum RouteParamtypes {
  BODY = 'body',
  QUERY = 'query',
  PARAM = 'param',
}
export enum HttpMethods {
  GET = 'get',
  POST = 'post',
  PUT = 'put',
  DELETE = 'delete',
  PATCH = 'patch',
}

export const FILTERS_METADATA = 'filters';
export const CONFIG_TOKEN = Symbol('CONFIG_TOKEN');