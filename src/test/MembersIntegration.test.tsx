import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Members from '../../components/Members';
import { Member } from '../../types';

// Mock useStore
const mockAddMember = vi.fn();
const mockUpdateMember = vi.fn();
const mockDeleteMembers = vi.fn();
const mockSetMembersPage = vi.fn();
const mockSetMembersSearch = vi.fn();

const mockMembers: Member[] = [
    {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        grade: '6th Kyu',
        totalHours: 10,
        lastAttendance: '2023-01-01',
        joinDate: '2023-01-01',
        avatar: '',
        status: 'Active',
        masteredTechniques: [],
        section: 'Adult'
    }
];

vi.mock('../../hooks/useStore', () => ({
    useStore: () => ({
        state: {
            members: mockMembers,
            settings: {
                hoursForGrade: 20,
                darkMode: false,
            }
        },
        addMember: mockAddMember,
        updateMember: mockUpdateMember,
        deleteMembers: mockDeleteMembers,
        membersPage: 1,
        setMembersPage: mockSetMembersPage,
        membersTotal: 1,
        setMembersSearch: mockSetMembersSearch,
        isAdmin: true,
        t: (key: string) => {
            const translations: Record<string, string> = {
                'members': 'Members',
                'addMember': 'Add Member',
                'searchPlaceholder': 'Search members...',
                'active': 'Active',
                'inactive': 'Inactive',
                'name': 'Name',
                'email': 'Email',
                'grade': 'Grade',
                'hours': 'Hours',
                'status': 'Status',
                'actions': 'Actions',
                'edit': 'Edit',
                'delete': 'Delete',
                'save': 'Save',
                'cancel': 'Cancel',
                'section': 'Section',
                'adult': 'Adult',
                'child': 'Child',
                'promote': 'Promote',
                'deactivate': 'Deactivate',
                'fullName': 'Full Name',
            };
            return translations[key] || key;
        },
    }),
}));

describe('Members Integration', () => {
    it('renders members list and allows adding a member', async () => {
        mockAddMember.mockResolvedValue({ success: true });

        render(<Members />);

        // Verify list rendering
        expect(screen.getByText('Members')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();

        // Open Add Member Modal
        const addButton = screen.getByText('Add Member');
        fireEvent.click(addButton);

        // Fill Form
        fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Jane Doe' } });
        fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jane@example.com' } });

        // Select Section (assuming it's a select or radio, might need adjustment based on UI implementation)
        // For simplicity, if it's a standard select:
        // fireEvent.change(screen.getByLabelText('Section'), { target: { value: 'Adult' } });

        // Submit
        const saveButton = screen.getByText('Save');
        fireEvent.click(saveButton);

        // Verify addMember call
        await waitFor(() => {
            expect(mockAddMember).toHaveBeenCalled();
            expect(mockAddMember).toHaveBeenCalledWith(expect.objectContaining({
                name: 'Jane Doe',
                email: 'jane@example.com'
            }));
        });
    });
});
