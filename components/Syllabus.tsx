import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { ChevronDown, ChevronRight, BookOpen, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useStore } from '../hooks/useStore';

interface Grade {
    id: string;
    name: string;
    description: string;
    order_index: number;
}

interface Technique {
    id: string;
    name: string;
    category: string;
    description: string;
    key_points: string;
    common_errors: string;
}

interface SyllabusItem {
    grade_id: string;
    technique_id: string;
    notes: string;
    technique: Technique;
}

const Syllabus = () => {
    const { t } = useStore();
    const [expandedGrade, setExpandedGrade] = useState<string | null>(null);

    const { data: grades, isLoading: gradesLoading } = useQuery({
        queryKey: ['grades'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('grades')
                .select('*')
                .order('order_index');
            if (error) throw error;
            return data as Grade[];
        },
    });

    const { data: syllabus, isLoading: syllabusLoading } = useQuery({
        queryKey: ['syllabus'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('syllabus')
                .select('*, technique:techniques(*)');
            if (error) throw error;
            return data as SyllabusItem[];
        },
    });

    const toggleGrade = (gradeId: string) => {
        setExpandedGrade(expandedGrade === gradeId ? null : gradeId);
    };

    if (gradesLoading || syllabusLoading) {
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
                    <p className="text-muted-foreground mt-1">
                        Official curriculum and technical manual
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                {grades?.map((grade) => {
                    const gradeTechniques = syllabus?.filter((s) => s.grade_id === grade.id) || [];
                    const isExpanded = expandedGrade === grade.id;

                    return (
                        <div
                            key={grade.id}
                            className="bg-card rounded-xl shadow-sm border border-border overflow-hidden transition-all duration-200"
                        >
                            <button
                                onClick={() => toggleGrade(grade.id)}
                                className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-lg ${isExpanded ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'} transition-colors`}>
                                        {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                    </div>
                                    <div className="text-left">
                                        <h3 className="text-lg font-semibold text-foreground">
                                            {grade.name}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {grade.description}
                                        </p>
                                    </div>
                                </div>
                                <span className="text-xs font-medium px-2.5 py-1 bg-muted text-muted-foreground rounded-full">
                                    {gradeTechniques.length} Techniques
                                </span>
                            </button>

                            {isExpanded && (
                                <div className="border-t border-border bg-muted/30 p-4 space-y-4">
                                    {gradeTechniques.length > 0 ? (
                                        gradeTechniques.map((item) => (
                                            <div key={item.technique_id} className="bg-card p-4 rounded-lg border border-border shadow-sm">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div>
                                                        <span className="text-xs font-bold text-primary uppercase tracking-wider">
                                                            {item.technique?.category || 'Uncategorized'}
                                                        </span>
                                                        <h4 className="text-lg font-bold text-foreground mt-1">
                                                            {item.technique?.name || 'Unknown Technique'}
                                                        </h4>
                                                    </div>
                                                </div>

                                                {item.technique?.description && (
                                                    <p className="text-muted-foreground mb-4">
                                                        {item.technique.description}
                                                    </p>
                                                )}

                                                <div className="grid md:grid-cols-2 gap-4">
                                                    {item.technique?.key_points && (
                                                        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg border border-emerald-100 dark:border-emerald-800">
                                                            <h5 className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2 mb-1">
                                                                <CheckCircle2 size={16} />
                                                                Key Points (The Secret)
                                                            </h5>
                                                            <p className="text-sm text-emerald-700 dark:text-emerald-400">
                                                                {item.technique.key_points}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {item.technique?.common_errors && (
                                                        <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-800">
                                                            <h5 className="text-sm font-semibold text-red-800 dark:text-red-300 flex items-center gap-2 mb-1">
                                                                <AlertTriangle size={16} />
                                                                Common Errors
                                                            </h5>
                                                            <p className="text-sm text-red-700 dark:text-red-400">
                                                                {item.technique.common_errors}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <AlertCircle className="mx-auto mb-2 opacity-50" size={32} />
                                            <p>No techniques linked to this grade yet.</p>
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
