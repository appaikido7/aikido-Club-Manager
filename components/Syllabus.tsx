import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { GRADES_ORDER, CHILD_GRADES } from '../constants';

const Syllabus = () => {
  const { state, t } = useStore();
  const { syllabus } = state;
  const [expandedGrade, setExpandedGrade] = useState<string | null>(null);

  const groupedByGrade = useMemo(() => {
    const map = new Map<string, typeof syllabus>();
    syllabus.forEach((tech) => {
      const grade = tech.gradeRequirement || 'Unassigned';
      const list = map.get(grade) || [];
      list.push(tech);
      map.set(grade, list);
    });
    const orderedGrades = [...GRADES_ORDER, ...CHILD_GRADES].filter(
      (g, idx, arr) => arr.indexOf(g) === idx
    );
    const extras = Array.from(map.keys()).filter((g) => !orderedGrades.includes(g));
    return [...orderedGrades, ...extras].map((grade) => ({ grade, items: map.get(grade) || [] }));
  }, [syllabus]);

  const toggleGrade = (gradeId: string) => {
    setExpandedGrade(expandedGrade === gradeId ? null : gradeId);
  };

  if (state.loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BookOpen className="text-primary" />
            Aikido Syllabus
          </h1>
          <p className="text-muted-foreground mt-1">{t('syllabus')}</p>
        </div>
      </div>

      <div className="space-y-4">
        {groupedByGrade.map(({ grade, items }) => {
          const isExpanded = expandedGrade === grade;
          return (
            <div
              key={grade}
              className="bg-card rounded-xl shadow-sm border border-border overflow-hidden transition-all duration-200"
            >
              <button
                onClick={() => toggleGrade(grade)}
                className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`p-2 rounded-lg ${isExpanded ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'} transition-colors`}
                  >
                    {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-foreground">{grade}</h3>
                  </div>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 bg-muted text-muted-foreground rounded-full">
                  {items.length} Techniques
                </span>
              </button>

              {isExpanded && (
                <div className="border-t border-border bg-muted/30 p-4 space-y-4">
                  {items.length > 0 ? (
                    items.map((tech) => (
                      <div
                        key={tech.id}
                        className="bg-card p-4 rounded-lg border border-border shadow-sm"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className="text-xs font-bold text-primary uppercase tracking-wider">
                              {tech.category}
                            </span>
                            <h4 className="text-lg font-bold text-foreground mt-1">{tech.name}</h4>
                          </div>
                        </div>

                        {tech.description && (
                          <p className="text-muted-foreground mb-4">{tech.description}</p>
                        )}

                        <div className="grid md:grid-cols-2 gap-4">
                          {tech.key_points && (
                            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg border border-emerald-100 dark:border-emerald-800">
                              <h5 className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2 mb-1">
                                <CheckCircle2 size={16} />
                                Key Points
                              </h5>
                              <p className="text-sm text-emerald-700 dark:text-emerald-400">
                                {tech.key_points}
                              </p>
                            </div>
                          )}

                          {tech.common_errors && (
                            <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-800">
                              <h5 className="text-sm font-semibold text-red-800 dark:text-red-300 flex items-center gap-2 mb-1">
                                <AlertTriangle size={16} />
                                Common Errors
                              </h5>
                              <p className="text-sm text-red-700 dark:text-red-400">
                                {tech.common_errors}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <AlertCircle className="mx-auto mb-2 opacity-50" size={32} />
                      <p>{t('noSyllabus')}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Syllabus;
