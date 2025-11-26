import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' })
});

export const signupSchema = loginSchema.extend({
  fullName: z.string().min(2, { message: 'Full name must be at least 2 characters' })
});

export const memberSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }),
  email: z.string().email({ message: 'Invalid email address' }),
  section: z.enum(['Adult', 'Child']),
  grade: z.string(),
  status: z.enum(['Active', 'Inactive']),
  role: z.enum(['admin', 'member', 'teacher']).default('member')
});

export const sessionSchema = z.object({
  date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date' }),
  type: z.string().min(1, { message: 'Session type is required' }),
  attendeeIds: z.array(z.string()).min(1, { message: 'At least one attendee is required' }),
  taughtTechniqueIds: z.array(z.string()).optional()
});

export const inventorySchema = z.object({
  name: z.string().min(2, { message: 'Item name must be at least 2 characters' }),
  type: z.enum(['Jo', 'Bokken', 'Tanto', 'Hakama', 'Other']),
  condition: z.enum(['New', 'Good', 'Worn', 'Broken'])
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type MemberFormValues = z.infer<typeof memberSchema>;
export type SessionFormValues = z.infer<typeof sessionSchema>;
export type InventoryFormValues = z.infer<typeof inventorySchema>;
