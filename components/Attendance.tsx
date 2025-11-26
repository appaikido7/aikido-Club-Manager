import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { Check, Search, Calendar, Clock, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { sessionSchema, SessionFormValues } from '../lib/validation';
import { toast } from 'sonner';

const Attendance = () => {
  const { state, addSession, t } = useStore();
  const [search, setSearch] = useState('');
  const [showTechniqueSelector, setShowTechniqueSelector] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    reset
  } = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      type: state.settings.sessionTypes[0],
      attendeeIds: [],
      taughtTechniqueIds: []
    }
  });

  const attendeeIds = watch('attendeeIds');
  const taughtTechniqueIds = watch('taughtTechniqueIds') || [];

  const toggleMember = (id: string) => {
    const currentIds = attendeeIds;
    const newIds = currentIds.includes(id)
      ? currentIds.filter((mid) => mid !== id)
      : [...currentIds, id];
    setValue('attendeeIds', newIds, { shouldValidate: true });
  };

  const toggleTechnique = (id: string) => {
    const currentIds = taughtTechniqueIds;
    const newIds = currentIds.includes(id)
      ? currentIds.filter((tid) => tid !== id)
      : [...currentIds, id];
    setValue('taughtTechniqueIds', newIds);
  };

  const onSubmit = async (data: SessionFormValues) => {
    const result = await addSession({
      date: data.date,
      type: data.type,
      attendeeIds: data.attendeeIds,
      duration: state.settings.sessionDuration,
      taughtTechniqueIds: data.taughtTechniqueIds
    });

    if (result.success) {
      toast.success(t('sessionRecorded') || 'Session recorded successfully');
      reset({
        date: new Date().toISOString().split('T')[0],
        type: state.settings.sessionTypes[0],
        attendeeIds: [],
        taughtTechniqueIds: []
      });
    } else {
      toast.error(t('genericError') || 'Failed to record session');
    }
  };

  const filteredMembers = state.members.filter(
    (m) => m.status === 'Active' && m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-full mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('attendanceTitle')}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('attendanceSubtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-5 sticky top-6 transition-colors">
            {/* Date & Type */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('date')}
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 text-slate-400" size={18} />
                  <input
                    type="date"
                    {...register('date')}
                    className="w-full pl-10 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-900 dark:text-white transition-colors appearance-none"
                  />
                  {errors.date && (
                    <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('sessionType')}
                </label>
                <select
                  {...register('type')}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-900 dark:text-white transition-colors"
                >
                  {state.settings.sessionTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>}
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
              <button
                type="button"
                onClick={() => setShowTechniqueSelector(!showTechniqueSelector)}
                className="flex items-center justify-between w-full text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
              >
                <span className="flex items-center gap-2">
                  <BookOpen size={16} className="text-indigo-600 dark:text-indigo-400" />
                  {t('lessonContent')}
                </span>
                {showTechniqueSelector ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {showTechniqueSelector && (
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1 custom-scrollbar bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                  {state.syllabus.map((tech) => (
                    <div
                      key={tech.id}
                      onClick={() => toggleTechnique(tech.id)}
                      className={`p-2 rounded text-xs cursor-pointer flex justify-between items-center border ${
                        taughtTechniqueIds.includes(tech.id)
                          ? 'bg-indigo-100 border-indigo-200 text-indigo-800 dark:bg-indigo-900/40 dark:border-indigo-500 dark:text-indigo-200'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-slate-300 hover:border-indigo-300'
                      }`}
                    >
                      <span>
                        {tech.name}{' '}
                        <span className="text-slate-400 ml-1">({tech.gradeRequirement})</span>
                      </span>
                      {taughtTechniqueIds.includes(tech.id) && <Check size={12} />}
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {taughtTechniqueIds.length} techniques selected.
                <span className="block mt-1 text-[10px] text-slate-400 italic">
                  These will be added to attendees&apos; progress.
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500 dark:text-slate-400">{t('duration')}</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {state.settings.sessionDuration} h
                </span>
              </div>
              <div className="flex justify-between text-sm mb-4">
                <span className="text-slate-500 dark:text-slate-400">{t('selected')}</span>
                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                  {attendeeIds.length} {t('members')}
                </span>
              </div>

              <button
                onClick={handleSubmit(onSubmit)}
                disabled={attendeeIds.length === 0 || isSubmitting}
                className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium text-white flex justify-center items-center space-x-2 transition-all
                  ${
                    attendeeIds.length === 0 || isSubmitting
                      ? 'bg-slate-300 dark:bg-slate-600 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 shadow-sm hover:shadow-md'
                  }`}
              >
                {isSubmitting ? <Clock className="animate-spin" size={18} /> : <Check size={18} />}
                <span>{isSubmitting ? t('saving') : t('confirmSession')}</span>
              </button>
              {errors.attendeeIds && (
                <p className="text-red-500 text-xs mt-2 text-center">
                  {errors.attendeeIds.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Member Selection List */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col h-[700px] transition-colors">
            <div className="p-4 border-b border-slate-100 dark:border-slate-700">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder={t('search')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-lg text-sm focus:outline-none focus:border-indigo-500 text-slate-900 dark:text-white transition-colors"
                />
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredMembers.map((member) => {
                  const isChecked = attendeeIds.includes(member.id);
                  return (
                    <div
                      key={member.id}
                      onClick={() => toggleMember(member.id)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center space-x-3
                        ${
                          isChecked
                            ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-500/50 shadow-sm'
                            : 'bg-white dark:bg-slate-800 border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:border-slate-200 dark:hover:border-slate-600'
                        }`}
                    >
                      <div
                        className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isChecked ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 dark:border-slate-500 bg-white dark:bg-slate-700'}`}
                      >
                        {isChecked && <Check size={12} className="text-white" />}
                      </div>
                      <img
                        src={member.avatar}
                        alt=""
                        className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-600"
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${isChecked ? 'text-indigo-900 dark:text-indigo-200' : 'text-slate-900 dark:text-white'}`}
                        >
                          {member.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {member.grade}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
