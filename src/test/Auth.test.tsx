import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Auth } from '../../components/Auth';
import { supabase } from '../../lib/supabase';

// Mock Supabase
vi.mock('../../lib/supabase', () => ({
    supabase: {
        auth: {
            signInWithPassword: vi.fn(),
            signUp: vi.fn(),
        },
    },
}));

// Mock translations
vi.mock('../../hooks/useStore', () => ({
    useStore: () => ({
        t: (key: string) => {
            const translations: Record<string, string> = {
                'welcome': 'Welcome',
                'signInToAccount': 'Sign in to your account',
                'email': 'Email',
                'password': 'Password',
                'signIn': 'Sign In',
                'signUp': 'Sign Up',
                'noAccount': "Don't have an account?",
                'hasAccount': 'Already have an account?',
                'fullName': 'Full Name',
            };
            return translations[key] || key;
        },
    }),
}));

describe('Auth Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders sign in form by default', () => {
        render(<Auth />);
        expect(screen.getByText('Welcome Back')).toBeInTheDocument();
        expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
    });

    it('switches to sign up form', () => {
        render(<Auth />);
        fireEvent.click(screen.getByText("Don't have an account? Sign up"));
        expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Create Account' })).toBeInTheDocument();
    });

    it('handles sign in submission', async () => {
        (supabase.auth.signInWithPassword as any).mockResolvedValue({
            data: { user: { id: '123' } },
            error: null,
        });

        render(<Auth />);

        fireEvent.change(screen.getByLabelText('Email Address'), {
            target: { value: 'test@example.com' },
        });
        fireEvent.change(screen.getByLabelText('Password'), {
            target: { value: 'password123' },
        });

        fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

        await waitFor(() => {
            expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'password123',
            });
        });
    });

    it('handles sign up submission', async () => {
        (supabase.auth.signUp as any).mockResolvedValue({
            data: { user: { id: '123' } },
            error: null,
        });

        render(<Auth />);
        fireEvent.click(screen.getByText("Don't have an account? Sign up"));

        fireEvent.change(screen.getByLabelText('Full Name'), {
            target: { value: 'John Doe' },
        });
        fireEvent.change(screen.getByLabelText('Email Address'), {
            target: { value: 'test@example.com' },
        });
        fireEvent.change(screen.getByLabelText('Password'), {
            target: { value: 'password123' },
        });

        fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

        await waitFor(() => {
            expect(supabase.auth.signUp).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'password123',
                options: {
                    data: {
                        full_name: 'John Doe',
                    },
                },
            });
        });
    });
});
