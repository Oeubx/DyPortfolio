import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Heart,
  Plus,
  Trash2,
} from 'lucide-react';
import { PersonalDetailItem } from '../../types';
import { dataService } from '../../lib/supabaseClient';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  hasDuplicateName,
  validateOptionalUrl,
  validateRequiredText,
} from '../../lib/adminValidation';
import type { AdminDirtyHandler } from './AdminModal';

interface PersonalDetailsManagerProps {
  details: PersonalDetailItem[];
  onRefresh: () => Promise<void>;
  onDirtyStateChange?: (handler: AdminDirtyHandler) => void;
}

export const PersonalDetailsManager: React.FC<PersonalDetailsManagerProps> = ({
  details,
  onRefresh,
  onDirtyStateChange,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<'hobby' | 'interest' | 'custom'>('hobby');
  const [label, setLabel] = useState('');
  const [proficiency, setProficiency] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PersonalDetailItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    onDirtyStateChange?.({
      isDirty: showForm,
      onDiscard: () => {
        setEditingId(null);
        setCategory('hobby');
        setLabel('');
        setProficiency('');
        setLinkUrl('');
        setShowForm(false);
        setError(null);
      },
    });
  }, [showForm, onDirtyStateChange]);

  useEffect(() => {
    return () => {
      onDirtyStateChange?.({ isDirty: false });
    };
  }, [onDirtyStateChange]);

  const hobbies = details.filter((d) => d.category !== 'language');

  const resetForm = () => {
    setEditingId(null);
    setCategory('hobby');
    setLabel('');
    setProficiency('');
    setLinkUrl('');
    setShowForm(false);
  };

  const openEdit = (item: PersonalDetailItem) => {
    setError(null);
    setStatusMessage(null);
    setEditingId(item.id);
    setCategory(
      item.category === 'interest' || item.category === 'custom' ? item.category : 'hobby'
    );
    setLabel(item.label);
    setProficiency(item.proficiency || '');
    setLinkUrl(item.linkUrl || '');
    setShowForm(true);
  };

  const handleToggle = async (id: string, current: boolean) => {
    await dataService.togglePersonalDetailVisibility(id, !current);
    await onRefresh();
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    setError(null);
    setStatusMessage(null);
    try {
      await dataService.deletePersonalDetail(pendingDelete.id);
      if (editingId === pendingDelete.id) resetForm();
      setStatusMessage(`Deleted "${pendingDelete.label}".`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete item.');
    } finally {
      setDeleteBusy(false);
      setPendingDelete(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= hobbies.length) return;
    const ids = hobbies.map((h) => h.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await dataService.reorderTableItems('personal_details', ids);
    await onRefresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const labelErr =
      validateRequiredText(label, 'Label / Name') ||
      validateOptionalUrl(linkUrl, 'Organization / Profile Link URL');
    if (labelErr) {
      setError(labelErr);
      return;
    }

    const currentEditing = hobbies.find((h) => h.id === editingId);
    if (
      hasDuplicateName(
        label,
        hobbies.map((h) => h.label),
        currentEditing?.label
      )
    ) {
      setError(`"${label.trim()}" already exists in your personal details.`);
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        await dataService.updatePersonalDetail(editingId, {
          category,
          label: label.trim(),
          proficiency: proficiency.trim() || undefined,
          linkUrl: linkUrl.trim() || undefined,
        });
        setStatusMessage(`Updated "${label.trim()}".`);
      } else {
        await dataService.addPersonalDetail({
          category,
          label: label.trim(),
          proficiency: proficiency.trim() || undefined,
          linkUrl: linkUrl.trim() || undefined,
          isVisible: true,
        });
        setStatusMessage(`Added "${label.trim()}".`);
      }

      resetForm();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save item.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-border-default">
        <div>
          <h4 className="font-bold text-sm text-fg-primary">
            Hobbies & Personal Highlights
          </h4>
          <p className="text-xs text-fg-muted">
            Add, edit, reorder, or hide hobbies, interests, and personal highlights. (Spoken languages are managed under Profile → Languages & Skills.)
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setStatusMessage(null);
            if (showForm && !editingId) {
              resetForm();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm && !editingId ? 'Cancel' : 'Add Detail'}</span>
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

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-4 rounded-xl border border-border-default bg-bg-surface space-y-3"
        >
          <div className="flex items-center justify-between mb-1">
            <div className="font-bold text-xs uppercase tracking-wider text-fg-primary">
              {editingId ? 'Edit Personal Detail' : 'New Personal Detail Entry'}
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-fg-muted hover:text-fg-primary transition"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'hobby' | 'interest' | 'custom')}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                <option value="hobby">Hobby / Interest</option>
                <option value="interest">Volunteering / Affiliation</option>
                <option value="custom">Custom Highlight</option>
              </select>
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">
                Label / Name *
              </label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Sound Engineering, Chess"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">
                Detail / Note
              </label>
              <input
                type="text"
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
                placeholder="e.g. Audio mixing, Assistant Admin"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-fg-secondary font-semibold mb-1">
                Organization / Profile Link URL (Optional — shown for Volunteering, Affiliations &amp; Highlights)
              </label>
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://facebook.com/... or https://org-website.com"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-accent-bg text-accent-fg font-semibold text-xs hover:bg-accent-hover transition disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Save Detail'}
            </button>
          </div>
        </form>
      )}

      {/* Hobbies & Interests Stack */}
      <div>
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-fg-muted mb-2">
          <Heart className="w-3.5 h-3.5" />
          <span>Hobbies, Interests & Highlights ({hobbies.length})</span>
        </div>
        <div className="space-y-1.5">
          {hobbies.map((item, index) => (
            <div
              key={item.id}
              className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 text-xs ${
                item.isVisible
                  ? 'border-border-default bg-bg-primary'
                  : 'border-dashed border-border-strong opacity-60'
              }`}
            >
              <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-fg-primary">{item.label}</span>
                {item.proficiency && (
                  <span className="text-fg-muted text-[11px]">— {item.proficiency}</span>
                )}
                {item.linkUrl && (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={item.linkUrl}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-border-default text-[10px] font-medium text-fg-secondary hover:text-fg-primary transition"
                  >
                    <ExternalLink className="w-2.5 h-2.5" />
                    <span>Link</span>
                  </a>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                  className="p-1 rounded text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                  title="Move up"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === hobbies.length - 1}
                  onClick={() => handleMove(index, 1)}
                  className="p-1 rounded text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                  title="Move down"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="p-1 rounded text-fg-muted hover:text-fg-primary transition"
                  title="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(item.id, item.isVisible)}
                  className="p-1 rounded text-fg-muted hover:text-fg-primary transition"
                  title={item.isVisible ? 'Hide' : 'Show'}
                >
                  {item.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(item)}
                  className="p-1 rounded text-fg-muted hover:text-status-error transition"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        isOpen={pendingDelete !== null}
        title={pendingDelete ? `Delete "${pendingDelete.label}"?` : 'Delete item?'}
        description="This personal detail will be permanently removed from Supabase."
        confirmLabel="Delete Permanently"
        variant="danger"
        isLoading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
