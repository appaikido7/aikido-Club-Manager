import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Dashboard from '../../components/Dashboard';

// Mock useStore
vi.mock('../../hooks/useStore', () => ({
    useStore: () => ({
        state: {
            members: [
                { status: 'Active', joinDate: '2023-01-01', totalHours: 100 },
                { status: 'Inactive', joinDate: '2023-01-01', totalHours: 0 },
            ],
            payments: [
                { status: 'Paid', date: new Date().toISOString(), amount: 100 },
            ],
            sessions: [
                { date: new Date().toISOString(), attendeeIds: ['1'], taughtTechniqueIds: [] },
            ],
            syllabus: [],
            settings: {
                teacherName: 'Sensei',
                currency: '$',
                hoursForGrade: 50,
                darkMode: false,
            },
        },
        t: (key: string) => {
            const translations: Record<string, string> = {
                'dashboard': 'Dashboard',
                'welcomeBack': 'Welcome back',
                'activeMembers': 'Active Members',
                'monthlyRevenue': 'Monthly Revenue',
                'eligibleGrading': 'Eligible for Grading',
                'nextSession': 'Next Session',
                'weeklyAttendance': 'Weekly Attendance',
                'pedagogicalStats': 'Pedagogical Stats',
            };
            return translations[key] || key;
        },
        isAdmin: true,
    }),
}));

// Mock Recharts to avoid resizing issues in tests
vi.mock('recharts', () => ({
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    BarChart: () => <div>BarChart</div>,
    Bar: () => null,
    XAxis: () => null,
    YAxis: () => null,
    Tooltip: () => null,
    CartesianGrid: () => null,
    PieChart: () => <div>PieChart</div>,
    Pie: () => null,
    Cell: () => null,
}));

describe('Dashboard Component', () => {
    it('renders dashboard with correct stats', () => {
        render(<Dashboard />);

        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Welcome back, Sensei')).toBeInTheDocument();

        // Check stats
        expect(screen.getByText('Active Members')).toBeInTheDocument();
        const ones = screen.getAllByText('1');
        expect(ones).toHaveLength(2); // Active Members and Eligible for Grading

        expect(screen.getByText('Monthly Revenue')).toBeInTheDocument();
        expect(screen.getByText('$100.00')).toBeInTheDocument();

        expect(screen.getByText('Eligible for Grading')).toBeInTheDocument();
        // Already checked via ones array
    });

    it('renders charts', () => {
        render(<Dashboard />);
        expect(screen.getByText('Weekly Attendance')).toBeInTheDocument();
        expect(screen.getByText('BarChart')).toBeInTheDocument();
        expect(screen.getByText('Pedagogical Stats')).toBeInTheDocument();
        expect(screen.getByText('PieChart')).toBeInTheDocument();
    });
});
