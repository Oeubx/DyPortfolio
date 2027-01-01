import React, { useEffect, useRef, useState } from 'react';
import {
  ContactSettings,
  ProjectItem,
  ResumeDesignTemplate,
  ResumePageMode,
  ResumeProjectsLayout,
} from '../../types';
import { resolvePersonalContact } from '../../lib/contactSettings';
import { ResumeDataPayload } from './ResumePDF';

export interface ResumePreviewMetrics {
  fillPercent: number;
  isOverflowing: boolean;
}

interface ResumePreviewProps {
  data: ResumeDataPayload;
  density: 'compact' | 'standard' | 'relaxed';
  pageMode?: ResumePageMode;
  designTemplate?: ResumeDesignTemplate;
  projectsLayout?: ResumeProjectsLayout;
  pairSkillsWithEducation?: boolean;
  avatarUrl?: string | null;
  contactSettings?: ContactSettings | null;
  onMetricsChange?: (metrics: ResumePreviewMetrics) => void;
}

const A4_CANVAS_WIDTH = 700;
const A4_CANVAS_HEIGHT = 990;

const formatDisplayUrl = (url: string): string =>
  url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  data,
  density,
  pageMode = 'one-page',
  designTemplate = 'classic-bw',
  projectsLayout = 'two-col',
  pairSkillsWithEducation = true,
  avatarUrl,
  contactSettings,
  onMetricsChange,
}) => {
  const personal = resolvePersonalContact(contactSettings);
  const activeTitles = data.selectedTitles !== undefined ? data.selectedTitles : personal.titles;
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [scale, setScale] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(A4_CANVAS_HEIGHT);

  const resolvedAvatar = (avatarUrl || '').trim();
  const showAvatar = Boolean(resolvedAvatar && !avatarError);

  useEffect(() => {
    setAvatarError(false);
  }, [resolvedAvatar]);

  useEffect(() => {
    const wrapperEl = wrapperRef.current;
    const contentEl = contentRef.current;
    if (!wrapperEl || !contentEl) return;

    const measure = () => {
      const availableWidth = wrapperEl.clientWidth || A4_CANVAS_WIDTH;
      const nextScale = Math.min(1, availableWidth / A4_CANVAS_WIDTH);
      const actualHeight = contentEl.scrollHeight;
      const renderedHeight =
        pageMode === 'one-page'
          ? A4_CANVAS_HEIGHT
          : Math.max(A4_CANVAS_HEIGHT, actualHeight);

      setScale(nextScale);
      setSheetHeight(renderedHeight);

      const fillPercent = Math.round((actualHeight / A4_CANVAS_HEIGHT) * 100);
      const isOverflowing =
        pageMode === 'one-page' && actualHeight > A4_CANVAS_HEIGHT + 8;
      onMetricsChange?.({ fillPercent, isOverflowing });
    };

    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(wrapperEl);
      ro.observe(contentEl);
      return () => ro.disconnect();
    }
  }, [
    data,
    density,
    pageMode,
    designTemplate,
    projectsLayout,
    pairSkillsWithEducation,
    showAvatar,
    onMetricsChange,
  ]);

  const densityStyles = {
    compact: {
      padding: 'p-5',
      spacing: 'space-y-2',
      bulletGap: 'space-y-0.5',
      titleSize: 'text-lg',
      sectionTitle: 'text-[10.5px] mb-1.5',
    },
    standard: {
      padding: 'p-7',
      spacing: 'space-y-3',
      bulletGap: 'space-y-1',
      titleSize: 'text-xl',
      sectionTitle: 'text-[11px] mb-2',
    },
    relaxed: {
      padding: 'p-9',
      spacing: 'space-y-4',
      bulletGap: 'space-y-1.5',
      titleSize: 'text-2xl',
      sectionTitle: 'text-xs mb-2.5',
    },
  }[density];

  const isNavyBanner = designTemplate === 'navy-banner';
  const isSlate = designTemplate === 'slate-editorial';
  const isTeal = designTemplate === 'teal-minimal';

  const sectionHeadingClass = isNavyBanner
    ? `font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 text-[#1E3A5F] ${densityStyles.sectionTitle}`
    : isSlate
    ? `font-bold uppercase tracking-wider border-b border-slate-300 pb-0.5 text-slate-800 ${densityStyles.sectionTitle}`
    : isTeal
    ? `font-bold uppercase tracking-wider border-b border-teal-800/30 pb-0.5 text-[#0F766E] ${densityStyles.sectionTitle}`
    : `font-bold uppercase tracking-wider border-b border-zinc-400 pb-0.5 text-zinc-900 ${densityStyles.sectionTitle}`;

  const renderContactItems = (darkBg = false) => (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] ${
        darkBg ? 'text-slate-300' : 'text-zinc-600'
      }`}
    >
      <span>{personal.location}</span>
      <span>•</span>
      <span className={darkBg ? 'text-white font-medium' : 'font-medium text-zinc-800'}>
        {personal.emailProfessional}
      </span>
      {personal.portfolioUrl && (
        <>
          <span>•</span>
          <a
            href={personal.portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline underline-offset-2 ${
              darkBg ? 'text-slate-100' : 'font-medium text-zinc-800 hover:text-zinc-950'
            }`}
          >
            {formatDisplayUrl(personal.portfolioUrl)}
          </a>
        </>
      )}
      {personal.socials.linkedin && (
        <>
          <span>•</span>
          <span>LinkedIn</span>
        </>
      )}
      {personal.socials.github && (
        <>
          <span>•</span>
          <span>GitHub</span>
        </>
      )}
    </div>
  );

  const renderExperiences = () =>
    data.experiences.length > 0 && (
      <section>
        <h2 className={sectionHeadingClass}>Experience</h2>
        <div className="space-y-2.5">
          {data.experiences.map((exp) => (
            <div key={exp.id}>
              <div className="flex flex-wrap justify-between items-baseline gap-1 text-xs">
                <div>
                  <strong className="text-zinc-900 font-bold">{exp.title}</strong>
                  <span className="text-zinc-600 italic"> — {exp.company}</span>
                </div>
                <span className="text-[10px] text-zinc-500 font-medium">
                  {exp.startDate} – {exp.endDate}
                </span>
              </div>
              {exp.bullets.length > 0 && (
                <ul
                  className={`list-disc list-inside mt-1 text-[11px] text-zinc-700 leading-tight ${densityStyles.bulletGap}`}
                >
                  {exp.bullets.map((bullet, idx) => (
                    <li key={idx} className="leading-snug">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    );

  const renderProjectCard = (proj: ProjectItem, compactCell = false) => {
    const summary =
      proj.bullets.length === 0 ? (proj.description || proj.subtitle || '').trim() : '';
    const meta =
      proj.techStack.length > 0
        ? proj.techStack.join(', ')
        : proj.tags.slice(0, 4).join(', ');
    const role = (proj.role || '').trim();

    return (
      <div key={proj.id} className="min-w-0">
        <div
          className={
            compactCell
              ? 'text-xs leading-snug'
              : 'flex flex-wrap justify-between items-baseline gap-1 text-xs'
          }
        >
          <div className="min-w-0">
            <strong className="text-zinc-900 font-bold">{proj.title}</strong>
            {role && <span className="text-zinc-600 italic"> — {role}</span>}
          </div>
          {!compactCell && meta && (
            <span className="text-[10px] text-zinc-500 font-mono">{meta}</span>
          )}
        </div>
        {compactCell && meta && (
          <div className="text-[9.5px] text-zinc-500 font-mono leading-tight mt-0.5 truncate">
            {meta}
          </div>
        )}
        {proj.bullets.length > 0 ? (
          <ul
            className={`list-disc list-inside mt-0.5 text-[11px] text-zinc-700 leading-tight ${densityStyles.bulletGap}`}
          >
            {proj.bullets.map((bullet, idx) => (
              <li key={idx} className="leading-snug">
                {bullet}
              </li>
            ))}
          </ul>
        ) : summary ? (
          <p className="mt-0.5 text-[10.5px] text-zinc-600 leading-snug">{summary}</p>
        ) : null}
      </div>
    );
  };

  const renderProjects = () => {
    if (data.projects.length === 0) return null;

    if (projectsLayout === 'one-col') {
      return (
        <section>
          <h2 className={sectionHeadingClass}>Featured Projects</h2>
          <div className="space-y-2">
            {data.projects.map((proj) => renderProjectCard(proj, false))}
          </div>
        </section>
      );
    }

    if (projectsLayout === 'two-col') {
      return (
        <section>
          <h2 className={sectionHeadingClass}>Featured Projects</h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 items-start">
            {data.projects.map((proj) => renderProjectCard(proj, true))}
          </div>
        </section>
      );
    }

    const detailed = data.projects.filter((p) => p.bullets.length > 0);
    const compact = data.projects.filter((p) => p.bullets.length === 0);

    return (
      <section>
        <h2 className={sectionHeadingClass}>Featured Projects</h2>
        <div className="space-y-2.5">
          {detailed.length > 0 && (
            <div className="space-y-2">
              {detailed.map((proj) => renderProjectCard(proj, false))}
            </div>
          )}
          {compact.length > 0 && (
            <div className="grid grid-cols-2 gap-x-5 gap-y-2 items-start">
              {compact.map((proj) => renderProjectCard(proj, true))}
            </div>
          )}
        </div>
      </section>
    );
  };

  const educationItems = data.education ?? [];
  const isEmptyContent =
    data.skills.length === 0 &&
    data.experiences.length === 0 &&
    data.projects.length === 0 &&
    educationItems.length === 0 &&
    data.certificates.length === 0 &&
    data.personalDetails.length === 0;

  const renderEmptyNotice = () =>
    isEmptyContent ? (
      <div className="my-12 mx-auto max-w-md rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-8 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
          No Resume Sections Selected
        </p>
        <p className="text-[11px] text-zinc-500 leading-relaxed">
          Your CV preview is currently empty. Use{' '}
          <strong className="text-zinc-700">Restore Options</strong> to re-enable sections or{' '}
          <strong className="text-zinc-700">Download Default CV</strong> on the right.
        </p>
      </div>
    ) : null;

  const renderEducation = () =>
    educationItems.length > 0 && (
      <section>
        <h2 className={sectionHeadingClass}>Education</h2>
        <div className="space-y-2">
          {educationItems.map((edu) => {
            const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join(' – ');
            return (
              <div key={edu.id}>
                <div className="flex flex-wrap justify-between items-baseline gap-1 text-xs">
                  <div>
                    <strong className="text-zinc-900 font-bold">
                      {edu.degree || edu.institution}
                    </strong>
                    {edu.degree && edu.institution && (
                      <span className="text-zinc-600 italic"> — {edu.institution}</span>
                    )}
                  </div>
                  {dateRange && (
                    <span className="text-[10px] text-zinc-500 font-medium">{dateRange}</span>
                  )}
                </div>
                {edu.location && (
                  <p className="text-[10px] text-zinc-500 mt-0.5">{edu.location}</p>
                )}
                {edu.bullets.length > 0 && (
                  <ul
                    className={`list-disc list-inside mt-0.5 text-[11px] text-zinc-700 leading-tight ${densityStyles.bulletGap}`}
                  >
                    {edu.bullets.map((bullet, idx) => (
                      <li key={idx} className="leading-snug">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );

  const renderSkills = (stacked = false) =>
    data.skills.length > 0 && (
      <section>
        <h2 className={sectionHeadingClass}>Technical Skills</h2>
        <div className="space-y-1.5 text-zinc-800 text-[11px]">
          {data.skills.map((skillGroup) => (
            <div
              key={skillGroup.category}
              className={
                stacked
                  ? 'space-y-0.5 min-w-0'
                  : 'flex flex-row items-baseline gap-2 min-w-0'
              }
            >
              <span className={stacked ? 'block font-bold text-zinc-900' : 'font-bold w-28 shrink-0 text-zinc-900'}>
                {skillGroup.category}{stacked ? '' : ':'}
              </span>
              <span className="text-zinc-700 leading-tight min-w-0 break-words">
                {skillGroup.items.join(', ')}
              </span>
            </div>
          ))}
        </div>
      </section>
    );

  const renderCertificates = (stacked = false) =>
    data.certificates.length > 0 && (
      <section>
        <h2 className={sectionHeadingClass}>Certifications</h2>
        <div className="space-y-1.5 text-[11px]">
          {data.certificates.map((cert) => (
            <div
              key={cert.id}
              className={stacked ? 'space-y-0.5' : 'flex justify-between items-baseline gap-2'}
            >
              <span className="text-zinc-800 block">
                <strong className="font-semibold text-zinc-900">{cert.title}</strong> ({cert.issuer})
              </span>
              <span className="text-[10px] text-zinc-500 shrink-0">{cert.issueDate}</span>
            </div>
          ))}
        </div>
      </section>
    );

  const renderPersonalDetails = (stacked = false) =>
    data.personalDetails.length > 0 && (
      <section>
        <h2 className={sectionHeadingClass}>Additional Details</h2>
        <div
          className={
            stacked
              ? 'text-[11px] text-zinc-700 leading-snug'
              : 'flex flex-row items-baseline gap-2 text-[11px] min-w-0'
          }
        >
          {!stacked && (
            <span className="font-bold w-28 shrink-0 text-zinc-900">
              Languages & Extras:
            </span>
          )}
          <span className="text-zinc-700 leading-tight min-w-0 break-words">
            {data.personalDetails
              .map((d) => `${d.label}${d.proficiency ? ` (${d.proficiency})` : ''}`)
              .join(' • ')}
          </span>
        </div>
      </section>
    );

  return (
    <div className="w-full flex flex-col items-center min-w-0">
      {/* Proportional A4 Viewport Wrapper */}
      <div
        ref={wrapperRef}
        className="w-full max-w-[700px] min-w-0 overflow-hidden"
        style={{ height: Math.ceil(sheetHeight * scale) }}
      >
        {/* Fixed-Canvas A4 Sheet Container (scaled proportionally on narrow screens) */}
        <div
          ref={sheetRef}
          className="bg-white text-zinc-900 shadow-2xl rounded-sm border border-zinc-300 font-sans select-text overflow-hidden"
          style={{
            width: A4_CANVAS_WIDTH,
            minHeight: A4_CANVAS_HEIGHT,
            maxHeight: pageMode === 'one-page' ? A4_CANVAS_HEIGHT : undefined,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <div ref={contentRef} className="w-full">
            {isNavyBanner ? (
              /* TEMPLATE: EXECUTIVE NAVY (Muted Navy Banner + Soft Slate Sidebar) */
              <div>
                <header className="bg-[#0F1E36] text-white px-7 py-5 flex items-center gap-4">
                  {showAvatar && (
                    <img
                      src={resolvedAvatar}
                      alt={personal.name}
                      onError={() => setAvatarError(true)}
                      className="w-16 h-16 rounded-full object-cover border-2 border-slate-300/70 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h1 className={`font-black uppercase tracking-widest text-white ${densityStyles.titleSize}`}>
                      {personal.name}
                    </h1>
                    {activeTitles.length > 0 && (
                      <p className="font-medium text-slate-300 text-xs tracking-wide mb-2">
                        {activeTitles.join(' | ')}
                      </p>
                    )}
                    {renderContactItems(true)}
                  </div>
                </header>

                <div className="grid grid-cols-12 min-h-[840px]">
                  {/* Left Soft Slate Sidebar */}
                  <aside className="col-span-4 bg-[#F1F5F9] border-r border-slate-200 p-5 space-y-4">
                    <section>
                      <h2 className={sectionHeadingClass}>Profile</h2>
                      <p className="text-[11px] text-slate-700 leading-relaxed">
                        {personal.bio}
                      </p>
                    </section>
                    {renderSkills(true)}
                    {renderCertificates(true)}
                    {renderPersonalDetails(true)}
                  </aside>

                  {/* Right White Main Column */}
                  <div className={`col-span-8 p-6 ${densityStyles.spacing}`}>
                    {renderEmptyNotice()}
                    {renderExperiences()}
                    {renderProjects()}
                    {renderEducation()}
                  </div>
                </div>
              </div>
            ) : (
              /* TEMPLATES: PLAIN B&W, CLASSIC SLATE, MODERN TEAL */
              <div className={isTeal ? 'border-t-4 border-[#115E59]' : ''}>
                <div className={densityStyles.padding}>
                  <header
                    className={
                      isSlate
                        ? 'border-l-4 border-[#1E293B] pl-4 pb-3 mb-4 border-b border-slate-200 flex items-center justify-between gap-4'
                        : isTeal
                        ? 'bg-[#F8FAFC] border border-slate-200 rounded-md p-4 mb-4 flex items-center gap-4'
                        : 'border-b-2 border-zinc-900 pb-3 mb-3 flex items-center justify-between gap-4'
                    }
                  >
                    {isTeal && showAvatar && (
                      <img
                        src={resolvedAvatar}
                        alt={personal.name}
                        onError={() => setAvatarError(true)}
                        className="w-14 h-14 rounded-full object-cover border border-teal-800/30 shrink-0"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <h1
                        className={`font-black uppercase tracking-wider ${
                          isTeal ? 'text-[#115E59]' : isSlate ? 'text-[#1E293B]' : 'text-zinc-900'
                        } ${densityStyles.titleSize}`}
                      >
                        {personal.name}
                      </h1>
                      {activeTitles.length > 0 && (
                        <p className="font-semibold text-zinc-700 text-xs tracking-tight mb-1.5">
                          {activeTitles.join(' | ')}
                        </p>
                      )}
                      {renderContactItems(false)}
                    </div>

                    {!isTeal && showAvatar && (
                      <img
                        src={resolvedAvatar}
                        alt={personal.name}
                        onError={() => setAvatarError(true)}
                        className="w-14 h-14 rounded-full object-cover border border-zinc-300 shrink-0"
                      />
                    )}
                  </header>

                  <div className={densityStyles.spacing}>
                    {renderEmptyNotice()}
                    {pairSkillsWithEducation &&
                    data.skills.length > 0 &&
                    educationItems.length > 0 ? (
                      <div className="grid grid-cols-2 gap-6 items-start">
                        <div className="min-w-0">{renderSkills(true)}</div>
                        <div className="min-w-0">{renderEducation()}</div>
                      </div>
                    ) : (
                      renderSkills(false)
                    )}
                    {renderExperiences()}
                    {renderProjects()}
                    {!(
                      pairSkillsWithEducation &&
                      data.skills.length > 0 &&
                      educationItems.length > 0
                    ) && renderEducation()}
                    {renderCertificates(false)}
                    {renderPersonalDetails(false)}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
