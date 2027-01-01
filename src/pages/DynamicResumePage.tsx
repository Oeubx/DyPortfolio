import React, { useEffect, useState } from 'react';
import { FileText, Sparkles } from 'lucide-react';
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
} from '../types';
import { ResumeDataPayload } from '../components/resume/ResumePDF';
import { ResumeBuilder } from '../components/resume/ResumeBuilder';
import { ResumePreview, ResumePreviewMetrics } from '../components/resume/ResumePreview';

interface DynamicResumePageProps {
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillCategory[];
  education: EducationItem[];
  certificates: CertificateItem[];
  personalDetails: PersonalDetailItem[];
  contactSettings?: ContactSettings | null;
  avatarUrl?: string | null;
  onDownloadTriggered?: (presetName: string, selectedCount: number) => Promise<void>;
}

export const DynamicResumePage: React.FC<DynamicResumePageProps> = ({
  experiences,
  projects,
  skills,
  education,
  certificates,
  personalDetails,
  contactSettings,
  avatarUrl,
  onDownloadTriggered,
}) => {
  const [density, setDensity] = useState<'compact' | 'standard' | 'relaxed'>('standard');
  const [pageMode, setPageMode] = useState<ResumePageMode>('one-page');
  const [designTemplate, setDesignTemplate] = useState<ResumeDesignTemplate>('classic-bw');
  const [projectsLayout, setProjectsLayout] = useState<ResumeProjectsLayout>('two-col');
  const [pairSkillsWithEducation, setPairSkillsWithEducation] = useState<boolean>(true);
  const [includeAvatar, setIncludeAvatar] = useState<boolean>(true);
  const [exportFormat, setExportFormat] = useState<ResumeExportFormat>('pdf');
  const [previewMetrics, setPreviewMetrics] = useState<ResumePreviewMetrics>({
    fillPercent: 0,
    isOverflowing: false,
  });

  const [activePayload, setActivePayload] = useState<ResumeDataPayload>(() => ({
    experiences,
    projects,
    skills,
    education,
    certificates,
    personalDetails,
  }));

  useEffect(() => {
    setActivePayload({
      experiences,
      projects,
      skills,
      education,
      certificates,
      personalDetails,
    });
  }, [experiences, projects, skills, education, certificates, personalDetails]);

  return (
    <section id="resume" className="py-20 bg-bg-surface/30 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-2xl mb-10">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
            <Sparkles className="w-4 h-4 text-fg-primary" />
            <span>Interactive Resume Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg-primary mb-3">
            Dynamic Resume Customizer
          </h2>
          <p className="text-sm text-fg-secondary leading-relaxed">
            Everything is included by default. Filter by target role, toggle sections, choose a design,
            and export directly to PDF or DOCX.
          </p>
        </div>

        {/* 2-Column Workspace: Resume Preview LEFT (7 cols), Configuration RIGHT (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Live Scaled A4 Preview */}
          <div className="lg:col-span-7 flex flex-col items-center min-w-0">
            <div className="w-full max-w-[700px] flex items-center justify-between text-xs text-fg-muted mb-3 px-1">
              <span className="flex items-center gap-1.5 font-medium">
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {pageMode === 'one-page'
                    ? 'Live 1-Page A4 Preview'
                    : 'Live Auto Multi-Page Preview'}
                </span>
              </span>
              <span className="text-[11px] bg-bg-surface text-fg-secondary px-2 py-0.5 rounded border border-border-default">
                {exportFormat.toUpperCase()} • {pageMode === 'one-page' ? '1-Page' : 'Auto'}
              </span>
            </div>

            <ResumePreview
              data={activePayload}
              density={density}
              pageMode={pageMode}
              designTemplate={designTemplate}
              projectsLayout={projectsLayout}
              pairSkillsWithEducation={pairSkillsWithEducation}
              avatarUrl={includeAvatar ? avatarUrl : null}
              contactSettings={contactSettings}
              onMetricsChange={setPreviewMetrics}
            />
          </div>

          {/* Right Column: Uncluttered Configuration Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
            <ResumeBuilder
              initialExperiences={experiences}
              initialProjects={projects}
              initialSkills={skills}
              initialEducation={education}
              initialCertificates={certificates}
              initialPersonalDetails={personalDetails}
              contactSettings={contactSettings}
              avatarUrl={avatarUrl}
              includeAvatar={includeAvatar}
              onIncludeAvatarChange={setIncludeAvatar}
              density={density}
              onDensityChange={setDensity}
              pageMode={pageMode}
              onPageModeChange={setPageMode}
              designTemplate={designTemplate}
              onDesignTemplateChange={setDesignTemplate}
              projectsLayout={projectsLayout}
              onProjectsLayoutChange={setProjectsLayout}
              pairSkillsWithEducation={pairSkillsWithEducation}
              onPairSkillsWithEducationChange={setPairSkillsWithEducation}
              exportFormat={exportFormat}
              onExportFormatChange={setExportFormat}
              previewMetrics={previewMetrics}
              onPayloadChange={setActivePayload}
              onDownloadTriggered={onDownloadTriggered}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
