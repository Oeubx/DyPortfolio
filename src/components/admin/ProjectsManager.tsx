import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Layers,
  Power,
  ChevronUp,
  ChevronDown,
  Pin,
} from 'lucide-react';
import {
  AppStatus,
  DEFAULT_PROJECT_TAGS,
  MAX_PINNED_PROJECTS,
  PROJECT_BUILD_MODE_META,
  ProjectBuildMode,
  ProjectItem,
  ProjectOrigin,
} from '../../types';
import { dataService } from '../../lib/supabaseClient';
import { ConfirmModal } from '../common/ConfirmModal';
import { TagInputWithNLP } from './TagInputWithNLP';
import {
  normalizeProjectTags,
  validateOptionalUrl,
  validateRequiredText,
} from '../../lib/adminValidation';
import { suggestTagsFromText } from '../../lib/tagSuggester';
import type { AdminDirtyHandler } from './AdminModal';

interface ProjectsManagerProps {
  projects: ProjectItem[];
  onRefresh: () => Promise<void>;
  onDirtyStateChange?: (handler: AdminDirtyHandler) => void;
}

interface ProjectFormState {
  title: string;
  subtitle: string;
  description: string;
  iconUrl: string;
  appStatus: AppStatus;
  origin: ProjectOrigin;
  buildMode: ProjectBuildMode;
  role: string;
  clientOrContext: string;
  liveUrl: string;
  installUrl: string;
  demoVideoUrl: string;
  githubUrl: string;
  techStack: string;
  bullets: string;
  presetTags: string[];
  nlpTags: string[];
  isActive: boolean;
}

const emptyForm: ProjectFormState = {
  title: '',
  subtitle: '',
  description: '',
  iconUrl: '',
  appStatus: 'active',
  origin: 'personal',
  buildMode: 'manual',
  role: '',
  clientOrContext: '',
  liveUrl: '',
  installUrl: '',
  demoVideoUrl: '',
  githubUrl: '',
  techStack: '',
  bullets: '',
  presetTags: [],
  nlpTags: [],
  isActive: true,
};

const toCsv = (arr: string[]) => arr.join(', ');
const fromCsv = (str: string) =>
  str
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
const fromLines = (str: string) =>
  str
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

type ConfirmAction =
  | { type: 'delete'; project: ProjectItem }
  | { type: 'pin'; project: ProjectItem; nextPinned: boolean };

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({
  projects,
  onRefresh,
  onDirtyStateChange,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormState>(emptyForm);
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

  const pinnedCount = projects.filter((p) => p.isPinned).length;

  const nlpSourceText = useMemo(
    () =>
      [
        form.title,
        form.subtitle,
        form.description,
        form.role,
        form.clientOrContext,
        form.techStack,
        form.bullets,
      ]
        .filter(Boolean)
        .join(' '),
    [
      form.title,
      form.subtitle,
      form.description,
      form.role,
      form.clientOrContext,
      form.techStack,
      form.bullets,
    ]
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setStatusMessage(null);
    setShowForm(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    const presetMap = new Map<string, string>(
      DEFAULT_PROJECT_TAGS.map((tag) => [tag.toLowerCase(), tag])
    );
    const matchedPresets: string[] = [];
    const remainingTags: string[] = [];

    for (const rawTag of normalizeProjectTags(p.tags)) {
      const canonical = presetMap.get(rawTag.trim().toLowerCase());
      if (canonical) {
        if (!matchedPresets.includes(canonical)) matchedPresets.push(canonical);
      } else if (rawTag.trim()) {
        remainingTags.push(rawTag.trim());
      }
    }

    setForm({
      title: p.title,
      subtitle: p.subtitle,
      description: p.description || '',
      iconUrl: p.iconUrl || '',
      appStatus: p.appStatus ?? 'active',
      origin: p.origin ?? 'personal',
      buildMode: p.buildMode ?? 'manual',
      role: p.role || '',
      clientOrContext: p.clientOrContext || '',
      liveUrl: p.liveUrl || '',
      installUrl: p.installUrl || '',
      demoVideoUrl: p.demoVideoUrl || '',
      githubUrl: p.githubUrl || '',
      techStack: toCsv(p.techStack),
      bullets: p.bullets.join('\n'),
      presetTags: matchedPresets,
      nlpTags: remainingTags,
      isActive: p.isActive,
    });
    setError(null);
    setStatusMessage(null);
    setShowForm(true);
  };

  const togglePresetTag = (tag: string) => {
    setForm((prev) => {
      const exists = prev.presetTags.includes(tag);
      return {
        ...prev,
        presetTags: exists
          ? prev.presetTags.filter((t) => t !== tag)
          : [...prev.presetTags, tag],
      };
    });
  };

  const validateForm = (): string | null => {
    return (
      validateRequiredText(form.title, 'App Name') ||
      validateOptionalUrl(form.iconUrl, 'App Icon URL') ||
      validateOptionalUrl(form.liveUrl, 'Website URL') ||
      validateOptionalUrl(form.installUrl, 'Installation Link URL') ||
      validateOptionalUrl(form.demoVideoUrl, 'Demo Video URL') ||
      validateOptionalUrl(form.githubUrl, 'GitHub URL')
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setStatusMessage(null);

    let mergedTags = normalizeProjectTags([...form.presetTags, ...form.nlpTags]);
    if (mergedTags.length === 0) {
      mergedTags = normalizeProjectTags(
        suggestTagsFromText({ text: nlpSourceText, context: 'project' })
      );
    }

    const payload: Omit<ProjectItem, 'id'> = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      iconUrl: form.iconUrl.trim(),
      appStatus: form.appStatus,
      origin: form.origin,
      buildMode: form.buildMode,
      role: form.role.trim(),
      clientOrContext: form.clientOrContext.trim(),
      liveUrl: form.liveUrl.trim(),
      installUrl: form.installUrl.trim(),
      demoVideoUrl: form.demoVideoUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      techStack: normalizeProjectTags(fromCsv(form.techStack)),
      bullets: fromLines(form.bullets),
      tags: mergedTags,
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await dataService.updateProject(editingId, payload);
        setStatusMessage(`Updated project "${payload.title}".`);
      } else {
        await dataService.addProject(payload);
        setStatusMessage(`Created project "${payload.title}".`);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleVisible = async (p: ProjectItem) => {
    setError(null);
    setStatusMessage(null);
    try {
      await dataService.updateProject(p.id, { isActive: !p.isActive });
      setStatusMessage(
        `"${p.title}" is now ${!p.isActive ? 'visible on' : 'hidden from'} the portfolio.`
      );
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update visibility.');
    }
  };

  const handleToggleAppStatus = async (p: ProjectItem) => {
    setError(null);
    setStatusMessage(null);
    const nextStatus: AppStatus = (p.appStatus ?? 'active') === 'active' ? 'inactive' : 'active';
    try {
      await dataService.updateProject(p.id, { appStatus: nextStatus });
      setStatusMessage(`"${p.title}" marked as ${nextStatus}.`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update app status.');
    }
  };

  const requestTogglePin = (p: ProjectItem) => {
    setError(null);
    const nextPinned = !p.isPinned;
    if (nextPinned && pinnedCount >= MAX_PINNED_PROJECTS) {
      setError(
        `Maximum of ${MAX_PINNED_PROJECTS} pinned projects reached. Unpin another project first.`
      );
      return;
    }
    setPendingConfirm({ type: 'pin', project: p, nextPinned });
  };

  const executeConfirmedAction = async () => {
    if (!pendingConfirm) return;
    setConfirmBusy(true);
    setError(null);
    setStatusMessage(null);

    try {
      if (pendingConfirm.type === 'delete') {
        await dataService.deleteProject(pendingConfirm.project.id);
        if (editingId === pendingConfirm.project.id) {
          setShowForm(false);
          setEditingId(null);
          setForm(emptyForm);
        }
        setStatusMessage(`Deleted project "${pendingConfirm.project.title}".`);
        await onRefresh();
      } else {
        const res = await dataService.toggleProjectPin(
          pendingConfirm.project.id,
          pendingConfirm.nextPinned
        );
        if (!res.ok) {
          setError(res.reason || 'Failed to update pin state.');
        } else {
          setStatusMessage(
            `${pendingConfirm.nextPinned ? 'Pinned' : 'Unpinned'} "${pendingConfirm.project.title}".`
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
            <Layers className="w-4 h-4" />
            <span>
              Projects Manager ({projects.length}) • Pinned {pinnedCount}/{MAX_PINNED_PROJECTS}
            </span>
          </h4>
          <p className="text-xs text-fg-muted">
            Create, edit, tag with NLP, pin (up to {MAX_PINNED_PROJECTS}), toggle Active/Inactive status, or remove portfolio projects in Supabase.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (showForm ? setShowForm(false) : openCreate())}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm ? 'Cancel' : 'Add Project'}</span>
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
            {editingId ? 'Edit Project' : 'New Project'}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">App Name *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Subtitle</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            {!form.presetTags.some((t) => t.trim().toLowerCase() === 'agent skills') && (
              <div>
                <label className="block text-fg-secondary font-semibold mb-1">App Status</label>
                <select
                  value={form.appStatus}
                  onChange={(e) => setForm({ ...form, appStatus: e.target.value as AppStatus })}
                  className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive (Website disabled)</option>
                </select>
              </div>
            )}
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Origin</label>
              <select
                value={form.origin}
                onChange={(e) => {
                  const nextOrigin = e.target.value as ProjectOrigin;
                  setForm((prev) => ({
                    ...prev,
                    origin: nextOrigin,
                    role:
                      nextOrigin === 'co_developer' && !prev.role.trim()
                        ? 'Co-developer'
                        : prev.role,
                  }));
                }}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                <option value="personal">Personally Made</option>
                <option value="commissioned">Commissioned</option>
                <option value="co_developer">Co-developer</option>
              </select>
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Build Mode</label>
              <select
                value={form.buildMode}
                onChange={(e) =>
                  setForm({ ...form, buildMode: e.target.value as ProjectBuildMode })
                }
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                <option value="manual">Manual</option>
                <option value="ai_assisted">AI-Assisted</option>
              </select>
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">
                Role / Enlistment (Optional)
              </label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. Co-developer, Frontend Lead, Backend Architect"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Client / Context</label>
              <input
                type="text"
                value={form.clientOrContext}
                onChange={(e) => setForm({ ...form, clientOrContext: e.target.value })}
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">App Icon URL</label>
              <input
                type="url"
                value={form.iconUrl}
                onChange={(e) => setForm({ ...form, iconUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Website URL</label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Installation Link URL</label>
              <input
                type="url"
                value={form.installUrl}
                onChange={(e) => setForm({ ...form, installUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Demo Video URL</label>
              <input
                type="url"
                value={form.demoVideoUrl}
                onChange={(e) => setForm({ ...form, demoVideoUrl: e.target.value })}
                placeholder="YouTube, Vimeo, Loom, or .mp4 URL"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">GitHub URL</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">Tech Stack (comma-separated)</label>
              <input
                type="text"
                value={form.techStack}
                onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                placeholder="React, TypeScript, Supabase"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-fg-secondary font-semibold mb-1.5">
              Project Deliverable Categories (displayed as filter pills)
            </label>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_PROJECT_TAGS.map((tag) => {
                const selected = form.presetTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => togglePresetTag(tag)}
                    aria-pressed={selected}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                      selected
                        ? 'border-accent-bg bg-accent-bg text-accent-fg'
                        : 'border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:border-border-strong'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <TagInputWithNLP
            label="Additional Tags (NLP Auto-Suggested — Editable)"
            tags={form.nlpTags}
            onChange={(next) => setForm((prev) => ({ ...prev, nlpTags: next }))}
            sourceText={nlpSourceText}
            context="project"
            autoPopulate={!editingId}
          />

          <div>
            <label className="block text-fg-secondary font-semibold mb-1">App Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
            />
          </div>

          <div>
            <label className="block text-fg-secondary font-semibold mb-1">Highlights / Bullets (one per line)</label>
            <textarea
              rows={3}
              value={form.bullets}
              onChange={(e) => setForm({ ...form, bullets: e.target.value })}
              className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-fg-secondary">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <span>Visible on portfolio</span>
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-accent-bg text-accent-fg font-semibold hover:bg-accent-hover transition disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {projects.map((p, index) => {
          const isInactiveApp = (p.appStatus ?? 'active') === 'inactive';
          const isAgentSkill = p.tags.some(
            (t) => t.trim().toLowerCase() === 'agent skills'
          );
          return (
            <div
              key={p.id}
              className="p-3.5 rounded-xl border border-border-default bg-bg-primary flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-fg-primary">{p.title}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold border border-border-default bg-bg-surface text-fg-secondary">
                    {PROJECT_BUILD_MODE_META[p.buildMode ?? 'manual'].label}
                  </span>
                  {p.role && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold border border-border-default bg-bg-surface text-fg-secondary">
                      {p.role}
                    </span>
                  )}
                  {p.isPinned && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase border border-accent-bg text-fg-primary">
                      Pinned
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase border border-border-default bg-bg-surface text-fg-secondary">
                    {isInactiveApp ? 'Inactive' : 'Active'}
                  </span>
                  {!p.isActive && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase border border-dashed border-border-default text-fg-muted">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-fg-muted truncate mt-0.5">{p.description || p.subtitle}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={async () => {
                    const ids = projects.map((item) => item.id);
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
                  disabled={index === projects.length - 1}
                  onClick={async () => {
                    const ids = projects.map((item) => item.id);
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
                  onClick={() => requestTogglePin(p)}
                  className={`p-1.5 rounded-lg border transition ${
                    p.isPinned
                      ? 'border-accent-bg bg-accent-bg text-accent-fg'
                      : 'border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface'
                  }`}
                  title={p.isPinned ? 'Unpin project' : 'Pin project'}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                {!isAgentSkill && (
                  <button
                    type="button"
                    onClick={() => handleToggleAppStatus(p)}
                    className="p-1.5 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                    title={`Switch app status to ${isInactiveApp ? 'Active' : 'Inactive'}`}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleVisible(p)}
                  className="p-1.5 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                  title={p.isActive ? 'Hide from portfolio' : 'Show on portfolio'}
                >
                  {p.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="p-1.5 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                  title="Edit project"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingConfirm({ type: 'delete', project: p })}
                  className="p-1.5 rounded-lg border border-border-default text-fg-muted hover:text-status-error transition"
                  title="Delete project"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        isOpen={pendingConfirm !== null}
        title={
          pendingConfirm?.type === 'delete'
            ? `Delete "${pendingConfirm.project.title}"?`
            : pendingConfirm?.nextPinned
            ? `Pin "${pendingConfirm.project.title}"?`
            : `Unpin "${pendingConfirm?.project.title}"?`
        }
        description={
          pendingConfirm?.type === 'delete'
            ? 'This will permanently delete the project from Supabase. This action cannot be undone.'
            : pendingConfirm?.nextPinned
            ? 'Pinned projects are highlighted at the top of the Featured Projects section.'
            : 'This project will return to standard ordering in Featured Projects.'
        }
        confirmLabel={
          pendingConfirm?.type === 'delete'
            ? 'Delete Permanently'
            : pendingConfirm?.nextPinned
            ? 'Pin Project'
            : 'Unpin Project'
        }
        variant={pendingConfirm?.type === 'delete' ? 'danger' : 'default'}
        isLoading={confirmBusy}
        onConfirm={executeConfirmedAction}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
};
