import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Edit3,
  Eye,
  EyeOff,
  Languages,
  Pin,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  ExperienceItem,
  LanguageItem,
  LanguageTrack,
  MAX_PINNED_EXPERIENCES,
  PROFICIENCY_TIER_META,
  ProficiencyTier,
  SkillItem,
} from '../../types';
import { dataService } from '../../lib/supabaseClient';

interface LanguagesSkillsManagerProps {
  experiences: ExperienceItem[];
  languages: LanguageItem[];
  skillItems: SkillItem[];
  onRefresh: () => Promise<void>;
}

const TIER_OPTIONS: ProficiencyTier[] = ['proficient', 'sufficient', 'introductory'];

const fromCsv = (str: string): string[] =>
  str
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const LanguagesSkillsManager: React.FC<LanguagesSkillsManagerProps> = ({
  experiences,
  languages,
  skillItems,
  onRefresh,
}) => {
  const [pinError, setPinError] = useState<string | null>(null);

  // Add / Edit Language form state
  const [showLangForm, setShowLangForm] = useState(false);
  const [editingLangId, setEditingLangId] = useState<string | null>(null);
  const [langTrack, setLangTrack] = useState<LanguageTrack>('tech');
  const [langName, setLangName] = useState('');
  const [langTier, setLangTier] = useState<ProficiencyTier>('sufficient');
  const [langNote, setLangNote] = useState('');
  const [langTags, setLangTags] = useState('');

  // Add / Edit Skill form state
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('Operations & Productivity');
  const [skillTier, setSkillTier] = useState<ProficiencyTier>('sufficient');
  const [skillNote, setSkillNote] = useState('');
  const [skillTags, setSkillTags] = useState('');

  const pinnedCount = experiences.filter((e) => e.isPinned).length;

  const handleTogglePin = async (exp: ExperienceItem) => {
    setPinError(null);
    const result = await dataService.toggleExperiencePin(exp.id, !exp.isPinned);
    if (!result.ok) {
      setPinError(result.reason || 'Could not update pin state.');
      return;
    }
    await onRefresh();
  };

  const resetLangForm = () => {
    setEditingLangId(null);
    setLangTrack('tech');
    setLangName('');
    setLangTier('sufficient');
    setLangNote('');
    setLangTags('');
    setShowLangForm(false);
  };

  const openEditLang = (lang: LanguageItem) => {
    setEditingLangId(lang.id);
    setLangTrack(lang.track);
    setLangName(lang.name);
    setLangTier(lang.tier);
    setLangNote(lang.note || '');
    setLangTags((lang.tags || []).join(', '));
    setShowLangForm(true);
  };

  const handleSaveLanguage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!langName.trim()) return;
    const parsedTags = fromCsv(langTags);
    const finalTags =
      parsedTags.length > 0
        ? parsedTags
        : langTrack === 'spoken'
        ? ['spoken', 'communication']
        : ['developer'];

    if (editingLangId) {
      await dataService.updateLanguage(editingLangId, {
        track: langTrack,
        name: langName.trim(),
        tier: langTier,
        note: langNote.trim() || undefined,
        tags: finalTags,
      });
    } else {
      await dataService.addLanguage({
        track: langTrack,
        name: langName.trim(),
        tier: langTier,
        note: langNote.trim() || undefined,
        tags: finalTags,
        isVisible: true,
      });
    }
    resetLangForm();
    await onRefresh();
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
    setSkillNote('');
    setSkillTags('');
    setShowSkillForm(false);
  };

  const openEditSkill = (skill: SkillItem) => {
    setEditingSkillId(skill.id);
    setSkillName(skill.name);
    setSkillCategory(skill.category);
    setSkillTier(skill.tier);
    setSkillNote(skill.note || '');
    setSkillTags((skill.tags || []).join(', '));
    setShowSkillForm(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim() || !skillCategory.trim()) return;
    const parsedTags = fromCsv(skillTags);

    if (editingSkillId) {
      await dataService.updateSkillItem(editingSkillId, {
        name: skillName.trim(),
        category: skillCategory.trim(),
        tier: skillTier,
        note: skillNote.trim() || undefined,
        tags: parsedTags,
      });
    } else {
      await dataService.addSkillItem({
        name: skillName.trim(),
        category: skillCategory.trim(),
        tier: skillTier,
        note: skillNote.trim() || undefined,
        tags: parsedTags,
        isVisible: true,
      });
    }
    resetSkillForm();
    await onRefresh();
  };

  const handleMoveSkill = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= skillItems.length) return;
    const ids = skillItems.map((s) => s.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await dataService.reorderTableItems('skills', ids);
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      {/* 1. Experience Pinning */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border-default">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-fg-primary">
            <Pin className="w-3.5 h-3.5" />
            <span>Pin Experiences ({pinnedCount}/{MAX_PINNED_EXPERIENCES})</span>
          </div>
          <span className="text-[11px] text-fg-muted">
            Pinned roles spotlight at the top of Experiences
          </span>
        </div>

        {pinError && (
          <div className="px-3 py-2 rounded-lg border border-status-error bg-bg-surface text-xs text-status-error">
            {pinError}
          </div>
        )}

        <div className="space-y-2">
          {experiences.map((exp) => {
            const atLimit = !exp.isPinned && pinnedCount >= MAX_PINNED_EXPERIENCES;
            return (
              <div
                key={exp.id}
                className="p-3 rounded-lg border border-border-default bg-bg-primary flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-fg-primary truncate">
                    {exp.title} <span className="font-normal text-fg-muted">— {exp.company}</span>
                  </div>
                  <div className="text-[11px] text-fg-muted">
                    {exp.startDate} – {exp.endDate}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={atLimit}
                  onClick={() => handleTogglePin(exp)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed ${
                    exp.isPinned
                      ? 'bg-accent-bg text-accent-fg'
                      : 'border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface'
                  }`}
                >
                  <Pin className="w-3 h-3" />
                  <span>{exp.isPinned ? 'Pinned' : 'Pin'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Languages CRUD */}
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
            className="p-3 rounded-xl border border-border-default bg-bg-surface space-y-2 text-xs"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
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
                placeholder="Language name"
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
              <select
                value={langTier}
                onChange={(e) => setLangTier(e.target.value as ProficiencyTier)}
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                {TIER_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {PROFICIENCY_TIER_META[t].label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={langNote}
                onChange={(e) => setLangNote(e.target.value)}
                placeholder="Note (optional)"
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={langTags}
                  onChange={(e) => setLangTags(e.target.value)}
                  placeholder="Tags (csv)"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-accent-bg text-accent-fg hover:bg-accent-hover transition font-semibold shrink-0"
                >
                  Save
                </button>
              </div>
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
                  onClick={async () => {
                    await dataService.deleteLanguage(lang.id);
                    if (editingLangId === lang.id) resetLangForm();
                    await onRefresh();
                  }}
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

      {/* 3. Skills CRUD */}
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
            className="p-3 rounded-xl border border-border-default bg-bg-surface space-y-2 text-xs"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              <input
                type="text"
                required
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="Skill name (e.g. Encoding)"
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
              <input
                type="text"
                required
                value={skillCategory}
                onChange={(e) => setSkillCategory(e.target.value)}
                placeholder="Category"
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
              <select
                value={skillTier}
                onChange={(e) => setSkillTier(e.target.value as ProficiencyTier)}
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary"
              >
                {TIER_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {PROFICIENCY_TIER_META[t].label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={skillNote}
                onChange={(e) => setSkillNote(e.target.value)}
                placeholder="Note (optional)"
                className="px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillTags}
                  onChange={(e) => setSkillTags(e.target.value)}
                  placeholder="Tags (csv)"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-accent-bg text-accent-fg hover:bg-accent-hover transition font-semibold shrink-0"
                >
                  Save
                </button>
              </div>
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
                  onClick={async () => {
                    await dataService.deleteSkillItem(skill.id);
                    if (editingSkillId === skill.id) resetSkillForm();
                    await onRefresh();
                  }}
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
    </div>
  );
};
