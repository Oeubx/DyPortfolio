import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Edit3,
  Eye,
  EyeOff,
  Languages,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  LanguageItem,
  LanguageTrack,
  PROFICIENCY_TIER_META,
  ProficiencyTier,
  SkillItem,
} from '../../types';
import { dataService } from '../../lib/supabaseClient';
import { ConfirmModal } from '../common/ConfirmModal';
import { TagInputWithNLP } from './TagInputWithNLP';
import {
  hasDuplicateName,
  normalizeTags,
  validateRequiredText,
} from '../../lib/adminValidation';
import { suggestTagsFromText } from '../../lib/tagSuggester';
import type { AdminDirtyHandler } from './AdminModal';

interface LanguagesSkillsManagerProps {
  languages: LanguageItem[];
  skillItems: SkillItem[];
  onRefresh: () => Promise<void>;
  onDirtyStateChange?: (handler: AdminDirtyHandler) => void;
}

const TIER_OPTIONS: ProficiencyTier[] = ['proficient', 'sufficient', 'introductory'];

type DeleteTarget =
  | { kind: 'language'; item: LanguageItem }
  | { kind: 'skill'; item: SkillItem };

export const LanguagesSkillsManager: React.FC<LanguagesSkillsManagerProps> = ({
  languages,
  skillItems,
  onRefresh,
  onDirtyStateChange,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DeleteTarget | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Add / Edit Language form state
  const [showLangForm, setShowLangForm] = useState(false);
  const [editingLangId, setEditingLangId] = useState<string | null>(null);
  const [langTrack, setLangTrack] = useState<LanguageTrack>('tech');
  const [langName, setLangName] = useState('');
  const [langTier, setLangTier] = useState<ProficiencyTier>('sufficient');
  const [langDuration, setLangDuration] = useState('');
  const [langNote, setLangNote] = useState('');
  const [langTags, setLangTags] = useState<string[]>([]);

  // Add / Edit Skill form state
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('Operations & Productivity');
  const [skillTier, setSkillTier] = useState<ProficiencyTier>('sufficient');
  const [skillDuration, setSkillDuration] = useState('');
  const [skillNote, setSkillNote] = useState('');
  const [skillTags, setSkillTags] = useState<string[]>([]);

  useEffect(() => {
    onDirtyStateChange?.({
      isDirty: showLangForm || showSkillForm,
      onDiscard: () => {
        setShowLangForm(false);
        setEditingLangId(null);
        setShowSkillForm(false);
        setEditingSkillId(null);
        setError(null);
      },
    });
  }, [showLangForm, showSkillForm, onDirtyStateChange]);

  useEffect(() => {
    return () => {
      onDirtyStateChange?.({ isDirty: false });
    };
  }, [onDirtyStateChange]);

  const langSourceText = useMemo(
    () => [langName, langTrack === 'spoken' ? 'spoken communication' : 'programming developer', langNote].filter(Boolean).join(' '),
    [langName, langTrack, langNote]
  );

  const skillSourceText = useMemo(
    () => [skillName, skillCategory, skillNote].filter(Boolean).join(' '),
    [skillName, skillCategory, skillNote]
  );

  const resetLangForm = () => {
    setEditingLangId(null);
    setLangTrack('tech');
    setLangName('');
    setLangTier('sufficient');
    setLangDuration('');
    setLangNote('');
    setLangTags([]);
    setShowLangForm(false);
  };

  const openEditLang = (lang: LanguageItem) => {
    setEditingLangId(lang.id);
    setLangTrack(lang.track);
    setLangName(lang.name);
    setLangTier(lang.tier);
    setLangDuration(lang.experienceDuration || '');
    setLangNote(lang.note || '');
    setLangTags(lang.tags || []);
    setError(null);
    setStatusMessage(null);
    setShowLangForm(true);
  };

  const handleSaveLanguage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const nameErr = validateRequiredText(langName, 'Language name');
    if (nameErr) {
      setError(nameErr);
      return;
    }

    const currentEditing = languages.find((l) => l.id === editingLangId);
    const sameTrackNames = languages
      .filter((l) => l.track === langTrack)
      .map((l) => l.name);
    if (hasDuplicateName(langName, sameTrackNames, currentEditing?.name)) {
      setError(`"${langName.trim()}" already exists in this language track.`);
      return;
    }

    let finalTags = normalizeTags(langTags);
    if (finalTags.length === 0) {
      finalTags = suggestTagsFromText({ text: langSourceText, context: 'language' });
    }
    if (finalTags.length === 0) {
      finalTags = langTrack === 'spoken' ? ['spoken', 'communication'] : ['developer'];
    }

    try {
      if (editingLangId) {
        await dataService.updateLanguage(editingLangId, {
          track: langTrack,
          name: langName.trim(),
          tier: langTier,
          experienceDuration: langDuration.trim() || undefined,
          note: langNote.trim() || undefined,
          tags: finalTags,
        });
        setStatusMessage(`Updated language "${langName.trim()}".`);
      } else {
        await dataService.addLanguage({
          track: langTrack,
          name: langName.trim(),
          tier: langTier,
          experienceDuration: langDuration.trim() || undefined,
          note: langNote.trim() || undefined,
          tags: finalTags,
          isVisible: true,
        });
        setStatusMessage(`Added language "${langName.trim()}".`);
      }
      resetLangForm();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save language.');
    }
  };

  const handleMoveLanguage = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= languages.length) return;
    const ids = languages.map((l) => l.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await dataService.reorderTableItems('languages', ids);
    await onRefresh();
  };

  const resetSkillForm = () => {
    setEditingSkillId(null);
    setSkillName('');
    setSkillCategory('Operations & Productivity');
    setSkillTier('sufficient');
    setSkillDuration('');
    setSkillNote('');
    setSkillTags([]);
    setShowSkillForm(false);
  };

  const openEditSkill = (skill: SkillItem) => {
    setEditingSkillId(skill.id);
    setSkillName(skill.name);
    setSkillCategory(skill.category);
    setSkillTier(skill.tier);
    setSkillDuration(skill.experienceDuration || '');
    setSkillNote(skill.note || '');
    setSkillTags(skill.tags || []);
    setError(null);
    setStatusMessage(null);
    setShowSkillForm(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const validationErr =
      validateRequiredText(skillName, 'Skill name') ||
      validateRequiredText(skillCategory, 'Category');
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const currentEditing = skillItems.find((s) => s.id === editingSkillId);
    const sameCategoryNames = skillItems
      .filter((s) => s.category.toLowerCase() === skillCategory.trim().toLowerCase())
      .map((s) => s.name);
    if (hasDuplicateName(skillName, sameCategoryNames, currentEditing?.name)) {
      setError(`"${skillName.trim()}" already exists in "${skillCategory.trim()}".`);
      return;
    }

    let finalTags = normalizeTags(skillTags);
    if (finalTags.length === 0) {
      finalTags = suggestTagsFromText({ text: skillSourceText, context: 'skill' });
    }

    try {
      if (editingSkillId) {
        await dataService.updateSkillItem(editingSkillId, {
          name: skillName.trim(),
          category: skillCategory.trim(),
          tier: skillTier,
          experienceDuration: skillDuration.trim() || undefined,
          note: skillNote.trim() || undefined,
          tags: finalTags,
        });
        setStatusMessage(`Updated skill "${skillName.trim()}".`);
      } else {
        await dataService.addSkillItem({
          name: skillName.trim(),
          category: skillCategory.trim(),
          tier: skillTier,
          experienceDuration: skillDuration.trim() || undefined,
          note: skillNote.trim() || undefined,
          tags: finalTags,
          isVisible: true,
        });
        setStatusMessage(`Added skill "${skillName.trim()}".`);
      }
      resetSkillForm();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save skill.');
    }
  };

  const handleMoveSkill = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= skillItems.length) return;
    const ids = skillItems.map((s) => s.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await dataService.reorderTableItems('skills', ids);
    await onRefresh();
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    setError(null);
    setStatusMessage(null);
    try {
      if (pendingDelete.kind === 'language') {
        await dataService.deleteLanguage(pendingDelete.item.id);
        if (editingLangId === pendingDelete.item.id) resetLangForm();
        setStatusMessage(`Deleted language "${pendingDelete.item.name}".`);
      } else {
        await dataService.deleteSkillItem(pendingDelete.item.id);
        if (editingSkillId === pendingDelete.item.id) resetSkillForm();
        setStatusMessage(`Deleted skill "${pendingDelete.item.name}".`);
      }
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete item.');
    } finally {
      setDeleteBusy(false);
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-8">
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

      {/* 1. Languages CRUD */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border-default">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-fg-primary">
            <Languages className="w-3.5 h-3.5" />
            <span>Languages ({languages.length})</span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (showLangForm && !editingLangId) {
                resetLangForm();
              } else {
                resetLangForm();
                setShowLangForm(true);
              }
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-bg text-accent-fg hover:bg-accent-hover transition text-[11px] font-semibold"
          >
            <Plus className="w-3 h-3" />
            <span>{showLangForm && !editingLangId ? 'Cancel' : 'Add Language'}</span>
          </button>
        </div>

        {showLangForm && (
          <form
            onSubmit={handleSaveLanguage}
            noValidate
            className="p-4 rounded-xl border border-border-default bg-bg-surface space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-[11px] text-fg-primary">
                {editingLangId ? 'Edit Language' : 'New Language'}
              </span>
              {editingLangId && (
                <button
                  type="button"
                  onClick={resetLangForm}
                  className="text-fg-muted hover:text-fg-primary"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <select
                value={langTrack}
                onChange={(e) => setLangTrack(e.target.value as LanguageTrack)}
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                <option value="spoken">Spoken / Written</option>
                <option value="tech">Tech-Stack</option>
              </select>
              <input
                type="text"
                required
                value={langName}
                onChange={(e) => setLangName(e.target.value)}
                placeholder="Language name *"
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
              <select
                value={langTier}
                onChange={(e) => setLangTier(e.target.value as ProficiencyTier)}
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                {TIER_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {PROFICIENCY_TIER_META[t].label} — {PROFICIENCY_TIER_META[t].experienceLabel}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={langDuration}
                onChange={(e) => setLangDuration(e.target.value)}
                placeholder={`Duration override (${PROFICIENCY_TIER_META[langTier].experienceLabel})`}
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <input
              type="text"
              value={langNote}
              onChange={(e) => setLangNote(e.target.value)}
              placeholder="Note (optional)"
              className="w-full px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
            />

            <TagInputWithNLP
              tags={langTags}
              onChange={setLangTags}
              sourceText={langSourceText}
              context="language"
              autoPopulate={!editingLangId}
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-accent-bg text-accent-fg hover:bg-accent-hover transition font-semibold"
              >
                {editingLangId ? 'Save Changes' : 'Save Language'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5">
          {languages.map((lang, index) => (
            <div
              key={lang.id}
              className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 text-xs ${
                lang.isVisible
                  ? 'border-border-default bg-bg-primary'
                  : 'border-dashed border-border-strong opacity-60'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {lang.track === 'tech' ? (
                  <Code2 className="w-3.5 h-3.5 text-fg-muted shrink-0" />
                ) : (
                  <Languages className="w-3.5 h-3.5 text-fg-muted shrink-0" />
                )}
                <span className="font-semibold text-fg-primary truncate">{lang.name}</span>
                <span className="text-[11px] text-fg-muted shrink-0">
                  ({lang.experienceDuration || PROFICIENCY_TIER_META[lang.tier].experienceLabel})
                </span>
                {lang.note && <span className="text-fg-muted text-[11px] truncate">— {lang.note}</span>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMoveLanguage(index, -1)}
                  className="p-1 text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                  title="Move up"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === languages.length - 1}
                  onClick={() => handleMoveLanguage(index, 1)}
                  className="p-1 text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                  title="Move down"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <select
                  value={lang.tier}
                  onChange={async (e) => {
                    await dataService.updateLanguageTier(lang.id, e.target.value as ProficiencyTier);
                    await onRefresh();
                  }}
                  className="px-2 py-1 rounded border border-border-default bg-bg-surface text-[11px] text-fg-primary"
                >
                  {TIER_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {PROFICIENCY_TIER_META[t].label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => openEditLang(lang)}
                  className="p-1 text-fg-muted hover:text-fg-primary transition"
                  title="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await dataService.toggleLanguageVisibility(lang.id, !lang.isVisible);
                    await onRefresh();
                  }}
                  className="p-1 text-fg-muted hover:text-fg-primary transition"
                  title={lang.isVisible ? 'Hide' : 'Show'}
                >
                  {lang.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete({ kind: 'language', item: lang })}
                  className="p-1 text-fg-muted hover:text-status-error transition"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Skills CRUD */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border-default">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-fg-primary">
            <Wrench className="w-3.5 h-3.5" />
            <span>Skills ({skillItems.length})</span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (showSkillForm && !editingSkillId) {
                resetSkillForm();
              } else {
                resetSkillForm();
                setShowSkillForm(true);
              }
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-bg text-accent-fg hover:bg-accent-hover transition text-[11px] font-semibold"
          >
            <Plus className="w-3 h-3" />
            <span>{showSkillForm && !editingSkillId ? 'Cancel' : 'Add Skill'}</span>
          </button>
        </div>

        {showSkillForm && (
          <form
            onSubmit={handleSaveSkill}
            noValidate
            className="p-4 rounded-xl border border-border-default bg-bg-surface space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-[11px] text-fg-primary">
                {editingSkillId ? 'Edit Skill' : 'New Skill'}
              </span>
              {editingSkillId && (
                <button
                  type="button"
                  onClick={resetSkillForm}
                  className="text-fg-muted hover:text-fg-primary"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                required
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="Skill name * (e.g. Flutterflow Development)"
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
              <input
                type="text"
                required
                value={skillCategory}
                onChange={(e) => setSkillCategory(e.target.value)}
                placeholder="Category *"
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
              <select
                value={skillTier}
                onChange={(e) => setSkillTier(e.target.value as ProficiencyTier)}
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                {TIER_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {PROFICIENCY_TIER_META[t].label} — {PROFICIENCY_TIER_META[t].experienceLabel}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={skillDuration}
                onChange={(e) => setSkillDuration(e.target.value)}
                placeholder={`Duration override (${PROFICIENCY_TIER_META[skillTier].experienceLabel})`}
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <input
              type="text"
              value={skillNote}
              onChange={(e) => setSkillNote(e.target.value)}
              placeholder="Note (optional)"
              className="w-full px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
            />

            <TagInputWithNLP
              tags={skillTags}
              onChange={setSkillTags}
              sourceText={skillSourceText}
              context="skill"
              autoPopulate={!editingSkillId}
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-accent-bg text-accent-fg hover:bg-accent-hover transition font-semibold"
              >
                {editingSkillId ? 'Save Changes' : 'Save Skill'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5">
          {skillItems.map((skill, index) => (
            <div
              key={skill.id}
              className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 text-xs ${
                skill.isVisible
                  ? 'border-border-default bg-bg-primary'
                  : 'border-dashed border-border-strong opacity-60'
              }`}
            >
              <div className="min-w-0">
                <span className="font-semibold text-fg-primary">{skill.name}</span>
                <span className="text-fg-muted text-[11px] ml-2">({skill.category})</span>
                <span className="text-fg-muted text-[11px] ml-1.5">
                  • {skill.experienceDuration || PROFICIENCY_TIER_META[skill.tier].experienceLabel}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMoveSkill(index, -1)}
                  className="p-1 text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                  title="Move up"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === skillItems.length - 1}
                  onClick={() => handleMoveSkill(index, 1)}
                  className="p-1 text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                  title="Move down"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <select
                  value={skill.tier}
                  onChange={async (e) => {
                    await dataService.updateSkillItemTier(skill.id, e.target.value as ProficiencyTier);
                    await onRefresh();
                  }}
                  className="px-2 py-1 rounded border border-border-default bg-bg-surface text-[11px] text-fg-primary"
                >
                  {TIER_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {PROFICIENCY_TIER_META[t].label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => openEditSkill(skill)}
                  className="p-1 text-fg-muted hover:text-fg-primary transition"
                  title="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await dataService.toggleSkillItemVisibility(skill.id, !skill.isVisible);
                    await onRefresh();
                  }}
                  className="p-1 text-fg-muted hover:text-fg-primary transition"
                  title={skill.isVisible ? 'Hide' : 'Show'}
                >
                  {skill.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete({ kind: 'skill', item: skill })}
                  className="p-1 text-fg-muted hover:text-status-error transition"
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
        title={
          pendingDelete
            ? `Delete ${pendingDelete.kind} "${pendingDelete.item.name}"?`
            : 'Delete item?'
        }
        description="This entry will be permanently removed from Supabase. This cannot be undone."
        confirmLabel="Delete Permanently"
        variant="danger"
        isLoading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
