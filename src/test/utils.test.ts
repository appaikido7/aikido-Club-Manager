import { describe, it, expect } from 'vitest';
import { cn } from '../../lib/utils';
import { loginSchema, signupSchema, memberSchema, sessionSchema, inventorySchema } from '../../lib/validation';

describe('utils', () => {
    describe('cn', () => {
        it('merges class names correctly', () => {
            expect(cn('c1', 'c2')).toBe('c1 c2');
        });

        it('handles conditional classes', () => {
            expect(cn('c1', true && 'c2', false && 'c3')).toBe('c1 c2');
        });

        it('merges tailwind classes', () => {
            expect(cn('p-4 p-2')).toBe('p-2');
            expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
        });
    });
});

describe('validation', () => {
    describe('loginSchema', () => {
        it('validates correct login data', () => {
            const result = loginSchema.safeParse({ email: 'test@example.com', password: 'password123' });
            expect(result.success).toBe(true);
        });

        it('rejects invalid email', () => {
            const result = loginSchema.safeParse({ email: 'invalid-email', password: 'password123' });
            expect(result.success).toBe(false);
        });

        it('rejects short password', () => {
            const result = loginSchema.safeParse({ email: 'test@example.com', password: '123' });
            expect(result.success).toBe(false);
        });
    });

    describe('signupSchema', () => {
        it('validates correct signup data', () => {
            const result = signupSchema.safeParse({
                email: 'test@example.com',
                password: 'password123',
                fullName: 'John Doe'
            });
            expect(result.success).toBe(true);
        });

        it('rejects short name', () => {
            const result = signupSchema.safeParse({
                email: 'test@example.com',
                password: 'password123',
                fullName: 'J'
            });
            expect(result.success).toBe(false);
        });
    });

    describe('memberSchema', () => {
        it('validates correct member data', () => {
            const result = memberSchema.safeParse({
                name: 'Member Name',
                email: 'member@example.com',
                section: 'Adult',
                grade: '6th Kyu',
                status: 'Active'
            });
            expect(result.success).toBe(true);
        });

        it('rejects invalid section', () => {
            const result = memberSchema.safeParse({
                name: 'Member Name',
                email: 'member@example.com',
                section: 'Invalid',
                grade: '6th Kyu',
                status: 'Active'
            });
            expect(result.success).toBe(false);
        });
    });

    describe('sessionSchema', () => {
        it('validates correct session data', () => {
            const result = sessionSchema.safeParse({
                date: '2023-01-01',
                type: 'Regular',
                attendeeIds: ['1', '2']
            });
            expect(result.success).toBe(true);
        });

        it('rejects invalid date', () => {
            const result = sessionSchema.safeParse({
                date: 'invalid-date',
                type: 'Regular',
                attendeeIds: ['1']
            });
            expect(result.success).toBe(false);
        });

        it('rejects empty attendees', () => {
            const result = sessionSchema.safeParse({
                date: '2023-01-01',
                type: 'Regular',
                attendeeIds: []
            });
            expect(result.success).toBe(false);
        });
    });

    describe('inventorySchema', () => {
        it('validates correct inventory data', () => {
            const result = inventorySchema.safeParse({
                name: 'Jo',
                type: 'Jo',
                condition: 'New'
            });
            expect(result.success).toBe(true);
        });

        it('rejects invalid type', () => {
            const result = inventorySchema.safeParse({
                name: 'Jo',
                type: 'Invalid',
                condition: 'New'
            });
            expect(result.success).toBe(false);
        });
    });
});
