import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  Edit3,
  Eye,
  EyeOff,
  Pin,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  EMPLOYMENT_TYPE_OPTIONS,
  ExperienceItem,
  MAX_PINNED_EXPERIENCES,
} from '../../types';
import { dataService } from '../../lib/supabaseClient';
import { ConfirmModal } from '../common/ConfirmModal';
import { TagInputWithNLP } from './TagInputWithNLP';
import { normalizeTags, validateRequiredText } from '../../lib/adminValidation';
import { suggestTagsFromText } from '../../lib/tagSuggester';
import type { AdminDirtyHandler } from './AdminModal';

interface ExperiencesManagerProps {
  experiences: ExperienceItem[];
  onRefresh: () => Promise<void>;
  onDirtyStateChange?: (handler: AdminDirtyHandler) => void;
}

interface ExperienceFormState {
  title: string;
  company: string;
  location: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bullets: string;
  tags: string[];
  isActive: boolean;
}

const emptyForm: ExperienceFormState = {
  title: '',
  company: '',
  location: '',
  employmentType: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  bullets: '',
  tags: [],
  isActive: true,
};

type ConfirmAction =
  | { type: 'delete'; exp: ExperienceItem }
  | { type: 'pin'; exp: ExperienceItem; nextPinned: boolean };

export const ExperiencesManager: React.FC<ExperiencesManagerProps> = ({
  experiences,
  onRefresh,
  onDirtyStateChange,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ExperienceFormState>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<ConfirmAction | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    onDirtyStateChange?.({
      isDirty: showForm,
      onDiscard: () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
        setError(null);
      },
    });
  }, [showForm, onDirtyStateChange]);

  useEffect(() => {
    return () => {
      onDirtyStateChange?.({ isDirty: false });
    };
  }, [onDirtyStateChange]);

  const pinnedCount = experiences.filter((e) => e.isPinned).length;

  const nlpSourceText = useMemo(
    () =>
      [form.title, form.company, form.location, form.employmentType, form.bullets]
        .filter(Boolean)
        .join(' '),
    [form.title, form.company, form.location, form.employmentType, form.bullets]
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setStatusMessage(null);
    setShowForm(true);
  };

  const openEdit = (exp: ExperienceItem) => {
    setEditingId(exp.id);
    setForm({
      title: exp.title,
      company: exp.company,
      location: exp.location,
      employmentType: exp.employmentType || '',
      startDate: exp.startDate,
      endDate: exp.endDate,
      isCurrent: exp.isCurrent,
      bullets: exp.bullets.join('\n'),
      tags: exp.tags || [],
      isActive: exp.isActive,
    });
    setError(null);
    setStatusMessage(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const titleError = validateRequiredText(form.title, 'Role / Title');
    if (titleError) {
      setError(titleError);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setStatusMessage(null);

    let finalTags = normalizeTags(form.tags);
    if (finalTags.length === 0) {
      finalTags = suggestTagsFromText({ text: nlpSourceText, context: 'experience' });
    }

    const payload: Omit<ExperienceItem, 'id'> = {
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim(),
      employmentType: form.employmentType.trim(),
      startDate: form.startDate.trim(),
      endDate: form.isCurrent ? 'Present' : form.endDate.trim(),
      isCurrent: form.isCurrent,
      bullets: form.bullets
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tags: finalTags,
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await dataService.updateExperience(editingId, payload);
        setStatusMessage(`Updated experience "${payload.title}".`);
      } else {
        await dataService.addExperience(payload);
        setStatusMessage(`Created experience "${payload.title}".`);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save experience.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const requestTogglePin = (exp: ExperienceItem) => {
    setError(null);
    const nextPinned = !exp.isPinned;
    if (nextPinned && pinnedCount >= MAX_PINNED_EXPERIENCES) {
      setError(
        `Maximum of ${MAX_PINNED_EXPERIENCES} pinned experiences reached. Unpin another item first.`
      );
      return;
    }
    setPendingConfirm({ type: 'pin', exp, nextPinned });
  };

  const handleToggleVisible = async (exp: ExperienceItem) => {
    setError(null);
    setStatusMessage(null);
    try {
      await dataService.updateExperience(exp.id, { isActive: !exp.isActive });
      setStatusMessage(
        `"${exp.title}" is now ${!exp.isActive ? 'visible on' : 'hidden from'} the portfolio.`
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle visibility.');
    }
  };

  const executeConfirmedAction = async () => {
    if (!pendingConfirm) return;
    setConfirmBusy(true);
    setError(null);
    setStatusMessage(null);

    try {
      if (pendingConfirm.type === 'delete') {
        await dataService.deleteExperience(pendingConfirm.exp.id);
        if (editingId === pendingConfirm.exp.id) {
          setShowForm(false);
          setEditingId(null);
          setForm(emptyForm);
        }
        setStatusMessage(`Deleted experience "${pendingConfirm.exp.title}".`);
        await onRefresh();
      } else {
        const res = await dataService.toggleExperiencePin(
          pendingConfirm.exp.id,
          pendingConfirm.nextPinned
        );
        if (!res.ok) {
          setError(res.reason || 'Failed to update pin state.');
        } else {
          setStatusMessage(
            `${pendingConfirm.nextPinned ? 'Pinned' : 'Unpinned'} "${pendingConfirm.exp.title}".`
          );
          await onRefresh();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setConfirmBusy(false);
      setPendingConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-default">
        <div>
          <h4 className="font-bold text-sm text-fg-primary flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            <span>
              Experiences ({experiences.length}) • Pinned {pinnedCount}/{MAX_PINNED_EXPERIENCES}
            </span>
          </h4>
          <p className="text-xs text-fg-muted">
            Add, edit, set employment type, pin (up to {MAX_PINNED_EXPERIENCES}), hide, or remove career experiences in Supabase.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (showForm ? setShowForm(false) : openCreate())}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm ? 'Cancel' : 'Add Experience'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-status-error/40 bg-status-error/10 text-xs text-status-error">
          {error}
        </div>
      )}
      {statusMessage && (
        <div className="p-3 rounded-lg border border-border-default bg-bg-surface text-xs text-fg-primary font-medium">
          {statusMessage}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-4 rounded-xl border border-border-default bg-bg-surface space-y-3 text-xs"
        >
          <div className="font-bold uppercase tracking-wider text-fg-primary">
            {editingId ? 'Edit Experience' : 'New Experience'}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Role / Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Company / Organization</label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Employment Type</label>
              <select
                value={form.employmentType}
                onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                <option value="">Not specified</option>
                {EMPLOYMENT_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Start Date</label>
              <input
                type="text"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                placeholder="2023"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">End Date</label>
              <input
                type="text"
                disabled={form.isCurrent}
                value={form.isCurrent ? 'Present' : form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                placeholder="2025 or Present"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary disabled:opacity-60"
              />
            </div>
          </div>

          <TagInputWithNLP
            tags={form.tags}
            onChange={(next) => setForm((prev) => ({ ...prev, tags: next }))}
            sourceText={nlpSourceText}
            context="experience"
            autoPopulate={!editingId}
          />

          <div>
            <label className="block text-fg-secondary font-semibold mb-1">Achievement Bullets (one per line)</label>
            <textarea
              rows={3}
              value={form.bullets}
              onChange={(e) => setForm({ ...form, bullets: e.target.value })}
              className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 text-fg-secondary">
                <input
                  type="checkbox"
                  checked={form.isCurrent}
                  onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })}
                />
                <span>Current Role</span>
              </label>
              <label className="inline-flex items-center gap-2 text-fg-secondary">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Visible on portfolio</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-accent-bg text-accent-fg font-semibold hover:bg-accent-hover transition disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Experience'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {experiences.map((exp, index) => (
          <div
            key={exp.id}
            className="p-3.5 rounded-xl border border-border-default bg-bg-primary flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-fg-primary">{exp.title}</span>
                {exp.employmentType && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase border border-border-default bg-bg-surface text-fg-secondary">
                    {exp.employmentType}
                  </span>
                )}
                {exp.isPinned && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase border border-accent-bg text-fg-primary">
                    Pinned
                  </span>
                )}
                {!exp.isActive && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase border border-dashed border-border-default text-fg-muted">
                    Hidden
                  </span>
                )}
              </div>
              <p className="text-fg-muted truncate mt-0.5">
                {exp.company} • {exp.startDate} — {exp.endDate}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={index === 0}
                onClick={async () => {
                  const ids = experiences.map((item) => item.id);
                  [ids[index], ids[index - 1]] = [ids[index - 1], ids[index]];
                  await dataService.reorderTableItems('resume_items', ids);
                  await onRefresh();
                }}
                className="p-1.5 rounded-lg border border-border-default text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                title="Move up"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={index === experiences.length - 1}
                onClick={async () => {
                  const ids = experiences.map((item) => item.id);
                  [ids[index], ids[index + 1]] = [ids[index + 1], ids[index]];
                  await dataService.reorderTableItems('resume_items', ids);
                  await onRefresh();
                }}
                className="p-1.5 rounded-lg border border-border-default text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                title="Move down"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => requestTogglePin(exp)}
                className={`p-1.5 rounded-lg border transition ${
                  exp.isPinned
                    ? 'border-accent-bg bg-accent-bg text-accent-fg'
                    : 'border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface'
                }`}
                title={exp.isPinned ? 'Unpin experience' : 'Pin experience'}
              >
                <Pin className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleToggleVisible(exp)}
                className="p-1.5 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                title={exp.isActive ? 'Hide from portfolio' : 'Show on portfolio'}
              >
                {exp.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => openEdit(exp)}
                className="p-1.5 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                title="Edit experience"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPendingConfirm({ type: 'delete', exp })}
                className="p-1.5 rounded-lg border border-border-default text-fg-muted hover:text-status-error transition"
                title="Delete experience"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        isOpen={pendingConfirm !== null}
        title={
          pendingConfirm?.type === 'delete'
            ? `Delete "${pendingConfirm.exp.title}"?`
            : pendingConfirm?.nextPinned
            ? `Pin "${pendingConfirm.exp.title}"?`
            : `Unpin "${pendingConfirm?.exp.title}"?`
        }
        description={
          pendingConfirm?.type === 'delete'
            ? 'This will permanently remove this experience entry from Supabase. This cannot be undone.'
            : pendingConfirm?.nextPinned
            ? 'Pinned roles are spotlighted at the top of the Experiences section.'
            : 'This role will move back to the standard career timeline.'
        }
        confirmLabel={
          pendingConfirm?.type === 'delete'
            ? 'Delete Permanently'
            : pendingConfirm?.nextPinned
            ? 'Pin Experience'
            : 'Unpin Experience'
        }
        variant={pendingConfirm?.type === 'delete' ? 'danger' : 'default'}
        isLoading={confirmBusy}
        onConfirm={executeConfirmedAction}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
};
