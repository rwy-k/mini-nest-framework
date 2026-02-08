import { PipeTransform, ArgumentMetadata } from '../../../types';
import { BadRequestError } from '../../../common/errors';

export class ParseIntPipe implements PipeTransform {
  transform(value: any, metadata?: ArgumentMetadata): number {
    const num = parseInt(value, 10);
    if (isNaN(num)) {
      throw new BadRequestError(`Value "${value}" is not a valid integer`);
    }
    return num;
  }
}

