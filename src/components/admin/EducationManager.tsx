import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  Plus,
  School,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  EDUCATION_LEVEL_META,
  EducationItem,
  EducationLevel,
} from '../../types';
import { dataService } from '../../lib/supabaseClient';
import {
  validateAvatarFile,
  validateOptionalUrl,
  validateRequiredText,
} from '../../lib/adminValidation';
import { ConfirmModal } from '../common/ConfirmModal';
import type { AdminDirtyHandler } from './AdminModal';

interface EducationManagerProps {
  education: EducationItem[];
  onRefresh: () => Promise<void>;
  onDirtyStateChange?: (handler: AdminDirtyHandler) => void;
}

const emptyForm = {
  level: 'tertiary' as EducationLevel,
  institution: '',
  degree: '',
  location: '',
  locationUrl: '',
  schoolIconUrl: '',
  startDate: '',
  endDate: '',
  bullets: '',
  isActive: true,
};

const LEVEL_OPTIONS: EducationLevel[] = ['elementary', 'jhs', 'shs', 'tertiary'];

export const EducationManager: React.FC<EducationManagerProps> = ({
  education,
  onRefresh,
  onDirtyStateChange,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingIcon, setIsUploadingIcon] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EducationItem | null>(null);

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

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setStatusMessage(null);
    setShowForm(true);
  };

  const openEditForm = (item: EducationItem) => {
    setEditingId(item.id);
    setForm({
      level: item.level ?? 'tertiary',
      institution: item.institution,
      degree: item.degree,
      location: item.location || '',
      locationUrl: item.locationUrl || '',
      schoolIconUrl: item.schoolIconUrl || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      bullets: item.bullets.join('\n'),
      isActive: item.isActive,
    });
    setError(null);
    setStatusMessage(null);
    setShowForm(true);
  };

  const handleSchoolIconFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    e.target.value = '';
    if (!file) return;

    const fileErr = validateAvatarFile(file);
    if (fileErr) {
      setError(fileErr.replace('Avatar', 'School icon'));
      return;
    }

    setIsUploadingIcon(true);
    setError(null);
    try {
      const publicUrl = await dataService.uploadSchoolIcon(file);
      setForm((prev) => ({ ...prev, schoolIconUrl: publicUrl }));
      setStatusMessage('School icon uploaded. Click Save Changes to persist.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload school icon.');
    } finally {
      setIsUploadingIcon(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr =
      validateRequiredText(form.institution, 'School / Institution') ||
      validateRequiredText(form.degree, 'Degree / Program / Strand') ||
      validateOptionalUrl(form.locationUrl, 'Google Maps Link URL') ||
      validateOptionalUrl(form.schoolIconUrl, 'School Icon URL');
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setStatusMessage(null);

    const payload: Omit<EducationItem, 'id'> = {
      level: form.level,
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      location: form.location.trim(),
      locationUrl: form.locationUrl.trim() || undefined,
      schoolIconUrl: form.schoolIconUrl.trim() || undefined,
      startDate: form.startDate.trim(),
      endDate: form.endDate.trim(),
      bullets: form.bullets
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      tags: [],
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await dataService.updateEducation(editingId, payload);
        setStatusMessage(`Updated "${payload.degree}".`);
      } else {
        await dataService.addEducation(payload);
        setStatusMessage(`Added "${payload.degree}".`);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save education entry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleVisible = async (item: EducationItem) => {
    setError(null);
    setStatusMessage(null);
    try {
      await dataService.toggleEducationVisibility(item.id, !item.isActive);
      setStatusMessage(
        `${!item.isActive ? 'Shown' : 'Hidden'} "${item.degree}".`
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update visibility.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    setStatusMessage(null);
    try {
      await dataService.deleteEducation(deleteTarget.id);
      setStatusMessage(`Deleted "${deleteTarget.degree}".`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete entry.');
    }
  };

  const sortedEducation = [...education].sort((a, b) => {
    const orderA = a.level ? EDUCATION_LEVEL_META[a.level].order : 99;
    const orderB = b.level ? EDUCATION_LEVEL_META[b.level].order : 99;
    return orderA - orderB;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-default">
        <div>
          <h4 className="font-bold text-sm text-fg-primary flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            <span>Education Manager ({education.length})</span>
          </h4>
          <p className="text-xs text-fg-muted">
            Add or edit Elementary, Junior High (with 2-year strand/track), Senior High (SHS), and Tertiary/College records shown in About Me.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showForm ? setShowForm(false) : openNewForm())}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
        >
          {showForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showForm ? 'Cancel' : 'Add Education'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-status-error/40 bg-status-error/10 text-xs text-status-error">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="p-3 rounded-lg border border-border-strong bg-bg-surface text-xs text-fg-primary flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-5 rounded-xl border border-border-strong bg-bg-surface/40 space-y-4 text-xs"
        >
          <div className="font-bold text-sm text-fg-primary">
            {editingId ? 'Edit Education Entry' : 'New Education Entry'}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                Education Level *
              </label>
              <select
                value={form.level}
                onChange={(e) =>
                  setForm({ ...form, level: e.target.value as EducationLevel })
                }
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary"
              >
                {LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {EDUCATION_LEVEL_META[lvl].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                School / Institution *
              </label>
              <input
                type="text"
                required
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                placeholder="e.g. Technological University of the Philippines"
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-fg-secondary mb-1">
                Degree / Course / Strand / Track *
              </label>
              <input
                type="text"
                required
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                placeholder={EDUCATION_LEVEL_META[form.level].degreePlaceholder}
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                Location / Address (Optional)
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Don Fabian, Quezon City, Metro Manila"
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                Google Maps Link (Optional — defaults to Maps search for address)
              </label>
              <input
                type="url"
                value={form.locationUrl}
                onChange={(e) => setForm({ ...form, locationUrl: e.target.value })}
                placeholder="https://maps.app.goo.gl/... or https://www.google.com/maps/..."
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-fg-secondary mb-1">
                School Icon / Logo (Optional — defaults to School icon)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <div className="w-9 h-9 rounded-lg border border-border-default bg-bg-primary flex items-center justify-center overflow-hidden shrink-0">
                  {form.schoolIconUrl.trim() ? (
                    <img
                      src={form.schoolIconUrl.trim()}
                      alt="School icon preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <School className="w-4 h-4 text-fg-muted" />
                  )}
                </div>
                <input
                  type="url"
                  value={form.schoolIconUrl}
                  onChange={(e) => setForm({ ...form, schoolIconUrl: e.target.value })}
                  placeholder="Paste image URL or upload PNG/JPEG/WebP (≤ 2 MB)"
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary font-semibold hover:bg-bg-surface cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingIcon ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={isUploadingIcon}
                    onChange={handleSchoolIconFileChange}
                    className="hidden"
                  />
                </label>
                {form.schoolIconUrl.trim() && (
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, schoolIconUrl: '' }))}
                    className="px-2.5 py-2 rounded-lg border border-border-default text-fg-muted hover:text-status-error transition"
                    title="Clear school icon"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-fg-secondary mb-1">
                  Start Year / Date
                </label>
                <input
                  type="text"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  placeholder="e.g. 2022"
                  className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                />
              </div>
              <div>
                <label className="block font-semibold text-fg-secondary mb-1">
                  End Year / Expected
                </label>
                <input
                  type="text"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  placeholder="e.g. 2026 or Present"
                  className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-fg-secondary mb-1">
              Honors, Specialization, or Additional Details (one per line)
            </label>
            <textarea
              rows={3}
              value={form.bullets}
              onChange={(e) => setForm({ ...form, bullets: e.target.value })}
              placeholder="e.g. 2-Year ICT / Programming Strand&#10;With High Honors"
              className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-fg-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <span>Visible on About Me</span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-accent-bg text-accent-fg font-semibold hover:bg-accent-hover transition disabled:opacity-50"
            >
              {isSubmitting
                ? 'Saving...'
                : editingId
                ? 'Save Changes'
                : 'Add Education'}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-2.5">
        {sortedEducation.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-border-default text-center text-xs text-fg-muted">
            No education entries yet. Click "Add Education" to add your academic background.
          </div>
        ) : (
          sortedEducation.map((item) => {
            const levelMeta = item.level ? EDUCATION_LEVEL_META[item.level] : null;
            return (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-border-default bg-bg-primary flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {levelMeta && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-border-default bg-bg-surface text-fg-primary">
                        {levelMeta.shortLabel}
                      </span>
                    )}
                    <span className="font-bold text-sm text-fg-primary truncate">
                      {item.degree}
                    </span>
                    {!item.isActive && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-bg-surface text-fg-muted">
                        Hidden
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-fg-secondary">
                    {item.institution}
                    {(item.startDate || item.endDate) && (
                      <span className="text-fg-muted">
                        {' '}
                        • {item.startDate || '?'} – {item.endDate || 'Present'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleVisible(item)}
                    className="p-2 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                    title={item.isActive ? 'Hide from About Me' : 'Show on About Me'}
                  >
                    {item.isActive ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="p-2 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 rounded-lg border border-border-default text-status-error hover:bg-status-error/10 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete education entry?"
        description={`Are you sure you want to delete "${deleteTarget?.degree}" at ${deleteTarget?.institution}?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
