import React, { useState } from 'react';
import { Code2, Eye, EyeOff, Languages, Pin, Plus, Trash2, Wrench } from 'lucide-react';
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

export const LanguagesSkillsManager: React.FC<LanguagesSkillsManagerProps> = ({
  experiences,
  languages,
  skillItems,
  onRefresh,
}) => {
  const [pinError, setPinError] = useState<string | null>(null);

  // Add Language form state
  const [showAddLang, setShowAddLang] = useState(false);
  const [langTrack, setLangTrack] = useState<LanguageTrack>('tech');
  const [langName, setLangName] = useState('');
  const [langTier, setLangTier] = useState<ProficiencyTier>('sufficient');
  const [langNote, setLangNote] = useState('');

  // Add Skill form state
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('Operations & Productivity');
  const [skillTier, setSkillTier] = useState<ProficiencyTier>('sufficient');
  const [skillNote, setSkillNote] = useState('');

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

  const handleAddLanguage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!langName.trim()) return;
    await dataService.addLanguage({
      track: langTrack,
      name: langName.trim(),
      tier: langTier,
      note: langNote.trim() || undefined,
      tags: langTrack === 'spoken' ? ['spoken', 'communication'] : ['developer'],
      isVisible: true,
    });
    setLangName('');
    setLangNote('');
    setShowAddLang(false);
    await onRefresh();
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim() || !skillCategory.trim()) return;
    await dataService.addSkillItem({
      name: skillName.trim(),
      category: skillCategory.trim(),
      tier: skillTier,
      note: skillNote.trim() || undefined,
      tags: [],
      isVisible: true,
    });
    setSkillName('');
    setSkillNote('');
    setShowAddSkill(false);
    await onRefresh();
  };

  return (
    <div className="space-y-8">
      {/* 1. Experience Pinning */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border-light dark:border-border-dark">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black dark:text-white">
            <Pin className="w-3.5 h-3.5" />
            <span>Pin Experiences ({pinnedCount}/{MAX_PINNED_EXPERIENCES})</span>
          </div>
          <span className="text-[11px] text-zinc-500">
            Pinned roles spotlight at the top of Experiences
          </span>
        </div>

        {pinError && (
          <div className="px-3 py-2 rounded-lg border border-zinc-400 dark:border-zinc-600 bg-surface-light dark:bg-surface-dark text-xs text-black dark:text-white">
            {pinError}
          </div>
        )}

        <div className="space-y-2">
          {experiences.map((exp) => {
            const atLimit = !exp.isPinned && pinnedCount >= MAX_PINNED_EXPERIENCES;
            return (
              <div
                key={exp.id}
                className="p-3 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-black dark:text-white truncate">
                    {exp.title} <span className="font-normal text-zinc-500">— {exp.company}</span>
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {exp.startDate} – {exp.endDate}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={atLimit}
                  onClick={() => handleTogglePin(exp)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed ${
                    exp.isPinned
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'border border-border-light dark:border-border-dark text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-white'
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
        <div className="flex items-center justify-between pb-2 border-b border-border-light dark:border-border-dark">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black dark:text-white">
            <Languages className="w-3.5 h-3.5" />
            <span>Languages ({languages.length})</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddLang((v) => !v)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black text-white dark:bg-white dark:text-black text-[11px] font-semibold"
          >
            <Plus className="w-3 h-3" />
            <span>{showAddLang ? 'Cancel' : 'Add Language'}</span>
          </button>
        </div>

        {showAddLang && (
          <form
            onSubmit={handleAddLanguage}
            className="p-3 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
          >
            <select
              value={langTrack}
              onChange={(e) => setLangTrack(e.target.value as LanguageTrack)}
              className="px-2.5 py-1.5 rounded border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-black dark:text-white"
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
              className="px-2.5 py-1.5 rounded border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-black dark:text-white"
            />
            <select
              value={langTier}
              onChange={(e) => setLangTier(e.target.value as ProficiencyTier)}
              className="px-2.5 py-1.5 rounded border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-black dark:text-white"
            >
              {TIER_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {PROFICIENCY_TIER_META[t].label}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                value={langNote}
                onChange={(e) => setLangNote(e.target.value)}
                placeholder="Note (optional)"
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-black dark:text-white"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-black text-white dark:bg-white dark:text-black font-semibold shrink-0"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5">
          {languages.map((lang) => (
            <div
              key={lang.id}
              className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 text-xs ${
                lang.isVisible
                  ? 'border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark'
                  : 'border-dashed border-zinc-300 dark:border-zinc-800 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {lang.track === 'tech' ? (
                  <Code2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                ) : (
                  <Languages className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                )}
                <span className="font-semibold text-black dark:text-white truncate">{lang.name}</span>
                {lang.note && <span className="text-zinc-500 text-[11px] truncate">— {lang.note}</span>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={lang.tier}
                  onChange={async (e) => {
                    await dataService.updateLanguageTier(lang.id, e.target.value as ProficiencyTier);
                    await onRefresh();
                  }}
                  className="px-2 py-1 rounded border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-[11px] text-black dark:text-white"
                >
                  {TIER_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {PROFICIENCY_TIER_META[t].label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={async () => {
                    await dataService.toggleLanguageVisibility(lang.id, !lang.isVisible);
                    await onRefresh();
                  }}
                  className="p-1 text-zinc-500 hover:text-black dark:hover:text-white"
                  title={lang.isVisible ? 'Hide' : 'Show'}
                >
                  {lang.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await dataService.deleteLanguage(lang.id);
                    await onRefresh();
                  }}
                  className="p-1 text-zinc-400 hover:text-red-500"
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
        <div className="flex items-center justify-between pb-2 border-b border-border-light dark:border-border-dark">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black dark:text-white">
            <Wrench className="w-3.5 h-3.5" />
            <span>Skills ({skillItems.length})</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddSkill((v) => !v)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black text-white dark:bg-white dark:text-black text-[11px] font-semibold"
          >
            <Plus className="w-3 h-3" />
            <span>{showAddSkill ? 'Cancel' : 'Add Skill'}</span>
          </button>
        </div>

        {showAddSkill && (
          <form
            onSubmit={handleAddSkill}
            className="p-3 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
          >
            <input
              type="text"
              required
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="Skill name (e.g. Encoding)"
              className="px-2.5 py-1.5 rounded border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-black dark:text-white"
            />
            <input
              type="text"
              required
              value={skillCategory}
              onChange={(e) => setSkillCategory(e.target.value)}
              placeholder="Category"
              className="px-2.5 py-1.5 rounded border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-black dark:text-white"
            />
            <select
              value={skillTier}
              onChange={(e) => setSkillTier(e.target.value as ProficiencyTier)}
              className="px-2.5 py-1.5 rounded border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-black dark:text-white"
            >
              {TIER_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {PROFICIENCY_TIER_META[t].label}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillNote}
                onChange={(e) => setSkillNote(e.target.value)}
                placeholder="Note (optional)"
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-black dark:text-white"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-black text-white dark:bg-white dark:text-black font-semibold shrink-0"
              >
                Save
              </button>
            </div>
          </form>
        )}

        <div className="space-y-1.5">
          {skillItems.map((skill) => (
            <div
              key={skill.id}
              className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 text-xs ${
                skill.isVisible
                  ? 'border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark'
                  : 'border-dashed border-zinc-300 dark:border-zinc-800 opacity-60'
              }`}
            >
              <div className="min-w-0">
                <span className="font-semibold text-black dark:text-white">{skill.name}</span>
                <span className="text-zinc-400 text-[11px] ml-2">({skill.category})</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={skill.tier}
                  onChange={async (e) => {
                    await dataService.updateSkillItemTier(skill.id, e.target.value as ProficiencyTier);
                    await onRefresh();
                  }}
                  className="px-2 py-1 rounded border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-[11px] text-black dark:text-white"
                >
                  {TIER_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {PROFICIENCY_TIER_META[t].label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={async () => {
                    await dataService.toggleSkillItemVisibility(skill.id, !skill.isVisible);
                    await onRefresh();
                  }}
                  className="p-1 text-zinc-500 hover:text-black dark:hover:text-white"
                  title={skill.isVisible ? 'Hide' : 'Show'}
                >
                  {skill.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await dataService.deleteSkillItem(skill.id);
                    await onRefresh();
                  }}
                  className="p-1 text-zinc-400 hover:text-red-500"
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
