import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { ChevronLeft, ChevronRight, Users, Plus } from 'lucide-react';

const Schedule = () => {
  const { state } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());

  // Helper to get days in month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    // 0 = Sunday, 1 = Monday, etc. Adjusting so Monday is 0 for European calendars usually,
    // but let's stick to standard JS: Sunday=0.
    return new Date(year, month, 1).getDay();
  };

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days = [];

    // Empty slots for days before the 1st
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div
          key={`empty-${i}`}
          className="h-32 bg-muted/50 border border-border/50"
        ></div>
      );
    }

    // Actual days
    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const sessionsForDay = state.sessions.filter((s) => s.date === dateString);
      const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

      days.push(
        <div
          key={day}
          onClick={() => {
            // Placeholder for adding a session. In a real app, this would open a modal.
            // For now, we'll just log or alert, or maybe we can't easily add without a modal component.
            // Let's just make it clickable visually.
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            console.log('Clicked date:', dateStr);
            // TODO: Open Add Session Modal
          }}
          className={`min-h-[8rem] p-2 border border-border bg-card relative group transition-colors hover:bg-muted/50 cursor-pointer ${isToday ? 'ring-1 ring-primary inset-0' : ''}`}
        >
          <div className="flex justify-between items-start mb-1">
            <span
              className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-primary text-primary-foreground' : 'text-foreground'}`}
            >
              {day}
            </span>
            <button className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary transition-opacity">
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-1 overflow-y-auto h-20 scrollbar-hide">
            {sessionsForDay.map((session) => (
              <div
                key={session.id}
                className="text-xs p-1.5 rounded bg-primary/10 border border-primary/20 text-primary truncate"
              >
                <div className="font-medium truncate">{session.type}</div>
                <div className="text-[10px] opacity-75 flex items-center gap-1">
                  <Users size={10} /> {session.attendeeIds.length}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Schedule</h2>
          <p className="text-sm text-muted-foreground">
            Monthly overview of classes and events.
          </p>
        </div>
        <div className="flex items-center space-x-4 bg-card p-1 rounded-lg border border-border shadow-sm">
          <button
            onClick={handlePrevMonth}
            className="p-2 hover:bg-muted rounded-md text-muted-foreground"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-sm font-bold w-32 text-center text-foreground">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-muted rounded-md text-muted-foreground"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden flex-1 flex flex-col">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-border bg-muted/50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div
              key={d}
              className="py-3 text-center text-xs font-semibold uppercase text-muted-foreground"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 auto-rows-fr flex-1 bg-muted gap-px border-b border-l border-border overflow-y-auto">
          {renderCalendarDays()}
        </div>
      </div>
    </div>
  );
};

export default Schedule;
