import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Download,
  Palette,
  RefreshCw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { portfolioConfig } from '../../../portfolio.config';
import { resolvePersonalContact } from '../../lib/contactSettings';
import {
  CertificateItem,
  ContactSettings,
  EducationItem,
  ExperienceItem,
  PersonalDetailItem,
  ProjectItem,
  ResumeDesignTemplate,
  ResumeExportFormat,
  ResumePageMode,
  ResumeProjectsLayout,
  SkillCategory,
} from '../../types';
import { pdf } from '@react-pdf/renderer';
import { ResumeDataPayload, ResumePDFDocument } from './ResumePDF';
import { ResumePreviewMetrics } from './ResumePreview';
import { matchResumeToRoleQuery } from '../../lib/resumeMatcher';

interface ResumeBuilderProps {
  initialExperiences: ExperienceItem[];
  initialProjects: ProjectItem[];
  initialSkills: SkillCategory[];
  initialEducation: EducationItem[];
  initialCertificates: CertificateItem[];
  initialPersonalDetails: PersonalDetailItem[];
  contactSettings?: ContactSettings | null;
  avatarUrl?: string | null;
  includeAvatar: boolean;
  onIncludeAvatarChange: (v: boolean) => void;
  density: 'compact' | 'standard' | 'relaxed';
  onDensityChange: (d: 'compact' | 'standard' | 'relaxed') => void;
  pageMode: ResumePageMode;
  onPageModeChange: (mode: ResumePageMode) => void;
  designTemplate: ResumeDesignTemplate;
  onDesignTemplateChange: (t: ResumeDesignTemplate) => void;
  projectsLayout: ResumeProjectsLayout;
  onProjectsLayoutChange: (layout: ResumeProjectsLayout) => void;
  pairSkillsWithEducation: boolean;
  onPairSkillsWithEducationChange: (v: boolean) => void;
  exportFormat: ResumeExportFormat;
  onExportFormatChange: (f: ResumeExportFormat) => void;
  previewMetrics: ResumePreviewMetrics;
  onPayloadChange: (payload: ResumeDataPayload) => void;
  onDownloadTriggered?: (presetName: string, selectedCount: number) => Promise<void>;
}

type SectionKey =
  | 'titles'
  | 'skills'
  | 'experiences'
  | 'projects'
  | 'education'
  | 'certificates'
  | 'details';

const DESIGN_OPTIONS: Array<{
  id: ResumeDesignTemplate;
  label: string;
  desc: string;
  swatches: [string, string];
}> = [
  { id: 'classic-bw', label: 'Plain B&W', desc: 'Pure ATS monochrome', swatches: ['#09090B', '#E4E4E7'] },
  { id: 'navy-banner', label: 'Executive Navy', desc: 'Navy header + slate sidebar', swatches: ['#0F1E36', '#CBD5E1'] },
  { id: 'slate-editorial', label: 'Classic Slate', desc: 'Subtle slate accent rule', swatches: ['#1E293B', '#94A3B8'] },
  { id: 'teal-minimal', label: 'Modern Teal', desc: 'Restrained forest-teal', swatches: ['#115E59', '#99F6E4'] },
];

const QUICK_ROLE_CHIPS = [
  'Full Stack Development',
  'Frontend Engineering',
  'Backend & Systems',
];

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({
  initialExperiences,
  initialProjects,
  initialSkills,
  initialEducation,
  initialCertificates,
  initialPersonalDetails,
  contactSettings,
  avatarUrl,
  includeAvatar,
  onIncludeAvatarChange,
  density,
  onDensityChange,
  pageMode,
  onPageModeChange,
  designTemplate,
  onDesignTemplateChange,
  projectsLayout,
  onProjectsLayoutChange,
  pairSkillsWithEducation,
  onPairSkillsWithEducationChange,
  exportFormat,
  onExportFormatChange,
  previewMetrics,
  onPayloadChange,
  onDownloadTriggered,
}) => {
  const [activeTab, setActiveTab] = useState<'content' | 'style'>('content');
  const [roleQuery, setRoleQuery] = useState<string>('');
  const [activeFilterLabel, setActiveFilterLabel] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const availableTitles = useMemo(
    () => resolvePersonalContact(contactSettings).titles,
    [contactSettings]
  );

  // Master section inclusion toggles (all ON by default = include everything)
  const [includedSections, setIncludedSections] = useState<Record<SectionKey, boolean>>({
    titles: true,
    skills: true,
    experiences: true,
    projects: true,
    education: true,
    certificates: true,
    details: true,
  });

  // Which checked section's item list is currently expanded (keeps UI uncluttered)
  const [expandedSection, setExpandedSection] = useState<SectionKey | null>(null);

  // Granular item selections
  const [selectedTitles, setSelectedTitles] = useState<Set<string>>(
    () => new Set(availableTitles)
  );
  const [selectedExpIds, setSelectedExpIds] = useState<Set<string>>(
    () => new Set(initialExperiences.map((e) => e.id))
  );
  const [selectedProjectIds, setSelectedProjectIds] = useState<Set<string>>(
    () => new Set(initialProjects.map((p) => p.id))
  );
  const [selectedSkillCategories, setSelectedSkillCategories] = useState<Set<string>>(
    () => new Set(initialSkills.map((s) => s.category))
  );
  const [selectedEducationIds, setSelectedEducationIds] = useState<Set<string>>(
    () => new Set(initialEducation.map((ed) => ed.id))
  );
  const [selectedCertIds, setSelectedCertIds] = useState<Set<string>>(
    () => new Set(initialCertificates.map((c) => c.id))
  );
  const [selectedDetailIds, setSelectedDetailIds] = useState<Set<string>>(
    () => new Set(initialPersonalDetails.map((d) => d.id))
  );

  // Sync upstream Supabase data changes
  useEffect(() => {
    setSelectedTitles(new Set(availableTitles));
  }, [availableTitles]);
  useEffect(() => {
    setSelectedExpIds(new Set(initialExperiences.map((e) => e.id)));
  }, [initialExperiences]);
  useEffect(() => {
    setSelectedProjectIds(new Set(initialProjects.map((p) => p.id)));
  }, [initialProjects]);
  useEffect(() => {
    setSelectedSkillCategories(new Set(initialSkills.map((s) => s.category)));
  }, [initialSkills]);
  useEffect(() => {
    setSelectedEducationIds(new Set(initialEducation.map((ed) => ed.id)));
  }, [initialEducation]);
  useEffect(() => {
    setSelectedCertIds(new Set(initialCertificates.map((c) => c.id)));
  }, [initialCertificates]);
  useEffect(() => {
    setSelectedDetailIds(new Set(initialPersonalDetails.map((d) => d.id)));
  }, [initialPersonalDetails]);

  const buildActivePayload = (
    sections = includedSections,
    titlesSet = selectedTitles,
    expIds = selectedExpIds,
    projIds = selectedProjectIds,
    skillCats = selectedSkillCategories,
    eduIds = selectedEducationIds,
    certIds = selectedCertIds,
    detailIds = selectedDetailIds
  ): ResumeDataPayload => ({
    selectedTitles: sections.titles
      ? availableTitles.filter((t) => titlesSet.has(t))
      : [],
    experiences: sections.experiences
      ? initialExperiences.filter((e) => expIds.has(e.id))
      : [],
    projects: sections.projects
      ? initialProjects.filter((p) => projIds.has(p.id))
      : [],
    skills: sections.skills
      ? initialSkills.filter((s) => skillCats.has(s.category))
      : [],
    education: sections.education
      ? initialEducation.filter((ed) => eduIds.has(ed.id))
      : [],
    certificates: sections.certificates
      ? initialCertificates.filter((c) => certIds.has(c.id))
      : [],
    personalDetails: sections.details
      ? initialPersonalDetails.filter((d) => detailIds.has(d.id))
      : [],
  });

  // Push active payload whenever selections or master section toggles change
  useEffect(() => {
    onPayloadChange(buildActivePayload());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    includedSections,
    selectedTitles,
    availableTitles,
    selectedExpIds,
    selectedProjectIds,
    selectedSkillCategories,
    selectedEducationIds,
    selectedCertIds,
    selectedDetailIds,
    initialExperiences,
    initialProjects,
    initialSkills,
    initialEducation,
    initialCertificates,
    initialPersonalDetails,
  ]);

  const handleToggleSection = (key: SectionKey) => {
    setIncludedSections((prev) => {
      const nextVal = !prev[key];
      if (nextVal) {
        setExpandedSection(key);
      } else if (expandedSection === key) {
        setExpandedSection(null);
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const toggleInSet = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    id: string
  ) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Smart NLP role filter
  const applySmartRoleFilter = (queryToApply: string) => {
    const trimmed = queryToApply.trim();
    setRoleQuery(trimmed);

    if (!trimmed) {
      handleResetAll();
      return;
    }

    const match = matchResumeToRoleQuery(trimmed, {
      experiences: initialExperiences,
      projects: initialProjects,
      skills: initialSkills,
      certificates: initialCertificates,
      personalDetails: initialPersonalDetails,
    });

    setSelectedExpIds(match.expIds);
    setSelectedProjectIds(match.projectIds);
    setSelectedSkillCategories(match.skillCategories);
    setSelectedEducationIds(new Set(initialEducation.map((ed) => ed.id)));
    setSelectedCertIds(match.certIds);
    setSelectedDetailIds(match.detailIds);

    setIncludedSections({
      titles: availableTitles.length > 0,
      skills: match.skillCategories.size > 0,
      experiences: match.expIds.size > 0,
      projects: match.projectIds.size > 0,
      education: initialEducation.length > 0,
      certificates: match.certIds.size > 0,
      details: match.detailIds.size > 0,
    });

    setActiveFilterLabel(`${trimmed} (${match.totalMatched} matched)`);
  };

  const handleResetAll = () => {
    setRoleQuery('');
    setActiveFilterLabel(null);
    setIncludedSections({
      titles: true,
      skills: true,
      experiences: true,
      projects: true,
      education: true,
      certificates: true,
      details: true,
    });
    setSelectedTitles(new Set(availableTitles));
    setSelectedExpIds(new Set(initialExperiences.map((e) => e.id)));
    setSelectedProjectIds(new Set(initialProjects.map((p) => p.id)));
    setSelectedSkillCategories(new Set(initialSkills.map((s) => s.category)));
    setSelectedEducationIds(new Set(initialEducation.map((ed) => ed.id)));
    setSelectedCertIds(new Set(initialCertificates.map((c) => c.id)));
    setSelectedDetailIds(new Set(initialPersonalDetails.map((d) => d.id)));
    onProjectsLayoutChange('two-col');
    onPairSkillsWithEducationChange(true);
    onIncludeAvatarChange(true);
  };

  // Smart 1-Page Auto-Fit helper
  const handleAutoFitOnePage = () => {
    onDensityChange('compact');
    // Progressively trim lower-priority optional items if still crowded
    if (previewMetrics.fillPercent > 115) {
      setIncludedSections((prev) => ({ ...prev, details: false }));
    }
    if (previewMetrics.fillPercent > 125 && initialExperiences.length > 2) {
      const topExps = initialExperiences.slice(0, 2).map((e) => e.id);
      setSelectedExpIds(new Set(topExps));
    }
    if (previewMetrics.fillPercent > 130 && initialProjects.length > 2) {
      const topProjs = initialProjects.slice(0, 2).map((p) => p.id);
      setSelectedProjectIds(new Set(topProjs));
    }
  };

  const activePayload = buildActivePayload();
  const activeEducationCount = activePayload.education?.length ?? 0;
  const totalSelectedContentItems =
    activePayload.experiences.length +
    activePayload.projects.length +
    activePayload.skills.length +
    activeEducationCount +
    activePayload.certificates.length +
    activePayload.personalDetails.length;
  const isResumeEmpty = totalSelectedContentItems === 0;
  const hasCoreSection =
    activePayload.experiences.length > 0 ||
    activePayload.projects.length > 0 ||
    activePayload.skills.length > 0 ||
    activeEducationCount > 0;

  const exportPayload = async (
    payload: ResumeDataPayload,
    telemetryLabel: string,
    exportAvatarUrl: string | null | undefined,
    layoutOverride?: {
      projectsLayout: ResumeProjectsLayout;
      pairSkillsWithEducation: boolean;
    }
  ) => {
    setIsExporting(true);
    try {
      const selectedTotal =
        payload.experiences.length +
        payload.projects.length +
        payload.skills.length +
        (payload.education?.length ?? 0) +
        payload.certificates.length;

      if (onDownloadTriggered) {
        await onDownloadTriggered(telemetryLabel, selectedTotal);
      }

      const activeProjectsLayout = layoutOverride?.projectsLayout ?? projectsLayout;
      const activePairSkillsEdu =
        layoutOverride?.pairSkillsWithEducation ?? pairSkillsWithEducation;

      const baseName = `${portfolioConfig.personal.name.replace(/\s+/g, '_')}_Resume`;
      let blob: Blob;
      let filename: string;

      if (exportFormat === 'docx') {
        const { generateResumeDocxBlob } = await import('./resumeDocx');
        blob = await generateResumeDocxBlob(payload, designTemplate, contactSettings, {
          projectsLayout: activeProjectsLayout,
          pairSkillsWithEducation: activePairSkillsEdu,
        });
        filename = `${baseName}.docx`;
      } else {
        const doc = (
          <ResumePDFDocument
            data={payload}
            pageMode={pageMode}
            designTemplate={designTemplate}
            projectsLayout={activeProjectsLayout}
            pairSkillsWithEducation={activePairSkillsEdu}
            avatarUrl={exportAvatarUrl}
            contactSettings={contactSettings}
          />
        );
        blob = await pdf(doc).toBlob();
        filename = `${baseName}.pdf`;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to generate resume:', err);
      alert('Could not export resume. Please check your browser console.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = async () => {
    if (isResumeEmpty) return;
    const label = activeFilterLabel
      ? `Smart: ${activeFilterLabel} (${exportFormat.toUpperCase()})`
      : `Basic Default (${designTemplate} / ${exportFormat.toUpperCase()})`;
    await exportPayload(activePayload, label, includeAvatar ? avatarUrl : null);
  };

  const handleDownloadDefaultCv = async () => {
    const defaultPayload: ResumeDataPayload = {
      experiences: initialExperiences,
      projects: initialProjects,
      skills: initialSkills,
      education: initialEducation,
      certificates: initialCertificates,
      personalDetails: initialPersonalDetails,
    };
    const label = `Default CV Fallback (${designTemplate} / ${exportFormat.toUpperCase()})`;
    await exportPayload(defaultPayload, label, avatarUrl, {
      projectsLayout: 'two-col',
      pairSkillsWithEducation: true,
    });
  };

  const sectionDefs: Array<{
    key: SectionKey;
    label: string;
    selectedCount: number;
    totalCount: number;
    renderItems: () => React.ReactNode;
  }> = [
    ...(availableTitles.length > 0
      ? [
          {
            key: 'titles' as SectionKey,
            label: 'Header Titles',
            selectedCount: selectedTitles.size,
            totalCount: availableTitles.length,
            renderItems: () =>
              availableTitles.map((title) => (
                <label
                  key={title}
                  className="flex items-start gap-2 text-xs text-fg-secondary hover:text-fg-primary cursor-pointer py-1"
                >
                  <input
                    type="checkbox"
                    checked={selectedTitles.has(title)}
                    onChange={() => toggleInSet(setSelectedTitles, title)}
                    className="mt-0.5 rounded border-border-default"
                  />
                  <span className="min-w-0 font-medium text-fg-primary">{title}</span>
                </label>
              )),
          },
        ]
      : []),
    {
      key: 'skills',
      label: 'Technical Skills',
      selectedCount: selectedSkillCategories.size,
      totalCount: initialSkills.length,
      renderItems: () =>
        initialSkills.map((s) => (
          <label
            key={s.category}
            className="flex items-start gap-2 text-xs text-fg-secondary hover:text-fg-primary cursor-pointer py-1"
          >
            <input
              type="checkbox"
              checked={selectedSkillCategories.has(s.category)}
              onChange={() => toggleInSet(setSelectedSkillCategories, s.category)}
              className="mt-0.5 rounded border-border-default"
            />
            <span className="min-w-0">
              <strong className="text-fg-primary">{s.category}:</strong>{' '}
              <span className="text-fg-muted">{s.items.join(', ')}</span>
            </span>
          </label>
        )),
    },
    {
      key: 'experiences',
      label: 'Experience',
      selectedCount: selectedExpIds.size,
      totalCount: initialExperiences.length,
      renderItems: () =>
        initialExperiences.map((exp) => (
          <label
            key={exp.id}
            className="flex items-start gap-2 text-xs text-fg-secondary hover:text-fg-primary cursor-pointer py-1"
          >
            <input
              type="checkbox"
              checked={selectedExpIds.has(exp.id)}
              onChange={() => toggleInSet(setSelectedExpIds, exp.id)}
              className="mt-0.5 rounded border-border-default"
            />
            <span className="min-w-0">
              <strong className="text-fg-primary">{exp.title}</strong>
              <span className="block text-[11px] text-fg-muted">
                {exp.company} • {exp.startDate} – {exp.endDate}
              </span>
            </span>
          </label>
        )),
    },
    {
      key: 'projects',
      label: 'Featured Projects',
      selectedCount: selectedProjectIds.size,
      totalCount: initialProjects.length,
      renderItems: () =>
        initialProjects.map((proj) => (
          <label
            key={proj.id}
            className="flex items-start gap-2 text-xs text-fg-secondary hover:text-fg-primary cursor-pointer py-1"
          >
            <input
              type="checkbox"
              checked={selectedProjectIds.has(proj.id)}
              onChange={() => toggleInSet(setSelectedProjectIds, proj.id)}
              className="mt-0.5 rounded border-border-default"
            />
            <span className="min-w-0">
              <strong className="text-fg-primary">{proj.title}</strong>
              <span className="block text-[11px] text-fg-muted truncate">
                {proj.techStack.join(', ')}
              </span>
            </span>
          </label>
        )),
    },
    {
      key: 'education',
      label: 'Education',
      selectedCount: selectedEducationIds.size,
      totalCount: initialEducation.length,
      renderItems: () =>
        initialEducation.map((edu) => {
          const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join(' – ');
          return (
            <label
              key={edu.id}
              className="flex items-start gap-2 text-xs text-fg-secondary hover:text-fg-primary cursor-pointer py-1"
            >
              <input
                type="checkbox"
                checked={selectedEducationIds.has(edu.id)}
                onChange={() => toggleInSet(setSelectedEducationIds, edu.id)}
                className="mt-0.5 rounded border-border-default"
              />
              <span className="min-w-0">
                <strong className="text-fg-primary">{edu.degree || edu.institution}</strong>
                <span className="block text-[11px] text-fg-muted">
                  {[edu.degree ? edu.institution : null, dateRange].filter(Boolean).join(' • ')}
                </span>
              </span>
            </label>
          );
        }),
    },
    {
      key: 'certificates',
      label: 'Certifications',
      selectedCount: selectedCertIds.size,
      totalCount: initialCertificates.length,
      renderItems: () =>
        initialCertificates.map((cert) => (
          <label
            key={cert.id}
            className="flex items-start gap-2 text-xs text-fg-secondary hover:text-fg-primary cursor-pointer py-1"
          >
            <input
              type="checkbox"
              checked={selectedCertIds.has(cert.id)}
              onChange={() => toggleInSet(setSelectedCertIds, cert.id)}
              className="mt-0.5 rounded border-border-default"
            />
            <span className="min-w-0">
              <strong className="text-fg-primary">{cert.title}</strong>
              <span className="block text-[11px] text-fg-muted">
                {cert.issuer} • {cert.issueDate}
              </span>
            </span>
          </label>
        )),
    },
    {
      key: 'details',
      label: 'Additional Details',
      selectedCount: selectedDetailIds.size,
      totalCount: initialPersonalDetails.length,
      renderItems: () =>
        initialPersonalDetails.map((d) => (
          <label
            key={d.id}
            className="flex items-start gap-2 text-xs text-fg-secondary hover:text-fg-primary cursor-pointer py-1"
          >
            <input
              type="checkbox"
              checked={selectedDetailIds.has(d.id)}
              onChange={() => toggleInSet(setSelectedDetailIds, d.id)}
              className="mt-0.5 rounded border-border-default"
            />
            <span className="min-w-0">
              <strong className="text-fg-primary">{d.label}</strong>
              {d.proficiency && (
                <span className="text-fg-muted"> ({d.proficiency})</span>
              )}
            </span>
          </label>
        )),
    },
  ];

  const clampedFill = Math.min(100, Math.max(0, previewMetrics.fillPercent));

  return (
    <div className="rounded-2xl border border-border-default bg-bg-primary overflow-hidden flex flex-col">
      {/* Header + Clean 2-Tab Switcher */}
      <div className="p-4 sm:p-5 border-b border-border-default space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-fg-primary" />
            <h3 className="font-bold text-sm text-fg-primary">
              Resume Configuration
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-fg-muted hover:text-fg-primary transition"
            title="Include everything (Basic Default)"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
        </div>

        {/* 2-Tab Switcher: Content vs Style */}
        <div
          className="grid grid-cols-2 p-1 rounded-xl border border-border-default bg-bg-surface gap-1"
          role="tablist"
          aria-label="Resume configuration tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'content'}
            onClick={() => setActiveTab('content')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'content'
                ? 'bg-accent-bg text-accent-fg shadow-sm'
                : 'text-fg-secondary hover:text-fg-primary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Content</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'style'}
            onClick={() => setActiveTab('style')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'style'
                ? 'bg-accent-bg text-accent-fg shadow-sm'
                : 'text-fg-secondary hover:text-fg-primary'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Style & Page</span>
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-4 sm:p-5 space-y-5 max-h-[520px] overflow-y-auto">
        {activeTab === 'content' ? (
          <>
            {/* Smart Role Filter (Client-Side NLP) */}
            <div className="space-y-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                Smart Role Filter
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applySmartRoleFilter(roleQuery);
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={roleQuery}
                  onChange={(e) => setRoleQuery(e.target.value)}
                  placeholder="e.g., Full Stack Development..."
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-border-default bg-bg-surface text-xs text-fg-primary placeholder:text-fg-muted focus:outline-none focus:border-border-strong"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shrink-0"
                >
                  Filter
                </button>
              </form>

              {/* Quick Role Chips */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ROLE_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => applySmartRoleFilter(chip)}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-border-default bg-bg-surface/60 text-fg-secondary hover:text-fg-primary hover:border-border-strong transition"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {activeFilterLabel && (
                <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-bg-surface border border-border-default">
                  <span className="text-fg-secondary truncate">
                    Active: <strong className="text-fg-primary">{activeFilterLabel}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="text-fg-muted hover:text-fg-primary font-semibold ml-2 shrink-0"
                  >
                    Show All
                  </button>
                </div>
              )}
            </div>

            {/* Sectioned "Include the following?" Master Checkboxes */}
            <div className="space-y-2 pt-3 border-t border-border-default">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                Include the following?
              </div>

              {/* Profile Avatar Toggle */}
              <div className="rounded-xl border border-border-default bg-bg-surface/40 px-3 py-2.5 flex items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 text-xs font-semibold text-fg-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeAvatar}
                    onChange={(e) => onIncludeAvatarChange(e.target.checked)}
                    className="rounded border-border-default"
                  />
                  <span>Profile Avatar</span>
                </label>
                <span className="text-[10px] text-fg-muted">
                  {avatarUrl ? 'Ready' : 'No photo uploaded'}
                </span>
              </div>

              {/* Dynamic Portfolio Sections */}
              {sectionDefs.map((sec) => {
                const isChecked = includedSections[sec.key];
                const isExpanded = isChecked && expandedSection === sec.key;

                return (
                  <div
                    key={sec.key}
                    className="rounded-xl border border-border-default bg-bg-surface/40 overflow-hidden"
                  >
                    <div className="px-3 py-2.5 flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2.5 text-xs font-semibold text-fg-primary cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSection(sec.key)}
                          className="rounded border-border-default"
                        />
                        <span className="truncate">{sec.label}</span>
                      </label>

                      <button
                        type="button"
                        disabled={!isChecked}
                        onClick={() =>
                          setExpandedSection(isExpanded ? null : sec.key)
                        }
                        className="inline-flex items-center gap-1.5 text-[11px] text-fg-muted hover:text-fg-primary disabled:opacity-40 transition shrink-0"
                        aria-expanded={isExpanded}
                      >
                        <span className="font-mono">
                          {isChecked ? `${sec.selectedCount}/${sec.totalCount}` : 'Off'}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="px-3.5 pb-3 pt-2 border-t border-border-default bg-bg-primary space-y-1">
                        {sec.totalCount === 0 ? (
                          <p className="text-[11px] text-fg-muted italic">
                            No items available.
                          </p>
                        ) : (
                          sec.renderItems()
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* STYLE & PAGE TAB */
          <div className="space-y-5">
            {/* 4 Toned-Down Resume Designs */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                Resume Design
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DESIGN_OPTIONS.map((opt) => {
                  const active = designTemplate === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onDesignTemplateChange(opt.id)}
                      className={`p-3 rounded-xl border text-left transition space-y-1.5 ${
                        active
                          ? 'border-accent-bg bg-bg-surface shadow-sm'
                          : 'border-border-default bg-bg-primary hover:border-border-strong'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-fg-primary">
                          {opt.label}
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: opt.swatches[0] }}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: opt.swatches[1] }}
                          />
                        </span>
                      </div>
                      <p className="text-[10px] text-fg-muted leading-snug">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Page Layout & Density */}
            <div className="space-y-3 pt-3 border-t border-border-default text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-fg-secondary">Page Limit</span>
                <div className="inline-flex p-0.5 rounded-lg border border-border-default bg-bg-surface gap-0.5">
                  <button
                    type="button"
                    onClick={() => onPageModeChange('one-page')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                      pageMode === 'one-page'
                        ? 'bg-accent-bg text-accent-fg shadow-sm'
                        : 'text-fg-secondary hover:text-fg-primary'
                    }`}
                  >
                    1 Page
                  </button>
                  <button
                    type="button"
                    onClick={() => onPageModeChange('auto')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                      pageMode === 'auto'
                        ? 'bg-accent-bg text-accent-fg shadow-sm'
                        : 'text-fg-secondary hover:text-fg-primary'
                    }`}
                  >
                    Auto
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-fg-secondary">Density</span>
                <div className="inline-flex p-0.5 rounded-lg border border-border-default bg-bg-surface gap-0.5">
                  {(['compact', 'standard', 'relaxed'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onDensityChange(d)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize transition ${
                        density === d
                          ? 'bg-accent-bg text-accent-fg shadow-sm'
                          : 'text-fg-secondary hover:text-fg-primary'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-fg-secondary">Projects Layout</span>
                <div className="inline-flex p-0.5 rounded-lg border border-border-default bg-bg-surface gap-0.5">
                  {(
                    [
                      { id: 'two-col', label: '2-Col' },
                      { id: 'hybrid', label: 'Hybrid' },
                      { id: 'one-col', label: '1-Col' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onProjectsLayoutChange(opt.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                        projectsLayout === opt.id
                          ? 'bg-accent-bg text-accent-fg shadow-sm'
                          : 'text-fg-secondary hover:text-fg-primary'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-fg-secondary">Skills &amp; Education</span>
                  <div className="inline-flex p-0.5 rounded-lg border border-border-default bg-bg-surface gap-0.5">
                    <button
                      type="button"
                      disabled={designTemplate === 'navy-banner'}
                      onClick={() => onPairSkillsWithEducationChange(true)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition disabled:opacity-40 ${
                        pairSkillsWithEducation && designTemplate !== 'navy-banner'
                          ? 'bg-accent-bg text-accent-fg shadow-sm'
                          : 'text-fg-secondary hover:text-fg-primary'
                      }`}
                    >
                      Side-by-Side
                    </button>
                    <button
                      type="button"
                      disabled={designTemplate === 'navy-banner'}
                      onClick={() => onPairSkillsWithEducationChange(false)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition disabled:opacity-40 ${
                        !pairSkillsWithEducation && designTemplate !== 'navy-banner'
                          ? 'bg-accent-bg text-accent-fg shadow-sm'
                          : 'text-fg-secondary hover:text-fg-primary'
                      }`}
                    >
                      Stacked
                    </button>
                  </div>
                </div>
                {designTemplate === 'navy-banner' && (
                  <p className="text-[10px] text-fg-muted text-right">
                    Executive Navy already places Skills in its left sidebar.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Export Footer + Empty-CV & 1-Page Overflow Guards */}
      <div className="p-4 sm:p-5 border-t border-border-default bg-bg-surface/40 space-y-3">
        {/* 1-Page Capacity Meter */}
        {pageMode === 'one-page' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-fg-muted font-medium">1-Page Fit</span>
              <span
                className={`font-mono font-semibold ${
                  isResumeEmpty || previewMetrics.isOverflowing
                    ? 'text-status-error'
                    : 'text-fg-secondary'
                }`}
              >
                {isResumeEmpty
                  ? 'Empty • Select sections'
                  : `${previewMetrics.fillPercent}% ${
                      previewMetrics.isOverflowing ? '• Over limit' : '• Fits'
                    }`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-border-default overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  isResumeEmpty || previewMetrics.isOverflowing
                    ? 'bg-status-error'
                    : 'bg-accent-bg'
                }`}
                style={{ width: `${isResumeEmpty ? 0 : clampedFill}%` }}
              />
            </div>

            {!isResumeEmpty && previewMetrics.isOverflowing && (
              <div className="p-2.5 rounded-xl border border-status-error/40 bg-status-error/10 space-y-2">
                <div className="flex items-start gap-1.5 text-[11px] text-status-error font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>Too many details selected for 1 page.</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={handleAutoFitOnePage}
                    className="px-2.5 py-1 rounded-md bg-accent-bg text-accent-fg text-[11px] font-semibold hover:bg-accent-hover transition"
                  >
                    Auto-Fit 1 Page
                  </button>
                  {density !== 'compact' && (
                    <button
                      type="button"
                      onClick={() => onDensityChange('compact')}
                      className="px-2.5 py-1 rounded-md border border-border-default bg-bg-primary text-fg-primary text-[11px] font-semibold hover:bg-bg-surface transition"
                    >
                      Use Compact
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onPageModeChange('auto')}
                    className="px-2.5 py-1 rounded-md border border-border-default bg-bg-primary text-fg-primary text-[11px] font-semibold hover:bg-bg-surface transition"
                  >
                    Switch to Auto
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty-CV Export Guard */}
        {isResumeEmpty && (
          <div
            role="alert"
            className="p-3 rounded-xl border border-status-error/40 bg-status-error/10 space-y-2.5"
          >
            <div className="flex items-start gap-1.5 text-[11px] text-status-error font-medium leading-snug">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                No resume sections selected. Your CV is empty and cannot be exported.
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleResetAll}
                className="px-2.5 py-1.5 rounded-md bg-accent-bg text-accent-fg text-[11px] font-semibold hover:bg-accent-hover transition"
              >
                Restore Options
              </button>
              <button
                type="button"
                onClick={handleDownloadDefaultCv}
                disabled={isExporting}
                className="px-2.5 py-1.5 rounded-md border border-border-default bg-bg-primary text-fg-primary text-[11px] font-semibold hover:bg-bg-surface transition disabled:opacity-50"
              >
                {isExporting ? 'Exporting Default...' : 'Download Default CV'}
              </button>
            </div>
          </div>
        )}

        {/* Soft recommendation when only secondary sections are selected */}
        {!isResumeEmpty && !hasCoreSection && (
          <div className="px-3 py-2 rounded-xl border border-border-default bg-bg-primary text-[11px] text-fg-secondary leading-snug">
            Tip: Include <strong className="text-fg-primary">Experience</strong>,{' '}
            <strong className="text-fg-primary">Projects</strong>,{' '}
            <strong className="text-fg-primary">Skills</strong>, or{' '}
            <strong className="text-fg-primary">Education</strong> for a stronger CV.
          </div>
        )}

        {/* Format Toggle (PDF Default | DOCX) + Download Button */}
        <div className="flex items-center gap-2">
          <div
            className="inline-flex p-0.5 rounded-lg border border-border-default bg-bg-primary shrink-0"
            role="group"
            aria-label="Export file format"
          >
            <button
              type="button"
              onClick={() => onExportFormatChange('pdf')}
              className={`px-2.5 py-2 rounded-md text-[11px] font-bold transition ${
                exportFormat === 'pdf'
                  ? 'bg-accent-bg text-accent-fg'
                  : 'text-fg-secondary hover:text-fg-primary'
              }`}
            >
              PDF
            </button>
            <button
              type="button"
              onClick={() => onExportFormatChange('docx')}
              className={`px-2.5 py-2 rounded-md text-[11px] font-bold transition ${
                exportFormat === 'docx'
                  ? 'bg-accent-bg text-accent-fg'
                  : 'text-fg-secondary hover:text-fg-primary'
              }`}
            >
              DOCX
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting || isResumeEmpty}
            title={
              isResumeEmpty
                ? 'Select at least one resume section or use Restore Options / Download Default CV'
                : undefined
            }
            className="flex-1 min-h-10 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-bold hover:bg-accent-hover transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>
              {isExporting
                ? `Exporting ${exportFormat.toUpperCase()}...`
                : isResumeEmpty
                  ? 'Select Sections to Export'
                  : `Download ${exportFormat.toUpperCase()}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
