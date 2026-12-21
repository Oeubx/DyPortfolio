import React, { useMemo, useState } from 'react';
import { ExternalLink, Github, Layers } from 'lucide-react';
import { ProjectItem, ProjectOrigin } from '../types';

interface ProjectsPageProps {
  projects: ProjectItem[];
}

type OriginFilter = 'all' | ProjectOrigin;

const ORIGIN_LABELS: Record<ProjectOrigin, string> = {
  commissioned: 'Commissioned',
  personal: 'Personally Made',
};

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ projects }) => {
  const [selectedOrigin, setSelectedOrigin] = useState<OriginFilter>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const originCounts = useMemo(() => {
    const commissioned = projects.filter((p) => (p.origin ?? 'personal') === 'commissioned').length;
    const personal = projects.filter((p) => (p.origin ?? 'personal') === 'personal').length;
    return {
      all: projects.length,
      commissioned,
      personal,
    };
  }, [projects]);

  // Tier 1: Filter by project origin
  const originFiltered = useMemo(() => {
    if (selectedOrigin === 'all') return projects;
    return projects.filter((p) => (p.origin ?? 'personal') === selectedOrigin);
  }, [projects, selectedOrigin]);

  // Tier 2: Derive unique domain/tech tags from the active Tier-1 selection
  const availableTags = useMemo(() => {
    return ['all', ...Array.from(new Set(originFiltered.flatMap((p) => p.tags)))];
  }, [originFiltered]);

  const handleOriginChange = (origin: OriginFilter) => {
    setSelectedOrigin(origin);
    const nextOriginProjects =
      origin === 'all'
        ? projects
        : projects.filter((p) => (p.origin ?? 'personal') === origin);
    const nextTags = new Set(nextOriginProjects.flatMap((p) => p.tags));
    if (selectedTag !== 'all' && !nextTags.has(selectedTag)) {
      setSelectedTag('all');
    }
  };

  // Tier 2 filter applied on top of Tier 1
  const filteredProjects = useMemo(() => {
    if (selectedTag === 'all') return originFiltered;
    return originFiltered.filter((p) => p.tags.includes(selectedTag));
  }, [originFiltered, selectedTag]);

  const tierOneOptions: Array<{ id: OriginFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: originCounts.all },
    { id: 'commissioned', label: 'Commissioned', count: originCounts.commissioned },
    { id: 'personal', label: 'Personally Made', count: originCounts.personal },
  ];

  return (
    <section id="projects" className="py-20 border-b border-border-light dark:border-border-dark">
      <div className="max-w-5xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col gap-6 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-zinc-500 mb-2">
                <Layers className="w-4 h-4" />
                <span>Engineered Systems</span>
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-black dark:text-white">
                Featured Projects
              </h2>
            </div>

            {/* Tier 1: Origin Segmented Control */}
            <div
              className="inline-flex flex-wrap items-center p-1 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark gap-1 self-start sm:self-auto"
              role="tablist"
              aria-label="Filter projects by origin"
            >
              {tierOneOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedOrigin === option.id}
                  onClick={() => handleOriginChange(option.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                    selectedOrigin === option.id
                      ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <span>{option.label}</span>
                  <span
                    className={`text-[10px] font-mono ${
                      selectedOrigin === option.id
                        ? 'text-zinc-300 dark:text-zinc-600'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    ({option.count})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Tier 2: Dynamically Scoped Domain / Tech Tags */}
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter projects by tag">
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition ${
                  selectedTag === tag
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : 'border border-border-light dark:border-border-dark text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-border-light dark:border-border-dark text-center text-sm text-zinc-500">
            No projects match the selected origin and tag filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((project) => {
              const origin: ProjectOrigin = project.origin ?? 'personal';
              return (
                <article
                  key={project.id}
                  className="p-6 rounded-2xl border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark hover:border-zinc-400 dark:hover:border-zinc-600 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-lg text-black dark:text-white">
                          {project.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
                              origin === 'commissioned'
                                ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                                : 'bg-surface-light dark:bg-surface-dark text-zinc-700 dark:text-zinc-300 border-border-light dark:border-border-dark'
                            }`}
                          >
                            {ORIGIN_LABELS[origin]}
                          </span>
                          {project.clientOrContext && (
                            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              {project.clientOrContext}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-500 shrink-0">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-black dark:hover:text-white transition"
                            title="GitHub Repository"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-black dark:hover:text-white transition"
                            title="Live Preview"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium mb-4">
                      {project.subtitle}
                    </p>

                    {/* Bullets */}
                    <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 mb-6 list-disc list-inside">
                      {project.bullets.map((bullet, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech Stack Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-border-light dark:border-border-dark">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded text-[11px] font-mono border border-border-light dark:border-border-dark text-zinc-700 dark:text-zinc-300 bg-surface-light dark:bg-surface-dark"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
