import React, { useMemo, useState } from 'react';
import { ChevronDown, Code2, Languages, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { LanguageItem, PROFICIENCY_TIER_META, ProficiencyTier } from '../types';

interface LanguagesPageProps {
  languages: LanguageItem[];
  embedded?: boolean;
  compact?: boolean;
}

type TierFilter = 'all' | ProficiencyTier;

const TierMeter: React.FC<{ tier: ProficiencyTier; experienceDuration?: string }> = ({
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

export const LanguagesPage: React.FC<LanguagesPageProps> = ({
  languages,
  embedded = false,
  compact = false,
}) => {
  const [selectedTier, setSelectedTier] = useState<TierFilter>('all');
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const hasActiveFilter = selectedTier !== 'all';

  const visibleLanguages = useMemo(
    () => languages.filter((item) => item.isVisible),
    [languages]
  );

  const tierCounts = useMemo(() => {
    return {
      all: visibleLanguages.length,
      proficient: visibleLanguages.filter((l) => l.tier === 'proficient').length,
      sufficient: visibleLanguages.filter((l) => l.tier === 'sufficient').length,
      introductory: visibleLanguages.filter((l) => l.tier === 'introductory').length,
    };
  }, [visibleLanguages]);

  const sortByTier = (items: LanguageItem[]) =>
    [...items].sort(
      (a, b) =>
        PROFICIENCY_TIER_META[a.tier].order - PROFICIENCY_TIER_META[b.tier].order ||
        a.name.localeCompare(b.name)
    );

  const filtered = useMemo(() => {
    if (selectedTier === 'all') return visibleLanguages;
    return visibleLanguages.filter((item) => item.tier === selectedTier);
  }, [visibleLanguages, selectedTier]);

  const spokenLanguages = sortByTier(filtered.filter((item) => item.track === 'spoken'));
  const techLanguages = sortByTier(filtered.filter((item) => item.track === 'tech'));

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
              <Languages className="w-4 h-4" />
              <span>Communication & Code</span>
            </div>
            <div className="flex items-center gap-3">
              {embedded ? (
                <h3 className="text-2xl font-extrabold tracking-tight text-fg-primary">
                  Languages
                </h3>
              ) : (
                <h2 className="text-3xl font-extrabold tracking-tight text-fg-primary">
                  Languages
                </h2>
              )}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold border border-border-default bg-bg-surface text-fg-secondary">
                {hasActiveFilter
                  ? `${filtered.length} / ${visibleLanguages.length}`
                  : visibleLanguages.length}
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
              aria-controls="languages-filter-panel"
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
            id="languages-filter-panel"
            className="p-3.5 rounded-2xl border border-border-default bg-bg-surface/40 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter languages by proficiency tier">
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

        {/* Two-Column Track Grid */}
        <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-6`}>
          {/* Spoken & Written Languages */}
          <div className="p-6 rounded-2xl border border-border-default bg-bg-primary">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-border-default">
              <Languages className="w-4 h-4 text-fg-primary" />
              <h3 className="font-bold text-sm text-fg-primary uppercase tracking-wider">
                Spoken & Written Languages
              </h3>
            </div>

            {spokenLanguages.length === 0 ? (
              <p className="text-xs text-fg-muted italic">No spoken languages match this tier.</p>
            ) : (
              <div className="space-y-4">
                {spokenLanguages.map((item) => (
                  <div key={item.id} className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-fg-primary truncate">
                        {item.name}
                      </div>
                      {item.note && (
                        <div className="text-[11px] text-fg-muted">
                          {item.note}
                        </div>
                      )}
                    </div>
                    <TierMeter
                      tier={item.tier}
                      experienceDuration={item.experienceDuration}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tech-Stack Languages */}
          <div className="p-6 rounded-2xl border border-border-default bg-bg-primary">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-border-default">
              <Code2 className="w-4 h-4 text-fg-primary" />
              <h3 className="font-bold text-sm text-fg-primary uppercase tracking-wider">
                Tech-Stack Languages
              </h3>
            </div>

            {techLanguages.length === 0 ? (
              <p className="text-xs text-fg-muted italic">No tech-stack languages match this tier.</p>
            ) : (
              <div className="space-y-4">
                {techLanguages.map((item) => (
                  <div key={item.id} className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-fg-primary truncate">
                        {item.name}
                      </div>
                      {item.note && (
                        <div className="text-[11px] text-fg-muted">
                          {item.note}
                        </div>
                      )}
                    </div>
                    <TierMeter
                      tier={item.tier}
                      experienceDuration={item.experienceDuration}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
    </>
  );

  if (embedded) {
    return (
      <div
        id="languages"
        className={
          compact ? 'scroll-mt-16' : 'pt-12 mt-12 border-t border-border-default scroll-mt-16'
        }
      >
        {innerContent}
      </div>
    );
  }

  return (
    <section id="languages" className="py-20 border-b border-border-default scroll-mt-16">
      <div className="max-w-5xl mx-auto px-6">{innerContent}</div>
    </section>
  );
};
