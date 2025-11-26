import React from 'react';
import { useStore } from '../hooks/useStore';
import { TrendingUp, Users, AlertCircle, CheckCircle2, PieChart } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart as RePieChart,
  Pie,
  Cell
} from 'recharts';

interface StatCardProps {
  title: string;
  value: string | number;
  subtext: string;
  icon: React.ElementType;
  trend: 'up' | 'down' | 'neutral';
}

const StatCard = ({ title, value, subtext, icon: Icon, trend }: StatCardProps) => (
  <div className="bg-card p-5 rounded-xl border border-border shadow-sm flex flex-col justify-between h-32 hover:border-primary/50 transition-colors">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="text-2xl font-bold text-foreground mt-1">{value}</h3>
      </div>
      <div className="p-2 bg-muted rounded-lg text-muted-foreground">
        <Icon size={20} />
      </div>
    </div>
    <div className="flex items-center text-xs">
      <span
        className={`font-medium ${trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}
      >
        {subtext}
      </span>
    </div>
  </div>
);

const AttendanceChart = () => {
  const { state, t } = useStore();
  const isDark = state.settings.darkMode;

  // Calculate last 7 days attendance
  const data = React.useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });

    return last7Days.map((date) => {
      const dateStr = date.toISOString().split('T')[0];
      const dayName = days[date.getDay()];
      const attendees = state.sessions
        .filter((s) => s.date === dateStr)
        .reduce((acc, s) => acc + s.attendeeIds.length, 0);

      return { name: dayName, attendees };
    });
  }, [state.sessions]);

  return (
    <div className="bg-card p-5 rounded-xl border border-border shadow-sm h-full w-full flex flex-col">
      <h3 className="text-sm font-bold text-foreground mb-4">
        {t('weeklyAttendance')}
      </h3>
      <div className="w-full h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="hsl(var(--border))"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
            />
            <Tooltip
              cursor={{ fill: 'hsl(var(--muted))' }}
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                borderRadius: '8px',
                border: '1px solid hsl(var(--border))',
                color: 'hsl(var(--foreground))'
              }}
            />
            <Bar dataKey="attendees" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const PedagogicalStats = () => {
  const { state, t } = useStore();
  const isDark = state.settings.darkMode;

  // Aggregate taught techniques by category from sessions
  const displayData = React.useMemo(() => {
    const categoryCounts: Record<string, number> = {};

    state.sessions.forEach((session) => {
      if (session.taughtTechniqueIds) {
        session.taughtTechniqueIds.forEach((id) => {
          const tech = state.syllabus.find((t) => t.id === id);
          if (tech) {
            categoryCounts[tech.category] = (categoryCounts[tech.category] || 0) + 1;
          }
        });
      }
    });

    const result = Object.keys(categoryCounts)
      .map((key) => ({
        name: key,
        value: categoryCounts[key]
      }))
      .filter((d) => d.value > 0);

    return result.length > 0 ? result : [{ name: 'No Data', value: 1 }];
  }, [state.sessions, state.syllabus]);

  const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <div className="bg-card p-5 rounded-xl border border-border shadow-sm h-full w-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-bold text-foreground">
          {t('pedagogicalStats')}
        </h3>
        <PieChart size={16} className="text-muted-foreground" />
      </div>
      <div className="w-full h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <RePieChart>
            <Pie
              data={displayData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {displayData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    displayData[0].name === 'No Data' ? '#cbd5e1' : COLORS[index % COLORS.length]
                  }
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                borderRadius: '8px',
                border: '1px solid hsl(var(--border))',
                color: 'hsl(var(--foreground))'
              }}
            />
          </RePieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-4 mt-2 flex-wrap">
        {displayData[0].name !== 'No Data' &&
          displayData.map((entry, index) => (
            <div
              key={entry.name}
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              ></div>
              <span>{entry.name}</span>
            </div>
          ))}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { state, t, isAdmin } = useStore();

  const activeMembers = state.members.filter((m) => m.status === 'Active').length;

  // New members this month
  const newMembersCount = React.useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    return state.members.filter((m) => m.joinDate >= startOfMonth).length;
  }, [state.members]);

  // Monthly Revenue
  const monthlyRevenue = React.useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    return state.payments
      .filter((p) => p.status === 'Paid' && p.date >= startOfMonth)
      .reduce((acc, curr) => acc + curr.amount, 0);
  }, [state.payments]);

  const eligibleGrading = state.members.filter(
    (m) => m.totalHours >= state.settings.hoursForGrade
  ).length;

  // Next Session (Mock logic: find first session with date >= today, else show 'No upcoming')
  // Since we don't have a schedule table, we'll check if any 'session' is in the future.
  const nextSession = React.useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const futureSessions = state.sessions
      .filter((s) => s.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date));

    if (futureSessions.length > 0) {
      return { date: futureSessions[0].date, time: state.settings.defaultSessionTime || '18:30' };
    }
    return null;
  }, [state.sessions, state.settings.defaultSessionTime]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">{t('dashboard')}</h2>
        <span className="text-sm text-muted-foreground">
          {t('welcomeBack')}, {state.settings.teacherName}
        </span>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('activeMembers')}
          value={activeMembers}
          subtext={`+${newMembersCount} this month`}
          icon={Users}
          trend="up"
        />
        {isAdmin && (
          <StatCard
            title={t('monthlyRevenue')}
            value={`${state.settings.currency}${monthlyRevenue.toFixed(2)}`}
            subtext="Current Month"
            icon={TrendingUp}
            trend="up"
          />
        )}
        <StatCard
          title={t('eligibleGrading')}
          value={eligibleGrading}
          subtext="Requires action"
          icon={AlertCircle}
          trend="neutral"
        />
        <StatCard
          title={t('nextSession')}
          value={nextSession ? nextSession.date : 'N/A'}
          subtext={nextSession ? nextSession.time : 'No upcoming'}
          icon={CheckCircle2}
          trend="neutral"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 min-h-[350px]">
          <AttendanceChart />
        </div>
        <div className="lg:col-span-1 min-h-[350px]">
          <PedagogicalStats />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
