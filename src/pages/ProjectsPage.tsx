import React, { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  ChevronDown,
  Download,
  ExternalLink,
  Github,
  Globe,
  Layers,
  Pin,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import {
  AppStatus,
  DEFAULT_PROJECT_TAGS,
  PROJECT_BUILD_MODE_META,
  ProjectBuildMode,
  ProjectItem,
  ProjectOrigin,
} from '../types';
import { normalizeProjectTags } from '../lib/adminValidation';

interface ProjectsPageProps {
  projects: ProjectItem[];
}

type OriginFilter = 'all' | ProjectOrigin;
type BuildModeFilter = 'all' | ProjectBuildMode;

const ORIGIN_LABELS: Record<ProjectOrigin, string> = {
  commissioned: 'Commissioned',
  personal: 'Personally Made',
  co_developer: 'Co-developer',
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

const getAppMonogram = (title: string): string => {
  const parts = title.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const isSkillProject = (tags: string[]): boolean =>
  normalizeProjectTags(tags).some((t) => t.trim().toLowerCase() === 'agent skills');

const ProjectAppIcon: React.FC<{ iconUrl?: string; name: string; isSkill?: boolean }> = ({
  iconUrl,
  name,
  isSkill = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const src = (iconUrl || '').trim();

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={`${name} icon`}
        onError={() => setHasError(true)}
        className="w-11 h-11 rounded-xl object-cover border border-border-default bg-bg-surface shrink-0"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="w-11 h-11 rounded-xl border border-border-default bg-bg-surface text-fg-primary font-bold text-xs tracking-tight inline-flex items-center justify-center shrink-0 select-none"
    >
      {isSkill ? <Bot className="w-5 h-5" /> : getAppMonogram(name)}
    </span>
  );
};

const TooltipWrap: React.FC<{
  label: string;
  align?: 'start' | 'end';
  children: React.ReactNode;
}> = ({ label, align = 'start', children }) => (
  <span className="relative inline-flex group">
    {children}
    <span
      role="tooltip"
      className={`pointer-events-none absolute bottom-full mb-2 px-2.5 py-1 rounded-md bg-accent-bg text-accent-fg text-[11px] font-medium whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 z-20 ${
        align === 'end'
          ? 'right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2'
          : 'left-0 sm:left-1/2 sm:-translate-x-1/2'
      }`}
    >
      {label}
    </span>
  </span>
);

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ projects }) => {
  const [selectedOrigin, setSelectedOrigin] = useState<OriginFilter>('all');
  const [selectedBuildMode, setSelectedBuildMode] = useState<BuildModeFilter>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const [showAllTagFilters, setShowAllTagFilters] = useState<boolean>(false);
  const [expandedTagProjectIds, setExpandedTagProjectIds] = useState<Record<string, boolean>>({});
  const [activeDemoProject, setActiveDemoProject] = useState<ProjectItem | null>(null);

  const activeFilterCount =
    (selectedOrigin !== 'all' ? 1 : 0) +
    (selectedBuildMode !== 'all' ? 1 : 0) +
    (selectedTag !== 'all' ? 1 : 0);

  const toggleProjectTags = (id: string) => {
    setExpandedTagProjectIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
    const coDeveloper = projects.filter((p) => (p.origin ?? 'personal') === 'co_developer').length;
    return {
      all: projects.length,
      commissioned,
      personal,
      coDeveloper,
    };
  }, [projects]);

  // Tier 1: Filter by project origin
  const originFiltered = useMemo(() => {
    if (selectedOrigin === 'all') return projects;
    return projects.filter((p) => (p.origin ?? 'personal') === selectedOrigin);
  }, [projects, selectedOrigin]);

  const buildModeCounts = useMemo(() => {
    const manual = originFiltered.filter((p) => (p.buildMode ?? 'manual') === 'manual').length;
    const aiAssisted = originFiltered.filter((p) => (p.buildMode ?? 'manual') === 'ai_assisted').length;
    return {
      all: originFiltered.length,
      manual,
      aiAssisted,
    };
  }, [originFiltered]);

  // Tier 1.5: Filter by build mode (Manual vs AI-Assisted)
  const buildModeFiltered = useMemo(() => {
    if (selectedBuildMode === 'all') return originFiltered;
    return originFiltered.filter((p) => (p.buildMode ?? 'manual') === selectedBuildMode);
  }, [originFiltered, selectedBuildMode]);

  // Tier 2: Derive normalized, deduplicated tags partitioned into primary presets + extra tags
  const { primaryTags, extraTags } = useMemo(() => {
    const allUnique = normalizeProjectTags(buildModeFiltered.flatMap((p) => p.tags));
    const lowerMap = new Map<string, string>(allUnique.map((t) => [t.toLowerCase(), t]));
    const primary: string[] = ['all'];
    const usedLower = new Set<string>();

    for (const preset of DEFAULT_PROJECT_TAGS) {
      const matched = lowerMap.get(preset.toLowerCase());
      if (matched) {
        primary.push(matched);
        usedLower.add(preset.toLowerCase());
      }
    }

    const extras = allUnique.filter((t) => !usedLower.has(t.toLowerCase()));
    if (primary.length === 1 && extras.length > 0) {
      return {
        primaryTags: ['all', ...extras.slice(0, 6)],
        extraTags: extras.slice(6),
      };
    }

    return { primaryTags: primary, extraTags: extras };
  }, [buildModeFiltered]);

  const handleOriginChange = (origin: OriginFilter) => {
    setSelectedOrigin(origin);
    const nextOriginProjects =
      origin === 'all'
        ? projects
        : projects.filter((p) => (p.origin ?? 'personal') === origin);
    const nextBuildProjects =
      selectedBuildMode === 'all'
        ? nextOriginProjects
        : nextOriginProjects.filter((p) => (p.buildMode ?? 'manual') === selectedBuildMode);
    const nextTags = new Set(
      normalizeProjectTags(nextBuildProjects.flatMap((p) => p.tags)).map((t) => t.toLowerCase())
    );
    if (selectedTag !== 'all' && !nextTags.has(selectedTag.toLowerCase())) {
      setSelectedTag('all');
    }
  };

  const handleBuildModeChange = (mode: BuildModeFilter) => {
    setSelectedBuildMode(mode);
    const nextBuildProjects =
      mode === 'all'
        ? originFiltered
        : originFiltered.filter((p) => (p.buildMode ?? 'manual') === mode);
    const nextTags = new Set(
      normalizeProjectTags(nextBuildProjects.flatMap((p) => p.tags)).map((t) => t.toLowerCase())
    );
    if (selectedTag !== 'all' && !nextTags.has(selectedTag.toLowerCase())) {
      setSelectedTag('all');
    }
  };

  // Tier 2 filter applied on top of Tier 1 & Build Mode, keeping pinned projects first
  const filteredProjects = useMemo(() => {
    const base =
      selectedTag === 'all'
        ? buildModeFiltered
        : buildModeFiltered.filter((p) =>
            normalizeProjectTags(p.tags).some(
              (t) => t.toLowerCase() === selectedTag.toLowerCase()
            )
          );
    return [...base].sort(
      (a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned))
    );
  }, [buildModeFiltered, selectedTag]);

  const tierOneOptions: Array<{ id: OriginFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: originCounts.all },
    { id: 'commissioned', label: 'Commissioned', count: originCounts.commissioned },
    { id: 'personal', label: 'Personally Made', count: originCounts.personal },
    { id: 'co_developer', label: 'Co-developer', count: originCounts.coDeveloper },
  ];

  const buildModeOptions: Array<{ id: BuildModeFilter; label: string; count: number }> = [
    { id: 'all', label: 'All Builds', count: buildModeCounts.all },
    { id: 'manual', label: PROJECT_BUILD_MODE_META.manual.label, count: buildModeCounts.manual },
    {
      id: 'ai_assisted',
      label: PROJECT_BUILD_MODE_META.ai_assisted.label,
      count: buildModeCounts.aiAssisted,
    },
  ];

  const resolvedDemo = activeDemoProject?.demoVideoUrl
    ? resolveVideoSource(activeDemoProject.demoVideoUrl)
    : null;

  const activeDemoIsInactive = activeDemoProject?.appStatus === 'inactive';

  return (
    <section id="projects" className="py-20 border-b border-border-default scroll-mt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col gap-5 mb-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
                <Layers className="w-4 h-4" />
                <span>Engineered Systems</span>
              </div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-extrabold tracking-tight text-fg-primary">
                  Featured Projects
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold border border-border-default bg-bg-surface text-fg-secondary">
                  {activeFilterCount > 0
                    ? `${filteredProjects.length} / ${projects.length}`
                    : projects.length}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeFilterCount > 0 && !filtersOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOrigin('all');
                    setSelectedBuildMode('all');
                    setSelectedTag('all');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border-default text-xs font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                aria-controls="projects-filter-panel"
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition ${
                  filtersOpen || activeFilterCount > 0
                    ? 'border-border-strong bg-bg-surface text-fg-primary'
                    : 'border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:bg-bg-surface'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-accent-bg text-accent-fg text-[10px] font-bold">
                    {activeFilterCount}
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

          {/* Collapsible Filter Panel */}
          {filtersOpen && (
            <div
              id="projects-filter-panel"
              className="p-4 rounded-2xl border border-border-default bg-bg-surface/40 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="inline-flex flex-wrap items-center p-1 rounded-xl border border-border-default bg-bg-primary gap-1"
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
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                        selectedOrigin === option.id
                          ? 'bg-accent-bg text-accent-fg shadow-sm'
                          : 'text-fg-secondary hover:text-fg-primary'
                      }`}
                    >
                      <span>{option.label}</span>
                      <span
                        className={`text-[10px] font-mono ${
                          selectedOrigin === option.id ? 'opacity-75' : 'text-fg-muted'
                        }`}
                      >
                        ({option.count})
                      </span>
                    </button>
                  ))}
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrigin('all');
                      setSelectedBuildMode('all');
                      setSelectedTag('all');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-secondary hover:text-fg-primary transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear filters</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                  Build:
                </span>
                <div
                  className="inline-flex flex-wrap items-center p-1 rounded-xl border border-border-default bg-bg-primary gap-1"
                  role="tablist"
                  aria-label="Filter projects by build mode"
                >
                  {buildModeOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      role="tab"
                      aria-selected={selectedBuildMode === option.id}
                      onClick={() => handleBuildModeChange(option.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                        selectedBuildMode === option.id
                          ? 'bg-accent-bg text-accent-fg shadow-sm'
                          : 'text-fg-secondary hover:text-fg-primary'
                      }`}
                    >
                      <span>{option.label}</span>
                      <span
                        className={`text-[10px] font-mono ${
                          selectedBuildMode === option.id ? 'opacity-75' : 'text-fg-muted'
                        }`}
                      >
                        ({option.count})
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {(primaryTags.length > 1 || extraTags.length > 0) && (
                <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter projects by tag">
                  {(showAllTagFilters
                    ? [...primaryTags, ...extraTags]
                    : [
                        ...primaryTags,
                        ...(selectedTag !== 'all' &&
                        extraTags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
                          ? [selectedTag]
                          : []),
                      ]
                  ).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className={`min-h-10 sm:min-h-0 px-3 py-1 rounded-full text-xs font-medium transition ${
                        selectedTag.toLowerCase() === tag.toLowerCase()
                          ? 'bg-accent-bg text-accent-fg'
                          : 'border border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:border-border-strong'
                      }`}
                    >
                      {tag === 'all' ? 'All' : tag}
                    </button>
                  ))}

                  {extraTags.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAllTagFilters((prev) => !prev)}
                      aria-expanded={showAllTagFilters}
                      className="min-h-10 sm:min-h-0 px-3 py-1 rounded-full text-xs font-semibold border border-dashed border-border-strong text-fg-muted hover:text-fg-primary hover:bg-bg-primary transition"
                    >
                      {showAllTagFilters ? 'Show less' : `+${extraTags.length} more`}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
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
              const buildMode: ProjectBuildMode = project.buildMode ?? 'manual';
              const isSkill = isSkillProject(project.tags);
              const appStatus: AppStatus = project.appStatus ?? 'active';
              const isInactive = !isSkill && appStatus === 'inactive';
              const areTagsExpanded = Boolean(expandedTagProjectIds[project.id]);
              const displayTags = normalizeProjectTags([
                ...project.tags,
                ...project.techStack,
              ]);
              const demoUrl = (project.demoVideoUrl || '').trim();
              const websiteUrl = (project.liveUrl || '').trim();
              const installUrl = (project.installUrl || '').trim();
              const githubUrl = (project.githubUrl || '').trim();
              const description = (project.description || project.subtitle || '').trim();
              const hasAnyAction = Boolean(demoUrl || websiteUrl || installUrl || githubUrl);

              return (
                <article
                  key={project.id}
                  className={`p-6 rounded-2xl border bg-bg-primary hover:border-border-strong transition flex flex-col justify-between ${
                    project.isPinned
                      ? 'border-accent-bg/70 bg-bg-surface/30'
                      : 'border-border-default'
                  }`}
                >
                  <div>
                    {/* Header: App Icon + Name + Status Badge */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <ProjectAppIcon
                          iconUrl={project.iconUrl}
                          name={project.title}
                          isSkill={isSkill}
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-lg text-fg-primary leading-tight">
                              {project.title}
                            </h3>
                            {project.isPinned && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-accent-bg text-[10px] font-semibold uppercase tracking-wider text-fg-primary">
                                <Pin className="w-2.5 h-2.5" />
                                Pinned
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
                                origin === 'commissioned'
                                  ? 'bg-accent-bg text-accent-fg border-accent-bg'
                                  : origin === 'co_developer'
                                  ? 'bg-bg-surface text-fg-primary border-border-strong'
                                  : 'bg-bg-surface text-fg-secondary border-border-default'
                              }`}
                            >
                              {ORIGIN_LABELS[origin]}
                            </span>
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
                                buildMode === 'ai_assisted'
                                  ? 'border-dashed border-border-strong bg-bg-surface text-fg-primary'
                                  : 'border-border-default bg-bg-primary text-fg-secondary'
                              }`}
                            >
                              {PROJECT_BUILD_MODE_META[buildMode].label}
                            </span>
                            {project.role && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border border-border-default bg-bg-primary text-fg-secondary">
                                {project.role}
                              </span>
                            )}
                            {project.clientOrContext && (
                              <span className="text-[11px] text-fg-muted truncate">
                                {project.clientOrContext}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* App Status Pill (hidden for Agent Skills projects) */}
                      {!isSkill && (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border shrink-0 ${
                            isInactive
                              ? 'border-dashed border-border-default bg-bg-primary text-fg-muted'
                              : 'border-border-strong bg-bg-surface text-fg-primary'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 rounded-full ${
                              isInactive
                                ? 'border border-fg-muted bg-transparent'
                                : 'bg-fg-primary'
                            }`}
                          />
                          <span>{isInactive ? 'Inactive' : 'Active'}</span>
                        </span>
                      )}
                    </div>

                    {/* App Description */}
                    {description && (
                      <p className="text-xs text-fg-secondary leading-relaxed mb-4">
                        {description}
                      </p>
                    )}

                    {/* Always-Visible Bulleted Details */}
                    {project.bullets.length > 0 && (
                      <ul className="mb-5 space-y-1.5 text-xs text-fg-secondary list-disc list-inside">
                        {project.bullets.map((bullet, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="space-y-4">
                    {/* Unified Left-Aligned Action Bar */}
                    {hasAnyAction && (
                      <div className="flex flex-wrap items-center gap-2">
                        {demoUrl && (
                          <button
                            type="button"
                            onClick={() => setActiveDemoProject(project)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shadow-sm"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Demo Video</span>
                          </button>
                        )}

                        {websiteUrl && (
                          isInactive ? (
                            <TooltipWrap label="Unavailable — App is inactive">
                              <button
                                type="button"
                                aria-disabled="true"
                                onClick={(e) => e.preventDefault()}
                                className="inline-flex items-center gap-1.5 min-h-10 sm:min-h-8 px-3 py-1.5 rounded-lg border border-dashed border-border-default text-xs font-semibold text-status-disabled opacity-55 cursor-not-allowed"
                              >
                                <Globe className="w-3.5 h-3.5" />
                                <span>Website</span>
                              </button>
                            </TooltipWrap>
                          ) : (
                            <TooltipWrap label="Open Website in new window">
                              <a
                                href={websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 min-h-10 sm:min-h-8 px-3 py-1.5 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-fg-primary hover:bg-bg-surface hover:border-border-strong transition"
                              >
                                <Globe className="w-3.5 h-3.5" />
                                <span>Website</span>
                              </a>
                            </TooltipWrap>
                          )
                        )}

                        {installUrl && (
                          <TooltipWrap label="Open Installation Link in new window">
                            <a
                              href={installUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 min-h-10 sm:min-h-8 px-3 py-1.5 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-fg-primary hover:bg-bg-surface hover:border-border-strong transition"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Install</span>
                            </a>
                          </TooltipWrap>
                        )}

                        {githubUrl && (
                          <TooltipWrap label="Go to GitHub">
                            <a
                              href={githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Go to GitHub"
                              className="inline-flex items-center gap-1.5 min-h-10 sm:min-h-8 px-3 py-1.5 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-fg-primary hover:bg-bg-surface hover:border-border-strong transition"
                            >
                              <Github className="w-3.5 h-3.5" />
                              <span>GitHub</span>
                            </a>
                          </TooltipWrap>
                        )}
                      </div>
                    )}

                    {/* Collapsible Project Tags & Tech Stack (below action buttons) */}
                    {displayTags.length > 0 && (
                      <div className="pt-3.5 border-t border-border-default space-y-2.5">
                        <button
                          type="button"
                          onClick={() => toggleProjectTags(project.id)}
                          aria-expanded={areTagsExpanded}
                          aria-controls={`project-tags-${project.id}`}
                          className="inline-flex items-center gap-1.5 min-h-9 sm:min-h-0 text-xs font-semibold text-fg-secondary hover:text-fg-primary transition"
                        >
                          <Tag className="w-3 h-3" />
                          <span>
                            {areTagsExpanded
                              ? 'Hide Tags'
                              : `Show Tags (${displayTags.length})`}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-150 ${
                              areTagsExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {areTagsExpanded && (
                          <div
                            id={`project-tags-${project.id}`}
                            className="flex flex-wrap gap-1.5"
                          >
                            {displayTags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-0.5 rounded text-[11px] font-mono border border-border-default text-fg-secondary bg-bg-surface"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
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
            className="relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-border-default bg-bg-primary p-4 sm:p-6 shadow-2xl"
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
              <p className="text-xs text-fg-muted mt-0.5">
                {activeDemoProject.description || activeDemoProject.subtitle}
              </p>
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
                  <TooltipWrap label="Go to GitHub">
                    <a
                      href={activeDemoProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Go to GitHub"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  </TooltipWrap>
                )}
                {activeDemoProject.liveUrl && !activeDemoIsInactive && (
                  <a
                    href={activeDemoProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Website</span>
                  </a>
                )}
                {activeDemoProject.installUrl && (
                  <a
                    href={activeDemoProject.installUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Install</span>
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
