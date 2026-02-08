import { z } from 'zod';
import { BadRequestError } from '../common/errors';

export class ZodValidationPipe {
  constructor(private schema: z.ZodSchema) {}

  transform(value: any) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestError(`Validation failed: ${JSON.stringify(result.error.issues)}`);
    }
    return result.data;
  }
}
