import React, { useEffect, useRef, useState } from 'react';
import { portfolioConfig } from '../../../portfolio.config';
import { ResumePageMode } from '../../types';
import { ResumeDataPayload } from './ResumePDF';

interface ResumePreviewProps {
  data: ResumeDataPayload;
  density: 'compact' | 'standard' | 'relaxed';
  pageMode?: ResumePageMode;
}

const formatDisplayUrl = (url: string): string =>
  url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  data,
  density,
  pageMode = 'one-page',
}) => {
  const { personal } = portfolioConfig;
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [isOverflowingOnePage, setIsOverflowingOnePage] = useState(false);

  useEffect(() => {
    if (pageMode !== 'one-page') {
      setIsOverflowingOnePage(false);
      return;
    }
    const el = sheetRef.current;
    if (!el) return;
    const checkOverflow = () => {
      setIsOverflowingOnePage(el.scrollHeight > el.clientHeight + 4);
    };
    checkOverflow();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(checkOverflow);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [data, density, pageMode]);

  const densityStyles = {
    compact: {
      padding: 'p-4 sm:p-6',
      spacing: 'space-y-2',
      bulletGap: 'space-y-0.5',
      fontSize: 'text-[11px]',
      titleSize: 'text-base sm:text-lg',
      sectionTitle: 'text-[11px] mb-1.5',
    },
    standard: {
      padding: 'p-4 sm:p-6 md:p-8',
      spacing: 'space-y-3.5',
      bulletGap: 'space-y-1',
      fontSize: 'text-xs',
      titleSize: 'text-lg sm:text-xl',
      sectionTitle: 'text-xs mb-2',
    },
    relaxed: {
      padding: 'p-5 sm:p-8 md:p-10',
      spacing: 'space-y-5',
      bulletGap: 'space-y-1.5',
      fontSize: 'text-sm',
      titleSize: 'text-xl sm:text-2xl',
      sectionTitle: 'text-sm mb-2.5',
    },
  }[density];

  return (
    <div className="w-full flex flex-col items-center gap-3 min-w-0">
      {pageMode === 'one-page' && isOverflowingOnePage && (
        <div className="w-full max-w-[700px] px-3.5 py-2 rounded-lg border border-border-strong bg-bg-surface text-[11px] text-fg-secondary flex items-center justify-between gap-2">
          <span>
            Content exceeds 1 A4 page. Switch to <strong className="text-fg-primary">Compact</strong> density, uncheck items, or select <strong className="text-fg-primary">Auto</strong> pages.
          </span>
        </div>
      )}

      {/* Scaled A4 Sheet Container */}
      <div
        ref={sheetRef}
        className={`w-full max-w-[700px] bg-white text-zinc-900 shadow-2xl rounded-sm border border-zinc-300 font-sans ${densityStyles.padding} transition-all duration-150 select-text min-w-0 ${
          pageMode === 'one-page'
            ? 'sm:min-h-[760px] md:aspect-[1/1.414] md:max-h-[990px] md:overflow-hidden'
            : 'sm:min-h-[760px] overflow-visible'
        }`}
      >
        {/* Header */}
        <header className="border-b-2 border-zinc-900 pb-3 mb-3">
          <h1 className={`font-black uppercase tracking-wider text-zinc-900 ${densityStyles.titleSize}`}>
            {personal.name}
          </h1>
          <p className="font-semibold text-zinc-700 text-xs tracking-tight mb-1.5">
            {personal.titles.join(' | ')}
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[10px] text-zinc-600">
            <span>{personal.location}</span>
            <span>•</span>
            <span className="font-medium">{personal.emailProfessional}</span>
            {personal.portfolioUrl && (
              <>
                <span>•</span>
                <a
                  href={personal.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-2 hover:text-zinc-900"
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
        </header>

        <div className={densityStyles.spacing}>
          {/* Technical Skills */}
          {data.skills.length > 0 && (
            <section>
              <h2 className={`font-bold uppercase tracking-wider border-b border-zinc-400 pb-0.5 text-zinc-900 ${densityStyles.sectionTitle}`}>
                Technical Skills
              </h2>
              <div className="space-y-1.5 text-zinc-800 text-[11px]">
                {data.skills.map((skillGroup) => (
                  <div key={skillGroup.category} className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 min-w-0">
                    <span className="font-bold sm:w-28 shrink-0 text-zinc-900">
                      {skillGroup.category}:
                    </span>
                    <span className="text-zinc-700 leading-tight min-w-0 break-words">
                      {skillGroup.items.join(', ')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Professional Experience */}
          {data.experiences.length > 0 && (
            <section>
              <h2 className={`font-bold uppercase tracking-wider border-b border-zinc-400 pb-0.5 text-zinc-900 ${densityStyles.sectionTitle}`}>
                Experience
              </h2>
              <div className="space-y-2.5">
                {data.experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-baseline text-xs">
                      <div>
                        <strong className="text-zinc-900 font-bold">{exp.title}</strong>
                        <span className="text-zinc-600 italic"> — {exp.company}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 font-medium">
                        {exp.startDate} – {exp.endDate}
                      </span>
                    </div>
                    {exp.bullets.length > 0 && (
                      <ul className={`list-disc list-inside mt-1 text-[11px] text-zinc-700 leading-tight ${densityStyles.bulletGap}`}>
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
          )}

          {/* Featured Projects */}
          {data.projects.length > 0 && (
            <section>
              <h2 className={`font-bold uppercase tracking-wider border-b border-zinc-400 pb-0.5 text-zinc-900 ${densityStyles.sectionTitle}`}>
                Featured Projects
              </h2>
              <div className="space-y-2">
                {data.projects.map((proj) => (
                  <div key={proj.id}>
                    <div className="flex justify-between items-baseline text-xs">
                      <strong className="text-zinc-900 font-bold">{proj.title}</strong>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {proj.techStack.join(', ')}
                      </span>
                    </div>
                    {proj.bullets.length > 0 && (
                      <ul className={`list-disc list-inside mt-0.5 text-[11px] text-zinc-700 leading-tight ${densityStyles.bulletGap}`}>
                        {proj.bullets.map((bullet, idx) => (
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
          )}

          {/* Certifications */}
          {data.certificates.length > 0 && (
            <section>
              <h2 className={`font-bold uppercase tracking-wider border-b border-zinc-400 pb-0.5 text-zinc-900 ${densityStyles.sectionTitle}`}>
                Certifications
              </h2>
              <div className="space-y-1 text-[11px]">
                {data.certificates.map((cert) => (
                  <div key={cert.id} className="flex justify-between items-baseline">
                    <span className="text-zinc-800">
                      <strong className="font-semibold text-zinc-900">{cert.title}</strong> ({cert.issuer})
                    </span>
                    <span className="text-[10px] text-zinc-500">{cert.issueDate}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Additional Details (Languages & Hobbies) */}
          {data.personalDetails.length > 0 && (
            <section>
              <h2 className={`font-bold uppercase tracking-wider border-b border-zinc-400 pb-0.5 text-zinc-900 ${densityStyles.sectionTitle}`}>
                Additional Details
              </h2>
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 text-[11px] min-w-0">
                <span className="font-bold sm:w-28 shrink-0 text-zinc-900">
                  Languages & Interests:
                </span>
                <span className="text-zinc-700 leading-tight min-w-0 break-words">
                  {data.personalDetails
                    .map((d) => `${d.label}${d.proficiency ? ` (${d.proficiency})` : ''}`)
                    .join(' • ')}
                </span>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
