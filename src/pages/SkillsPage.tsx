import React, { useMemo, useState } from 'react';
import { ChevronDown, RotateCcw, SlidersHorizontal, Wrench } from 'lucide-react';
import { PROFICIENCY_TIER_META, ProficiencyTier, SkillItem } from '../types';

interface SkillsPageProps {
  skills: SkillItem[];
  embedded?: boolean;
  compact?: boolean;
  showNotes?: boolean;
}

type TierFilter = 'all' | ProficiencyTier;

const SkillTierMeter: React.FC<{ tier: ProficiencyTier; experienceDuration?: string }> = ({
  tier,
  experienceDuration,
}) => {
  const { label, experienceLabel } = PROFICIENCY_TIER_META[tier];
  const durationText = (experienceDuration || '').trim() || experienceLabel;

  return (
    <div className="flex flex-wrap items-center sm:justify-end gap-1.5 shrink-0">
      <span className="text-[11px] font-medium text-fg-muted">
        {durationText}
      </span>
      <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border border-border-default text-fg-secondary bg-bg-surface whitespace-nowrap">
        {label}
      </span>
    </div>
  );
};

export const SkillsPage: React.FC<SkillsPageProps> = ({
  skills,
  embedded = false,
  compact = false,
  showNotes = true,
}) => {
  const [selectedTier, setSelectedTier] = useState<TierFilter>('all');
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const hasActiveFilter = selectedTier !== 'all';

  const visibleSkills = useMemo(
    () => skills.filter((item) => item.isVisible),
    [skills]
  );

  const tierCounts = useMemo(() => {
    return {
      all: visibleSkills.length,
      proficient: visibleSkills.filter((s) => s.tier === 'proficient').length,
      sufficient: visibleSkills.filter((s) => s.tier === 'sufficient').length,
      introductory: visibleSkills.filter((s) => s.tier === 'introductory').length,
    };
  }, [visibleSkills]);

  const filteredSkills = useMemo(() => {
    if (selectedTier === 'all') return visibleSkills;
    return visibleSkills.filter((item) => item.tier === selectedTier);
  }, [visibleSkills, selectedTier]);

  const groupedByCategory = useMemo(() => {
    const groups = new Map<string, SkillItem[]>();
    for (const item of filteredSkills) {
      const existing = groups.get(item.category) ?? [];
      existing.push(item);
      groups.set(item.category, existing);
    }
    return Array.from(groups.entries()).map(([category, items]) => ({
      category,
      items: [...items].sort(
        (a, b) =>
          PROFICIENCY_TIER_META[a.tier].order - PROFICIENCY_TIER_META[b.tier].order ||
          a.name.localeCompare(b.name)
      ),
    }));
  }, [filteredSkills]);

  const filterOptions: Array<{ id: TierFilter; label: string; hint?: string; count: number }> = [
    { id: 'all', label: 'All Tiers', count: tierCounts.all },
    {
      id: 'proficient',
      label: 'Proficient',
      hint: PROFICIENCY_TIER_META.proficient.experienceLabel,
      count: tierCounts.proficient,
    },
    {
      id: 'sufficient',
      label: 'Sufficient',
      hint: PROFICIENCY_TIER_META.sufficient.experienceLabel,
      count: tierCounts.sufficient,
    },
    {
      id: 'introductory',
      label: 'Introductory',
      hint: PROFICIENCY_TIER_META.introductory.experienceLabel,
      count: tierCounts.introductory,
    },
  ];

  const innerContent = (
    <>
      {/* Section Header & Collapsible Tier Filter */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
              <Wrench className="w-4 h-4" />
              <span>Technical & Operational</span>
            </div>
            <div className="flex items-center gap-3">
              {embedded ? (
                <h3 className="text-2xl font-extrabold tracking-tight text-fg-primary">
                  Skills & Proficiencies
                </h3>
              ) : (
                <h2 className="text-3xl font-extrabold tracking-tight text-fg-primary">
                  Skills & Proficiencies
                </h2>
              )}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold border border-border-default bg-bg-surface text-fg-secondary">
                {hasActiveFilter
                  ? `${filteredSkills.length} / ${visibleSkills.length}`
                  : visibleSkills.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilter && !filtersOpen && (
              <button
                type="button"
                onClick={() => setSelectedTier('all')}
                className="inline-flex items-center gap-1.5 min-h-10 sm:min-h-0 px-3 py-2 rounded-xl border border-border-default text-xs font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              aria-controls="skills-filter-panel"
              className={`inline-flex items-center gap-2 min-h-10 sm:min-h-0 px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${
                filtersOpen || hasActiveFilter
                  ? 'border-border-strong bg-bg-surface text-fg-primary'
                  : 'border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:bg-bg-surface'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {hasActiveFilter && (
                <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-accent-bg text-accent-fg text-[10px] font-bold">
                  1
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  filtersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {filtersOpen && (
          <div
            id="skills-filter-panel"
            className="p-3.5 rounded-2xl border border-border-default bg-bg-surface/40 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter skills by proficiency tier">
              {filterOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  title={option.hint ? `${option.label} — ${option.hint}` : option.label}
                  onClick={() => setSelectedTier(option.id)}
                  className={`min-h-10 sm:min-h-0 px-3 py-1 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${
                    selectedTier === option.id
                      ? 'bg-accent-bg text-accent-fg'
                      : 'border border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:border-border-strong'
                  }`}
                >
                  <span>{option.label}</span>
                  {option.hint && (
                    <span className="hidden md:inline text-[10px] opacity-75">
                      • {option.hint}
                    </span>
                  )}
                  <span className="text-[10px] font-mono opacity-75">({option.count})</span>
                </button>
              ))}
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => setSelectedTier('all')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-secondary hover:text-fg-primary transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        )}
      </div>

        {/* Category Cards Grid */}
        {groupedByCategory.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-border-default text-center text-sm text-fg-muted">
            No skills match the selected proficiency tier.
          </div>
        ) : (
          <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-6`}>
            {groupedByCategory.map(({ category, items }) => (
              <div
                key={category}
                className="p-6 rounded-2xl border border-border-default bg-bg-primary"
              >
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-border-default">
                  <h3 className="font-bold text-sm text-fg-primary uppercase tracking-wider">
                    {category}
                  </h3>
                  <span className="text-[11px] font-mono text-fg-muted">{items.length}</span>
                </div>

                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-fg-primary truncate">
                          {item.name}
                        </div>
                        {showNotes && item.note && (
                          <div className="text-[11px] text-fg-muted">
                            {item.note}
                          </div>
                        )}
                      </div>
                      <SkillTierMeter
                        tier={item.tier}
                        experienceDuration={item.experienceDuration}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
    </>
  );

  if (embedded) {
    return (
      <div
        id="skills"
        className={
          compact ? 'scroll-mt-16' : 'pt-12 mt-12 border-t border-border-default scroll-mt-16'
        }
      >
        {innerContent}
      </div>
    );
  }

  return (
    <section id="skills" className="py-20 border-b border-border-default scroll-mt-16">
      <div className="max-w-5xl mx-auto px-6">{innerContent}</div>
    </section>
  );
};
