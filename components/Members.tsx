import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '../hooks/useStore';
import {
  Search,
  Filter,
  UserPlus,
  X,
  ChevronUp,
  ChevronDown,
  Trash2,
  Shield,
  AlertCircle,
  BookOpen,
  Check,
  Download
} from 'lucide-react';
import { toast } from 'sonner';
import { Grade, Member } from '../types';
import { GRADES_ORDER, CHILD_GRADES } from '../constants';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { memberSchema, MemberFormValues } from '../lib/validation';
import { QRCodeSVG } from 'qrcode.react';

const Members = () => {
  const {
    state,
    addMember,
    updateMember,
    promoteMember,
    deleteMembers,
    toggleTechniqueMastery,
    t,
    membersPage,
    setMembersPage,
    membersTotal,
    setMembersSearch,
    isAdmin,
    isCoach
  } = useStore();
  const canManageMembers = isAdmin || isCoach;
  const [gradeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Member | 'gradeIndex';
    direction: 'asc' | 'desc';
  } | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeSyllabusMemberId, setActiveSyllabusMemberId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'syllabus' | 'card'>('syllabus');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: '',
      email: '',
      section: 'Adult',
      grade: '6th Kyu',
      status: 'Active',
      role: 'member'
    }
  });

  const selectedSection = watch('section');

  // Update grade when section changes
  useEffect(() => {
    const defaultGrade = selectedSection === 'Child' ? CHILD_GRADES[0] : GRADES_ORDER[0];
    setValue('grade', defaultGrade);
  }, [selectedSection, setValue]);

  // Filter Logic
  const filteredMembers = useMemo(() => {
    return state.members.filter((member) => {
      // Search is handled server-side now
      const matchesGrade = gradeFilter ? member.grade === gradeFilter : true;
      const matchesStatus = statusFilter ? member.status === statusFilter : true;
      return matchesGrade && matchesStatus;
    });
  }, [state.members, gradeFilter, statusFilter]);

  // Sorting Logic
  const sortedMembers = useMemo(() => {
    if (!sortConfig) return filteredMembers;

    return [...filteredMembers].sort((a, b) => {
      let aValue: string | number | boolean | null | undefined = a[sortConfig.key as keyof Member];
      let bValue: string | number | boolean | null | undefined = b[sortConfig.key as keyof Member];

      // Special handling for grade sorting
      if (sortConfig.key === 'gradeIndex') {
        const aList = a.section === 'Child' ? CHILD_GRADES : GRADES_ORDER;
        const bList = b.section === 'Child' ? CHILD_GRADES : GRADES_ORDER;
        aValue = aList.indexOf(a.grade as Grade);
        bValue = bList.indexOf(b.grade as Grade);
      }

      if (aValue! < bValue!) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue! > bValue!) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredMembers, sortConfig]);

  // Handlers
  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: key as keyof Member | 'gradeIndex', direction });
  };

  const toggleSelection = (id: string) => {
    if (!canManageMembers) return; // Prevent selection if not admin/coach
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (!canManageMembers) return;
    if (selectedIds.size === filteredMembers.length && filteredMembers.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredMembers.map((m) => m.id)));
    }
  };

  const handleStatusToggle = (
    id: string,
    currentStatus: 'Active' | 'Inactive',
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (!canManageMembers) return;
    updateMember(id, { status: currentStatus === 'Active' ? 'Inactive' : 'Active' });
  };

  const handleBulkAction = (action: 'promote' | 'deactivate' | 'delete') => {
    const ids = Array.from(selectedIds);
    if (action === 'promote') {
      ids.forEach((id) => promoteMember(id));
    } else if (action === 'deactivate') {
      ids.forEach((id) => updateMember(id, { status: 'Inactive' }));
    } else if (action === 'delete') {
      if (!isAdmin) {
        toast.error('Seuls les admins peuvent supprimer des membres.');
        return;
      }
      if (window.confirm(`Are you sure you want to delete ${ids.length} members?`)) {
        deleteMembers(ids);
      }
    }
    setSelectedIds(new Set());
  };

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Section', 'Grade', 'Status', 'Total Hours', 'Join Date'];
    const rows = sortedMembers.map((m) => [
      m.name,
      m.email,
      m.section,
      m.grade,
      m.status,
      m.totalHours,
      m.joinDate
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((i) => `"${i}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `members_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onSubmit = async (data: MemberFormValues) => {
    const result = await addMember({
      name: data.name,
      email: data.email,
      grade: data.grade as Grade,
      totalHours: 0,
      lastAttendance: null,
      joinDate: new Date().toISOString().split('T')[0],
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=6366f1&color=fff&bold=true`,
      status: data.status as 'Active' | 'Inactive',
      masteredTechniques: [],
      section: data.section,
      role: data.role
    });

    if (result.success) {
      toast.success(t('memberAddedSuccess') || 'Member added successfully');
      setIsAddModalOpen(false);
      reset();
    } else {
      console.error(result.error);
      if (result.error?.code === '23505') {
        toast.error(t('emailExistsError') || 'This email is already registered.');
      } else {
        toast.error(t('genericError') || 'Failed to add member. Please try again.');
      }
    }
  };

  const SortIcon = ({ columnKey }: { columnKey: string }) => {
    if (sortConfig?.key !== columnKey) return <div className="w-4 h-4" />;
    return sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  const getMemberGradeTechniques = (member: Member) => {
    return state.syllabus.filter((t) => t.gradeRequirement === member.grade);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-foreground">{t('members')}</h2>
        <div className="flex space-x-2">
          <button
            onClick={exportCSV}
            className="bg-card border border-border hover:bg-muted text-muted-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors"
          >
            <Download size={16} />
            <span className="hidden sm:inline">{t('export')}</span>
          </button>
          {canManageMembers && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-colors"
            >
              <UserPlus size={16} />
              <span>{t('addMember')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Floating Bulk Actions Bar */}
      {canManageMembers && selectedIds.size > 0 && (
        <div className="absolute top-12 left-0 right-0 z-10 mx-auto w-full max-w-2xl transform transition-all duration-300 ease-out">
          <div className="bg-slate-900 text-white p-2 rounded-lg shadow-xl flex items-center justify-between px-4 py-3">
            <span className="text-sm font-medium flex items-center gap-2">
              <div className="bg-indigo-500 rounded-full w-5 h-5 flex items-center justify-center text-xs">
                {selectedIds.size}
              </div>
              {t('selected')}
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleBulkAction('promote')}
                className="text-xs font-medium hover:bg-slate-700 px-3 py-1.5 rounded-md flex items-center gap-2"
              >
                <Shield size={14} /> {t('promote')}
              </button>
              <button
                onClick={() => handleBulkAction('deactivate')}
                className="text-xs font-medium hover:bg-slate-700 px-3 py-1.5 rounded-md flex items-center gap-2"
              >
                <AlertCircle size={14} /> {t('deactivate')}
              </button>
              <div className="h-4 w-px bg-slate-700 mx-2"></div>
              {isAdmin && (
                <button
                  onClick={() => handleBulkAction('delete')}
                  className="text-xs font-medium text-red-400 hover:bg-slate-700 px-3 py-1.5 rounded-md flex items-center gap-2"
                >
                  <Trash2 size={14} /> {t('delete')}
                </button>
              )}
            </div>
            <button
              onClick={() => setSelectedIds(new Set())}
              className="ml-4 hover:bg-slate-700 p-1 rounded"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-card p-3 rounded-lg border border-border flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input
            type="text"
            placeholder={t('search')}
            className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground"
            onChange={(e) => setMembersSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Filter className="text-slate-400" size={18} />
          <select
            className="bg-muted border border-border text-foreground text-sm rounded-md focus:ring-primary focus:border-primary block p-2"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">{t('status')}</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b border-border text-xs uppercase text-muted-foreground font-semibold tracking-wider">
                <th className="px-4 py-4 w-12 text-center">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    checked={
                      selectedIds.size === filteredMembers.length && filteredMembers.length > 0
                    }
                    onChange={toggleSelectAll}
                  />
                </th>
                <th
                  className="px-6 py-4 cursor-pointer hover:bg-muted transition-colors select-none"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>{t('member')}</span>
                    <SortIcon columnKey="name" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 cursor-pointer hover:bg-muted transition-colors select-none"
                  onClick={() => handleSort('gradeIndex')}
                >
                  <div className="flex items-center space-x-1">
                    <span>{t('grade')}</span>
                    <SortIcon columnKey="gradeIndex" />
                  </div>
                </th>
                <th className="px-6 py-4 w-1/4">{t('progression')}</th>
                <th className="px-6 py-4">{t('status')}</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sortedMembers.map((member) => {
                const progress = Math.min(
                  100,
                  (member.totalHours / state.settings.hoursForGrade) * 100
                );
                const isSelected = selectedIds.has(member.id);

                return (
                  <tr
                    key={member.id}
                    className={`hover:bg-muted/50 transition-colors group ${isSelected ? 'bg-primary/10' : ''}`}
                    onClick={() => toggleSelection(member.id)}
                  >
                    <td className="px-4 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        checked={isSelected}
                        onChange={() => toggleSelection(member.id)}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-9 h-9 rounded-full object-cover border border-border"
                        />
                        <div>
                          <p className="text-sm font-medium text-foreground">{member.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {member.section === 'Child' ? t('child') : t('adult')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-foreground border border-border">
                        {member.grade}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-full">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">{member.totalHours}h</span>
                          <span className="text-muted-foreground text-[10px]">
                            {Math.round(progress)}%
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full transition-all duration-1000 ${progress >= 100 ? 'bg-green-500' : 'bg-primary'}`}
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => handleStatusToggle(member.id, member.status, e)}
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border transition-all ${member.status === 'Active' ? 'text-green-700 bg-green-50 border-green-200 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' : 'text-muted-foreground bg-muted border-border hover:bg-muted/80'}`}
                      >
                        {member.status}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${member.role === 'admin' ? 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800' : 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'}`}
                      >
                        {member.role || 'member'}
                      </span>
                    </td>
                    <td
                      className="px-6 py-4 text-right rtl:text-left"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => setActiveSyllabusMemberId(member.id)}
                        className="text-muted-foreground hover:text-primary transition-colors p-2 hover:bg-muted rounded-full"
                      >
                        <BookOpen size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {filteredMembers.length} of {membersTotal} members
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setMembersPage(Math.max(1, membersPage - 1))}
              disabled={membersPage === 1}
              className="px-3 py-1 border border-border rounded-md text-sm disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setMembersPage(membersPage + 1)}
              disabled={membersPage * 20 >= membersTotal}
              className="px-3 py-1 border border-border rounded-md text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Syllabus Modal */}
      {activeSyllabusMemberId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setActiveSyllabusMemberId(null)}
          />
          <div className="relative w-full max-w-lg bg-card rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-border bg-muted/50 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-foreground">{t('syllabus')}</h3>
                <p className="text-sm text-muted-foreground">
                  {activeTab === 'syllabus' ? 'Progress for' : 'Digital Card for'}{' '}
                  {state.members.find((m) => m.id === activeSyllabusMemberId)?.name}
                </p>
              </div>
              <div className="flex bg-muted rounded-lg p-1 mr-4">
                <button
                  onClick={() => setActiveTab('syllabus')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'syllabus' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Syllabus
                </button>
                <button
                  onClick={() => setActiveTab('card')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'card' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Card
                </button>
              </div>
              <button
                onClick={() => setActiveSyllabusMemberId(null)}
                className="p-1 hover:bg-muted rounded-full text-muted-foreground"
              >
                <X size={20} />
              </button>
            </div>
            {activeTab === 'syllabus' ? (
              <div className="p-6 overflow-y-auto">
                {(() => {
                  const member = state.members.find((m) => m.id === activeSyllabusMemberId);
                  if (!member) return null;
                  const techniques = getMemberGradeTechniques(member);
                  return (
                    <div className="space-y-4">
                      {techniques.length === 0 ? (
                        <p className="text-muted-foreground text-center">{t('noSyllabus')}</p>
                      ) : (
                        techniques.map((tech) => {
                          const isMastered = member.masteredTechniques.includes(tech.id);
                          return (
                            <div
                              key={tech.id}
                              onClick={() => toggleTechniqueMastery(member.id, tech.id)}
                              className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${isMastered ? 'bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-800' : 'bg-card border-border hover:border-primary/50'}`}
                            >
                              <div
                                className={`w-5 h-5 rounded border flex items-center justify-center mr-3 transition-colors ${isMastered ? 'bg-green-500 border-green-500 text-white' : 'border-muted-foreground/50'}`}
                              >
                                {isMastered && <Check size={12} />}
                              </div>
                              <div>
                                <p
                                  className={`text-sm font-medium ${isMastered ? 'text-green-800 dark:text-green-300' : 'text-foreground'}`}
                                >
                                  {tech.name}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="p-6 flex flex-col items-center justify-center space-y-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <QRCodeSVG
                    value={activeSyllabusMemberId}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <div className="text-center space-y-2">
                  <h4 className="text-lg font-bold text-foreground">
                    {state.members.find((m) => m.id === activeSyllabusMemberId)?.name}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Scan this code at the kiosk to check in.
                  </p>
                  <p className="text-xs font-mono bg-muted px-2 py-1 rounded text-muted-foreground">
                    {activeSyllabusMemberId}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setIsAddModalOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-card rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/50">
              <h3 className="text-lg font-semibold text-foreground">{t('addMember')}</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors rounded-lg p-1 hover:bg-muted"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <label
                    htmlFor="name"
                    className="block text-xs font-semibold text-muted-foreground uppercase mb-1.5"
                  >
                    {t('fullName')}
                  </label>
                  <input
                    id="name"
                    type="text"
                    {...register('name')}
                    className={`w-full px-3 py-2 bg-background border rounded-lg text-sm text-foreground ${errors.name ? 'border-red-500' : 'border-border'}`}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                  )}
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-muted-foreground uppercase mb-1.5"
                  >
                    {t('email')}
                  </label>
                  <input
                    id="email"
                    type="email"
                    {...register('email')}
                    className={`w-full px-3 py-2 bg-background border rounded-lg text-sm text-foreground ${errors.email ? 'border-red-500' : 'border-border'}`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="section"
                    className="block text-xs font-semibold text-muted-foreground uppercase mb-1.5"
                  >
                    {t('section')}
                  </label>
                  <select
                    id="section"
                    {...register('section')}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground"
                  >
                    <option value="Adult">{t('adult')}</option>
                    <option value="Child">{t('child')}</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="grade"
                    className="block text-xs font-semibold text-muted-foreground uppercase mb-1.5"
                  >
                    {t('grade')}
                  </label>
                  <select
                    id="grade"
                    {...register('grade')}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-foreground"
                  >
                    {(selectedSection === 'Child' ? CHILD_GRADES : GRADES_ORDER).map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="pt-4 flex items-center justify-end space-x-3 mt-6 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-muted-foreground"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm font-medium"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Members;
