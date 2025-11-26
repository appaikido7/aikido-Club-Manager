import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { Award, ChevronRight, Printer, CheckCircle } from 'lucide-react';

const Grading = () => {
  const { state, promoteMember, t } = useStore();
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  // Filter members eligible for grading
  const eligibleMembers = state.members.filter((m) => m.totalHours >= state.settings.hoursForGrade);

  const handlePromote = (id: string) => {
    if (
      window.confirm(
        'Are you sure you want to promote this member? This will reset their hours count.'
      )
    ) {
      promoteMember(id);
      setSelectedMemberId(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const selectedMember = state.members.find((m) => m.id === selectedMemberId);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t('gradingTitle')}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{t('gradingSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Eligible List */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide">
            {t('eligibleCandidates')} ({eligibleMembers.length})
          </h3>

          {eligibleMembers.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-dashed rounded-xl p-8 text-center">
              <Award className="mx-auto text-slate-300 dark:text-slate-600 mb-2" size={32} />
              <p className="text-slate-500 dark:text-slate-400 text-sm">{t('noEligibleMembers')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {eligibleMembers.map((member) => (
                <div
                  key={member.id}
                  onClick={() => setSelectedMemberId(member.id)}
                  className={`bg-white dark:bg-slate-800 p-4 rounded-xl border shadow-sm cursor-pointer transition-all flex items-center justify-between group
                    ${
                      selectedMemberId === member.id
                        ? 'border-indigo-500 ring-1 ring-indigo-500 dark:border-indigo-400 dark:ring-indigo-400'
                        : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700'
                    }`}
                >
                  <div className="flex items-center space-x-3">
                    <img src={member.avatar} alt="" className="w-10 h-10 rounded-full" />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {member.name}
                      </p>
                      <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 space-x-2">
                        <span>{member.grade}</span>
                        <ChevronRight size={12} />
                        <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                          {t('nextGrade')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-lg font-bold text-green-600 dark:text-green-400">
                      {member.totalHours}h
                    </span>
                    <span className="text-xs text-slate-400">{t('totalPractice')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Panel / Certificate Preview */}
        <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-6 flex flex-col items-center justify-center min-h-[400px] border border-slate-200 dark:border-slate-700">
          {selectedMember ? (
            <div className="w-full flex flex-col items-center space-y-6">
              {/* On-Screen Certificate Preview */}
              <div className="w-full max-w-sm bg-white p-8 shadow-sm border border-slate-200 text-center rounded-lg animate-in zoom-in-95 duration-200 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600"></div>
                <div className="mb-6">
                  <div className="w-16 h-16 bg-slate-900 rounded-full mx-auto flex items-center justify-center text-white mb-4">
                    <Award size={32} />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-slate-900 font-['Cinzel']">
                    {t('certTitle')}
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-2 uppercase tracking-[0.2em]">
                    {state.settings.clubName}
                  </p>
                </div>

                <div className="py-6 border-t border-b border-slate-100 mb-6 space-y-1">
                  <p className="text-sm text-slate-500 italic">{t('certifyThat')}</p>
                  <p className="text-xl font-bold text-slate-900 my-2">{selectedMember.name}</p>
                  <p className="text-sm text-slate-500 italic">{t('metRequirements')}</p>
                  <p className="text-md font-semibold text-indigo-700 mt-1">{t('promotionTo')}</p>
                </div>

                <div className="flex justify-center space-x-8 text-xs text-slate-400 mt-8">
                  <div className="border-t border-slate-300 pt-1 px-4">{t('date')}</div>
                  <div className="border-t border-slate-300 pt-1 px-4">
                    {state.settings.teacherName}
                  </div>
                </div>
              </div>

              {/* Hidden Print Area */}
              <div id="certificate-print-area" className="hidden">
                <div className="h-full w-full flex flex-col items-center justify-center p-20 border-[10px] border-double border-slate-800 m-10">
                  <h1 className="text-4xl font-serif font-bold mb-8 uppercase tracking-widest">
                    {state.settings.clubName}
                  </h1>
                  <div className="text-xl italic mb-4">{t('certTitle')}</div>
                  <div className="text-lg mb-8">{t('certifyThat')}</div>
                  <div className="text-5xl font-bold mb-8 font-serif">{selectedMember.name}</div>
                  <div className="text-lg mb-8">{t('metRequirements')}</div>

                  <div className="w-full flex justify-between mt-20 px-20">
                    <div className="text-center">
                      <div className="border-b-2 border-black w-64 mb-2"></div>
                      <div className="text-sm uppercase tracking-wide">{t('date')}</div>
                    </div>
                    <div className="text-center">
                      <div className="border-b-2 border-black w-64 mb-2"></div>
                      <div className="text-sm uppercase tracking-wide">{t('senseiSignature')}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full max-w-sm space-y-3">
                <button
                  onClick={() => handlePromote(selectedMember.id)}
                  className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle size={16} />
                  <span>{t('confirmPromotion')}</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <Printer size={16} />
                  <span>{t('printCertificate')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400">
              <Award size={48} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm">Select an eligible member to view options.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Grading;
