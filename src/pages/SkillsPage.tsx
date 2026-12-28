import React, { useMemo, useState } from 'react';
import { Wrench } from 'lucide-react';
import { PROFICIENCY_TIER_META, ProficiencyTier, SkillItem } from '../types';

interface SkillsPageProps {
  skills: SkillItem[];
  embedded?: boolean;
}

type TierFilter = 'all' | ProficiencyTier;

const SkillTierMeter: React.FC<{ tier: ProficiencyTier; experienceDuration?: string }> = ({
  tier,
  experienceDuration,
}) => {
  const { level, label, experienceLabel } = PROFICIENCY_TIER_META[tier];
  const durationText = (experienceDuration || '').trim() || experienceLabel;

  return (
    <div className="flex flex-col items-end gap-1 shrink-0">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1" aria-label={`Proficiency level: ${label}`}>
          {[1, 2, 3].map((step) => (
            <span
              key={step}
              className={`w-2.5 h-2.5 rounded-sm border ${
                step <= level
                  ? 'bg-accent-bg border-accent-bg'
                  : 'bg-transparent border-border-strong'
              }`}
            />
          ))}
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border border-border-default text-fg-secondary bg-bg-surface">
          {label}
        </span>
      </div>
      <span className="text-[10px] font-medium text-fg-muted">
        {durationText}
      </span>
    </div>
  );
};

export const SkillsPage: React.FC<SkillsPageProps> = ({
  skills,
  embedded = false,
}) => {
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
      {/* Section Header & Tier Filter */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
            <Wrench className="w-4 h-4" />
            <span>Technical & Operational</span>
          </div>
          {embedded ? (
            <h3 className="text-2xl font-extrabold tracking-tight text-fg-primary">
              Skills & Proficiencies
            </h3>
          ) : (
            <h2 className="text-3xl font-extrabold tracking-tight text-fg-primary">
              Skills & Proficiencies
            </h2>
          )}
        </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter skills by proficiency tier">
            {filterOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                title={option.hint ? `${option.label} — ${option.hint}` : option.label}
                onClick={() => setSelectedTier(option.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${
                  selectedTier === option.id
                    ? 'bg-accent-bg text-accent-fg'
                    : 'border border-border-default text-fg-secondary hover:text-fg-primary hover:border-border-strong'
                }`}
              >
                <span>{option.label}</span>
                {option.hint && (
                  <span className="hidden sm:inline text-[10px] opacity-75">
                    • {option.hint}
                  </span>
                )}
                <span className="text-[10px] font-mono opacity-75">({option.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Cards Grid */}
        {groupedByCategory.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-border-default text-center text-sm text-fg-muted">
            No skills match the selected proficiency tier.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    <div key={item.id} className="flex items-start justify-between gap-3">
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
      <div id="skills" className="pt-12 mt-12 border-t border-border-default scroll-mt-16">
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
