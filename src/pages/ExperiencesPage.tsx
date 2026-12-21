import React from 'react';
import { Briefcase, Calendar, MapPin, Pin } from 'lucide-react';
import { ExperienceItem, MAX_PINNED_EXPERIENCES } from '../types';

interface ExperiencesPageProps {
  experiences: ExperienceItem[];
}

export const ExperiencesPage: React.FC<ExperiencesPageProps> = ({ experiences }) => {
  const pinnedExperiences = experiences
    .filter((exp) => exp.isPinned)
    .slice(0, MAX_PINNED_EXPERIENCES);
  const pinnedIds = new Set(pinnedExperiences.map((exp) => exp.id));
  const timelineExperiences = experiences.filter((exp) => !pinnedIds.has(exp.id));

  return (
    <section id="experiences" className="py-20 border-b border-border-light dark:border-border-dark">
      <div className="max-w-4xl mx-auto px-6">
        {/* Section Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-zinc-500 mb-2">
            <Briefcase className="w-4 h-4" />
            <span>Career History</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-black dark:text-white">
            Experience & Leadership
          </h2>
        </div>

        {/* Pinned Experience Spotlight (up to 3) */}
        {pinnedExperiences.length > 0 && (
          <div className="mb-12 space-y-4">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider font-bold text-zinc-500">
              <Pin className="w-3.5 h-3.5" />
              <span>
                Pinned Experience ({pinnedExperiences.length}/{MAX_PINNED_EXPERIENCES})
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {pinnedExperiences.map((exp) => (
                <article
                  key={exp.id}
                  className="p-6 rounded-2xl border-2 border-black dark:border-white bg-surface-light/40 dark:bg-surface-dark/40"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-lg text-black dark:text-white tracking-tight">
                        {exp.title}
                      </h3>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-black dark:border-white text-[10px] font-semibold uppercase tracking-wider text-black dark:text-white">
                        <Pin className="w-2.5 h-2.5" />
                        Pinned
                      </span>
                      {exp.isCurrent && (
                        <span className="px-2 py-0.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[10px] font-semibold uppercase tracking-wider">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium shrink-0">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {exp.startDate} — {exp.endDate}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400 font-medium mb-4">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{exp.company}</span>
                    {exp.location && (
                      <span className="flex items-center gap-1 text-zinc-500">
                        <MapPin className="w-3 h-3" />
                        {exp.location}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 list-disc list-inside">
                    {exp.bullets.map((bullet, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {bullet}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {exp.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded text-[10px] font-mono border border-border-light dark:border-border-dark text-zinc-500 bg-background-light dark:bg-background-dark"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Timeline Stack */}
        {timelineExperiences.length > 0 && (
          <div className="space-y-10 border-l border-border-light dark:border-border-dark pl-6 sm:pl-8 ml-3">
            {timelineExperiences.map((exp) => (
              <div key={exp.id} className="relative group">
                {/* Timeline Indicator Dot */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-3 h-3 rounded-full border-2 border-background-light dark:bg-background-dark bg-black dark:bg-white" />

                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                  <h3 className="font-bold text-lg text-black dark:text-white tracking-tight">
                    {exp.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {exp.startDate} — {exp.endDate}
                    </span>
                    {exp.isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-black text-white dark:bg-white dark:text-black text-[10px] font-semibold uppercase tracking-wider">
                        Current
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400 font-medium mb-4">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{exp.company}</span>
                  {exp.location && (
                    <span className="flex items-center gap-1 text-zinc-500">
                      <MapPin className="w-3 h-3" />
                      {exp.location}
                    </span>
                  )}
                </div>

                {/* Achievement Bullets */}
                <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 list-disc list-inside">
                  {exp.bullets.map((bullet, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {bullet}
                    </li>
                  ))}
                </ul>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {exp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded text-[10px] font-mono border border-border-light dark:border-border-dark text-zinc-500 bg-surface-light dark:bg-surface-dark"
                    >
                      #{tag}
                    </span>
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
