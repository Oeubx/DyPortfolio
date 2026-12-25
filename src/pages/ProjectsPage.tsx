import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Github, Layers, Play, X } from 'lucide-react';
import { ProjectItem, ProjectOrigin } from '../types';

interface ProjectsPageProps {
  projects: ProjectItem[];
}

type OriginFilter = 'all' | ProjectOrigin;

const ORIGIN_LABELS: Record<ProjectOrigin, string> = {
  commissioned: 'Commissioned',
  personal: 'Personally Made',
};

type ResolvedVideoSource =
  | { kind: 'embed'; src: string }
  | { kind: 'direct'; src: string };

function resolveVideoSource(rawUrl: string): ResolvedVideoSource {
  const trimmed = rawUrl.trim();

  // YouTube: watch?v=, youtu.be/, shorts/, embed/
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    return {
      kind: 'embed',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }

  // Vimeo: vimeo.com/<id>
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      kind: 'embed',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  // Loom: loom.com/share/<id> or loom.com/embed/<id>
  const loomMatch = trimmed.match(/loom\.com\/(?:share|embed)\/([A-Za-z0-9]+)/);
  if (loomMatch?.[1]) {
    return {
      kind: 'embed',
      src: `https://www.loom.com/embed/${loomMatch[1]}`,
    };
  }

  // Direct video file (.mp4, .webm, .ogg) or Supabase Storage URL
  return { kind: 'direct', src: trimmed };
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ projects }) => {
  const [selectedOrigin, setSelectedOrigin] = useState<OriginFilter>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [activeDemoProject, setActiveDemoProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!activeDemoProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDemoProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDemoProject]);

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

  const resolvedDemo = activeDemoProject?.demoVideoUrl
    ? resolveVideoSource(activeDemoProject.demoVideoUrl)
    : null;

  return (
    <section id="projects" className="py-20 border-b border-border-default">
      <div className="max-w-5xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col gap-6 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
                <Layers className="w-4 h-4" />
                <span>Engineered Systems</span>
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-fg-primary">
                Featured Projects
              </h2>
            </div>

            {/* Tier 1: Origin Segmented Control */}
            <div
              className="inline-flex flex-wrap items-center p-1 rounded-xl border border-border-default bg-bg-surface gap-1 self-start sm:self-auto"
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
                      ? 'bg-accent-bg text-accent-fg shadow-sm'
                      : 'text-fg-secondary hover:text-fg-primary'
                  }`}
                >
                  <span>{option.label}</span>
                  <span
                    className={`text-[10px] font-mono ${
                      selectedOrigin === option.id
                        ? 'opacity-75'
                        : 'text-fg-muted'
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
                    ? 'bg-accent-bg text-accent-fg'
                    : 'border border-border-default text-fg-secondary hover:text-fg-primary hover:border-border-strong'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Project Cards Grid */}
        {filteredProjects.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-border-default text-center text-sm text-fg-muted">
            No projects match the selected origin and tag filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((project) => {
              const origin: ProjectOrigin = project.origin ?? 'personal';
              const hasActions = Boolean(
                project.demoVideoUrl || project.githubUrl || project.liveUrl
              );

              return (
                <article
                  key={project.id}
                  className="p-6 rounded-2xl border border-border-default bg-bg-primary hover:border-border-strong transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-lg text-fg-primary">
                          {project.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
                              origin === 'commissioned'
                                ? 'bg-accent-bg text-accent-fg border-accent-bg'
                                : 'bg-bg-surface text-fg-secondary border-border-default'
                            }`}
                          >
                            {ORIGIN_LABELS[origin]}
                          </span>
                          {project.clientOrContext && (
                            <span className="text-[11px] text-fg-muted">
                              {project.clientOrContext}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-fg-secondary font-medium mb-4">
                      {project.subtitle}
                    </p>

                    {/* Bullets */}
                    <ul className="space-y-1.5 text-xs text-fg-secondary mb-5 list-disc list-inside">
                      {project.bullets.map((bullet, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4">
                    {/* Project Action Bar: Demo Video, Repository, Live Preview */}
                    {hasActions && (
                      <div className="flex flex-wrap items-center gap-2">
                        {project.demoVideoUrl && (
                          <button
                            type="button"
                            onClick={() => setActiveDemoProject(project)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shadow-sm"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Watch Demo</span>
                          </button>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                            title="Open GitHub Repository"
                          >
                            <Github className="w-3.5 h-3.5" />
                            <span>Repository</span>
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                            title="Open Live App"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Live</span>
                          </a>
                        )}
                      </div>
                    )}

                    {/* Tech Stack Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-4 border-t border-border-default">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-0.5 rounded text-[11px] font-mono border border-border-default text-fg-secondary bg-bg-surface"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Inline Demo Video Player Modal */}
      {activeDemoProject && resolvedDemo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-video-modal-title"
          onClick={() => setActiveDemoProject(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl border border-border-default bg-bg-primary p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveDemoProject(null)}
              className="absolute top-4 right-4 p-2 rounded-lg text-fg-muted hover:text-fg-primary hover:bg-bg-surface transition"
              aria-label="Close demo video modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-10 mb-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted mb-1">
                App Demo Video
              </div>
              <h3
                id="demo-video-modal-title"
                className="text-xl font-bold text-fg-primary"
              >
                {activeDemoProject.title}
              </h3>
              <p className="text-xs text-fg-muted mt-0.5">{activeDemoProject.subtitle}</p>
            </div>

            <div className="w-full aspect-video rounded-xl overflow-hidden border border-border-default bg-black">
              {resolvedDemo.kind === 'embed' ? (
                <iframe
                  src={resolvedDemo.src}
                  title={`${activeDemoProject.title} Demo Video`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={resolvedDemo.src}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {activeDemoProject.githubUrl && (
                  <a
                    href={activeDemoProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>Repository</span>
                  </a>
                )}
                {activeDemoProject.liveUrl && (
                  <a
                    href={activeDemoProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Live Preview</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveDemoProject(null)}
                className="px-4 py-2 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
