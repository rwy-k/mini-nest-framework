import { z } from 'zod';

export const CreateUserSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
  email: z.email({ message: 'Invalid email format' }),
});

export type CreateUserDto = z.infer<typeof CreateUserSchema>;

export const UpdateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.email().optional(),
});

export type UpdateUserDto = z.infer<typeof UpdateUserSchema>;

