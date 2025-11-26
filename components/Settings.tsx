import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { Save, Plus, X } from 'lucide-react';

const SettingsView = () => {
  const { state, updateSettings, t, isAdmin } = useStore();

  // Local state for form handling before save
  const [formData, setFormData] = useState(state.settings);
  const [newSessionType, setNewSessionType] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    if (!isAdmin) return;
    updateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const addSessionType = () => {
    if (!isAdmin) return;
    if (newSessionType && !formData.sessionTypes.includes(newSessionType)) {
      setFormData({
        ...formData,
        sessionTypes: [...formData.sessionTypes, newSessionType]
      });
      setNewSessionType('');
    }
  };

  const removeSessionType = (type: string) => {
    if (!isAdmin) return;
    setFormData({
      ...formData,
      sessionTypes: formData.sessionTypes.filter((t) => t !== type)
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {t('settingsTitle')}
          </h2>
          <p className="text-muted-foreground text-sm mt-1">{t('settingsSubtitle')}</p>
        </div>
        {isAdmin && (
          <button
            onClick={handleSave}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 transition-all ${isSaved
              ? 'bg-green-600 text-white'
              : 'bg-primary hover:bg-primary/90 text-primary-foreground'
              }`}
          >
            <Save size={16} />
            <span>{isSaved ? t('saved') : t('saveChanges')}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* General Information */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">
            {t('generalInfo')}
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                {t('dojoName')}
              </label>
              <input
                type="text"
                value={formData.clubName}
                onChange={(e) => setFormData({ ...formData, clubName: e.target.value })}
                disabled={!isAdmin}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                {t('headTeacher')}
              </label>
              <input
                type="text"
                value={formData.teacherName}
                onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
                disabled={!isAdmin}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                {t('currencySymbol')}
              </label>
              <input
                type="text"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                disabled={!isAdmin}
                className="w-24 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
              {t('theme')}
            </label>
            <select
              value={formData.theme}
              onChange={(e) => setFormData({ ...formData, theme: e.target.value as any })}
              disabled={!isAdmin}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="default">Default (Indigo)</option>
              <option value="forest">Forest (Green)</option>
              <option value="ocean">Ocean (Blue)</option>
              <option value="volcano">Volcano (Red)</option>
            </select>

          </div>
        </section>

        {/* Grading & Rules */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">
            {t('gradingRules')}
          </h3>
          <div className="bg-muted/50 p-5 rounded-xl border border-border space-y-5">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                {t('hoursRequired')}
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  value={formData.hoursForGrade}
                  onChange={(e) =>
                    setFormData({ ...formData, hoursForGrade: parseInt(e.target.value) || 0 })
                  }
                  disabled={!isAdmin}
                  className="w-24 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <p className="text-xs text-muted-foreground leading-tight">
                  Threshold to trigger grading eligibility alerts.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                {t('sessionDuration')}
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  step="0.5"
                  value={formData.sessionDuration}
                  onChange={(e) =>
                    setFormData({ ...formData, sessionDuration: parseFloat(e.target.value) || 0 })
                  }
                  disabled={!isAdmin}
                  className="w-24 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <span className="text-sm text-muted-foreground">Hours</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                {t('defaultSessionTime')}
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="time"
                  value={formData.defaultSessionTime}
                  onChange={(e) =>
                    setFormData({ ...formData, defaultSessionTime: e.target.value })
                  }
                  disabled={!isAdmin}
                  className="w-32 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Session Types */}
      <section className="space-y-4 pt-6 border-t border-border">
        <h3 className="text-lg font-semibold text-foreground">
          {t('sessionTypes')}
        </h3>
        <p className="text-sm text-muted-foreground mb-2">
          Define the categories of classes available in the schedule.
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          {formData.sessionTypes.map((type) => (
            <div
              key={type}
              className="bg-card border border-border text-foreground px-3 py-1.5 rounded-full text-sm flex items-center space-x-2 group shadow-sm"
            >
              <span>{type}</span>
              {isAdmin && (
                <button
                  onClick={() => removeSessionType(type)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
        {
          isAdmin && (
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder={t('addType')}
                value={newSessionType}
                onChange={(e) => setNewSessionType(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSessionType()}
                className="flex-1 max-w-md px-3 py-2 bg-card border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground transition-colors"
              />
              <button
                onClick={addSessionType}
                className="bg-card border border-border hover:bg-muted text-muted-foreground px-3 py-2 rounded-lg transition-colors shadow-sm"
              >
                <Plus size={20} />
              </button>
            </div>
          )
        }
      </section>
    </div>
  );
};

export default SettingsView;
