import React, { useMemo, useState } from 'react';
import { Code2, Languages } from 'lucide-react';
import { LanguageItem, PROFICIENCY_TIER_META, ProficiencyTier } from '../types';

interface LanguagesPageProps {
  languages: LanguageItem[];
}

type TierFilter = 'all' | ProficiencyTier;

const TierMeter: React.FC<{ tier: ProficiencyTier }> = ({ tier }) => {
  const { level, label } = PROFICIENCY_TIER_META[tier];

  return (
    <div className="flex items-center gap-2 shrink-0">
      <div className="flex items-center gap-1" aria-label={`Proficiency level: ${label}`}>
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={`w-2.5 h-2.5 rounded-sm border ${
              step <= level
                ? 'bg-black border-black dark:bg-white dark:border-white'
                : 'bg-transparent border-zinc-300 dark:border-zinc-700'
            }`}
          />
        ))}
      </div>
      <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border border-border-light dark:border-border-dark text-zinc-600 dark:text-zinc-300 bg-surface-light dark:bg-surface-dark">
        {label}
      </span>
    </div>
  );
};

export const LanguagesPage: React.FC<LanguagesPageProps> = ({ languages }) => {
  const [selectedTier, setSelectedTier] = useState<TierFilter>('all');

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

  const filterOptions: Array<{ id: TierFilter; label: string; count: number }> = [
    { id: 'all', label: 'All Tiers', count: tierCounts.all },
    { id: 'proficient', label: 'Proficient', count: tierCounts.proficient },
    { id: 'sufficient', label: 'Sufficient', count: tierCounts.sufficient },
    { id: 'introductory', label: 'Introductory', count: tierCounts.introductory },
  ];

  return (
    <section id="languages" className="py-20 border-b border-border-light dark:border-border-dark">
      <div className="max-w-5xl mx-auto px-6">
        {/* Section Header & Tier Filter */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-zinc-500 mb-2">
              <Languages className="w-4 h-4" />
              <span>Communication & Code</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-black dark:text-white">
              Languages
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter languages by proficiency tier">
            {filterOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setSelectedTier(option.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${
                  selectedTier === option.id
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'border border-border-light dark:border-border-dark text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                }`}
              >
                <span>{option.label}</span>
                <span className="text-[10px] font-mono opacity-75">({option.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Track Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Spoken & Written Languages */}
          <div className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-border-light dark:border-border-dark">
              <Languages className="w-4 h-4 text-black dark:text-white" />
              <h3 className="font-bold text-sm text-black dark:text-white uppercase tracking-wider">
                Spoken & Written Languages
              </h3>
            </div>

            {spokenLanguages.length === 0 ? (
              <p className="text-xs text-zinc-500 italic">No spoken languages match this tier.</p>
            ) : (
              <div className="space-y-4">
                {spokenLanguages.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-black dark:text-white truncate">
                        {item.name}
                      </div>
                      {item.note && (
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.note}
                        </div>
                      )}
                    </div>
                    <TierMeter tier={item.tier} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tech-Stack Languages */}
          <div className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-border-light dark:border-border-dark">
              <Code2 className="w-4 h-4 text-black dark:text-white" />
              <h3 className="font-bold text-sm text-black dark:text-white uppercase tracking-wider">
                Tech-Stack Languages
              </h3>
            </div>

            {techLanguages.length === 0 ? (
              <p className="text-xs text-zinc-500 italic">No tech-stack languages match this tier.</p>
            ) : (
              <div className="space-y-4">
                {techLanguages.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-black dark:text-white truncate">
                        {item.name}
                      </div>
                      {item.note && (
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.note}
                        </div>
                      )}
                    </div>
                    <TierMeter tier={item.tier} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
