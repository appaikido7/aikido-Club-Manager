import React from 'react';
import { useStore } from '../hooks/useStore';
import { Calendar, CheckCircle, Clock, Award, BookOpen } from 'lucide-react';

const MemberDashboard = () => {
  const { state } = useStore();
  const { currentUser, members, sessions, syllabus } = state;

  const memberProfile = members.find(
    (m) => m.userId === currentUser?.id || m.email === currentUser?.email
  );

  if (!memberProfile) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="bg-yellow-100 dark:bg-yellow-900/20 p-4 rounded-full mb-4">
          <Clock className="text-yellow-600 dark:text-yellow-400" size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Profile Pending</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md">
          Your account has been created but is not yet linked to a member profile. Please contact
          your sensei to activate your membership.
        </p>
      </div>
    );
  }

  const nextSession = sessions
    .filter((s) => new Date(s.date) > new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const attendedSessions = sessions
    .filter((s) => s.attendeeIds.includes(memberProfile.id))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const progress = Math.min(100, (memberProfile.totalHours / state.settings.hoursForGrade) * 100);

  const gradeTechniques = syllabus.filter((tech) => tech.gradeRequirement === memberProfile.grade);
  const masteredCount = memberProfile.masteredTechniques.filter((id) =>
    gradeTechniques.some((t) => t.id === id)
  ).length;
  const techniqueProgress =
    gradeTechniques.length > 0 ? (masteredCount / gradeTechniques.length) * 100 : 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Welcome Section */}
        <div className="flex-1 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-1/3 -translate-y-1/3">
            <Award size={200} />
          </div>
          <div className="relative z-10">
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {memberProfile.name.split(' ')[0]}!
            </h1>
            <p className="text-indigo-100 mb-6">
              You are currently{' '}
              <span className="font-bold bg-white/20 px-2 py-0.5 rounded">
                {memberProfile.grade}
              </span>
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-indigo-200 text-xs uppercase font-bold mb-1">Hours Trained</p>
                <p className="text-2xl font-bold">{memberProfile.totalHours}h</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-indigo-200 text-xs uppercase font-bold mb-1">Techniques</p>
                <p className="text-2xl font-bold">
                  {masteredCount}/{gradeTechniques.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Next Class */}
        <div className="md:w-80 bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="text-indigo-600 dark:text-indigo-400" size={20} />
            Next Class
          </h3>

          {nextSession ? (
            <div className="flex-1 flex flex-col justify-center">
              <div className="text-center p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl mb-4">
                <p className="text-sm text-slate-500 dark:text-slate-400 uppercase font-bold mb-1">
                  {new Date(nextSession.date).toLocaleDateString(undefined, { weekday: 'long' })}
                </p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                  {new Date(nextSession.date).getDate()}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 uppercase font-bold">
                  {new Date(nextSession.date).toLocaleDateString(undefined, { month: 'long' })}
                </p>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {nextSession.type}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {new Date(nextSession.date).toLocaleTimeString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 dark:text-slate-400 text-sm">
              No upcoming classes scheduled.
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Details */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="text-indigo-600 dark:text-indigo-400" size={20} />
              Syllabus Progress
            </h3>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {Math.round(techniqueProgress)}% Complete
            </span>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Time Requirement
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {memberProfile.totalHours} / {state.settings.hoursForGrade} hours
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-1000"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-3">
              {gradeTechniques.length > 0 ? (
                gradeTechniques.map((tech) => {
                  const isMastered = memberProfile.masteredTechniques.includes(tech.id);
                  return (
                    <div
                      key={tech.id}
                      className={`flex items-center p-3 rounded-lg border transition-colors ${isMastered ? 'bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-800' : 'bg-slate-50 dark:bg-slate-700/30 border-slate-100 dark:border-slate-700'}`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 ${isMastered ? 'bg-green-500 text-white' : 'bg-slate-200 dark:bg-slate-600 text-slate-400'}`}
                      >
                        {isMastered && <CheckCircle size={14} />}
                      </div>
                      <span
                        className={`text-sm font-medium ${isMastered ? 'text-green-900 dark:text-green-300' : 'text-slate-700 dark:text-slate-300'}`}
                      >
                        {tech.name}
                      </span>
                    </div>
                  );
                })
              ) : (
                <p className="text-slate-500 text-center py-4">
                  No techniques defined for this grade.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Attendance */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="text-indigo-600 dark:text-indigo-400" size={20} />
              Recent Attendance
            </h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {attendedSessions.length > 0 ? (
              attendedSessions.slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {new Date(session.date).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{session.type}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                      {session.duration}h
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                No attendance records yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberDashboard;
