import { CONFIG_TOKEN } from '../constants';
import { Inject } from '../common/decorators';

export function Config(): ParameterDecorator {
  return Inject(CONFIG_TOKEN);
}

export { CONFIG_TOKEN };

