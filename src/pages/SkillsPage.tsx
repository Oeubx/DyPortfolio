import React, { useMemo, useState } from 'react';
import { Wrench } from 'lucide-react';
import { PROFICIENCY_TIER_META, ProficiencyTier, SkillItem } from '../types';

interface SkillsPageProps {
  skills: SkillItem[];
}

type TierFilter = 'all' | ProficiencyTier;

const SkillTierMeter: React.FC<{ tier: ProficiencyTier }> = ({ tier }) => {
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

export const SkillsPage: React.FC<SkillsPageProps> = ({ skills }) => {
  const [selectedTier, setSelectedTier] = useState<TierFilter>('all');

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

  const filterOptions: Array<{ id: TierFilter; label: string; count: number }> = [
    { id: 'all', label: 'All Tiers', count: tierCounts.all },
    { id: 'proficient', label: 'Proficient', count: tierCounts.proficient },
    { id: 'sufficient', label: 'Sufficient', count: tierCounts.sufficient },
    { id: 'introductory', label: 'Introductory', count: tierCounts.introductory },
  ];

  return (
    <section id="skills" className="py-20 border-b border-border-light dark:border-border-dark">
      <div className="max-w-5xl mx-auto px-6">
        {/* Section Header & Tier Filter */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-zinc-500 mb-2">
              <Wrench className="w-4 h-4" />
              <span>Technical & Operational</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-black dark:text-white">
              Skills & Proficiencies
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter skills by proficiency tier">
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

        {/* Category Cards Grid */}
        {groupedByCategory.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-border-light dark:border-border-dark text-center text-sm text-zinc-500">
            No skills match the selected proficiency tier.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupedByCategory.map(({ category, items }) => (
              <div
                key={category}
                className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark"
              >
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-border-light dark:border-border-dark">
                  <h3 className="font-bold text-sm text-black dark:text-white uppercase tracking-wider">
                    {category}
                  </h3>
                  <span className="text-[11px] font-mono text-zinc-400">{items.length}</span>
                </div>

                <div className="space-y-4">
                  {items.map((item) => (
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
                      <SkillTierMeter tier={item.tier} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
