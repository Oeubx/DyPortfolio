import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Gamepad2,
  Globe,
  GraduationCap,
  Heart,
  MapPin,
  School,
  Sparkles,
  User,
} from 'lucide-react';
import { portfolioConfig } from '../../portfolio.config';
import {
  AboutSectionKey,
  CertificateItem,
  ContactSettings,
  EDUCATION_LEVEL_META,
  EducationItem,
  LanguageItem,
  PersonalDetailItem,
  SkillItem,
} from '../types';
import { resolvePersonalContact } from '../lib/contactSettings';
import { CertificatesPage } from './CertificatesPage';
import { LanguagesPage } from './LanguagesPage';
import { SkillsPage } from './SkillsPage';

interface AboutPageProps {
  education: EducationItem[];
  certificates: CertificateItem[];
  languages: LanguageItem[];
  skills: SkillItem[];
  personalDetails: PersonalDetailItem[];
  contactSettings?: ContactSettings | null;
}

const CANONICAL_SECTION_ORDER: AboutSectionKey[] = [
  'skills',
  'education',
  'certificates',
  'languages',
  'hobbies',
  'others',
];

const buildGoogleMapsUrl = (location: string, customUrl?: string): string => {
  const trimmedCustom = (customUrl || '').trim();
  if (trimmedCustom) return trimmedCustom;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.trim())}`;
};

const SchoolBadgeIcon: React.FC<{ iconUrl?: string; schoolName: string }> = ({
  iconUrl,
  schoolName,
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
        alt={`${schoolName} logo`}
        onError={() => setHasError(true)}
        className="w-5 h-5 rounded object-cover border border-border-default bg-bg-surface shrink-0 mt-0.5"
      />
    );
  }

  return <School className="w-4 h-4 text-fg-muted shrink-0 mt-0.5" aria-hidden="true" />;
};

export const AboutPage: React.FC<AboutPageProps> = ({
  education,
  certificates,
  languages,
  skills,
  personalDetails,
  contactSettings,
}) => {
  const { personal } = portfolioConfig;
  const resolved = resolvePersonalContact(contactSettings);

  const [copiedGameIdKey, setCopiedGameIdKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyGameId = (id: string, value: string) => {
    const fallbackCopy = () => {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(value).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    setCopiedGameIdKey(id);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedGameIdKey((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const hobbies = personalDetails.filter((d) => d.category === 'hobby' && d.isVisible);
  const games = personalDetails.filter((d) => d.category === 'game' && d.isVisible);
  const others = personalDetails.filter(
    (d) => (d.category === 'interest' || d.category === 'custom') && d.isVisible
  );

  const sortedEducation = [...education]
    .filter((item) => item.isActive)
    .sort((a, b) => {
      const orderA = a.level ? EDUCATION_LEVEL_META[a.level].order : 99;
      const orderB = b.level ? EDUCATION_LEVEL_META[b.level].order : 99;
      return orderA - orderB;
    });

  // Layout & compact display preferences (defaults: Skills Left + Education Right)
  const pairedEnabled = contactSettings?.aboutPairedEnabled ?? true;
  const pairedLeft: AboutSectionKey = contactSettings?.aboutPairedLeft ?? 'skills';
  const rawPairedRight: AboutSectionKey = contactSettings?.aboutPairedRight ?? 'education';
  const pairedRight: AboutSectionKey =
    rawPairedRight === pairedLeft
      ? pairedLeft === 'education'
        ? 'skills'
        : 'education'
      : rawPairedRight;

  const showSkillNotes = contactSettings?.aboutShowSkillNotes ?? true;
  const showEducationAddress = contactSettings?.aboutShowEducationAddress ?? true;
  const showEducationBullets = contactSettings?.aboutShowEducationBullets ?? true;

  const hasSectionContent = (key: AboutSectionKey): boolean => {
    switch (key) {
      case 'education':
        return sortedEducation.length > 0;
      case 'skills':
        return true;
      case 'languages':
        return true;
      case 'certificates':
        return true;
      case 'hobbies':
        return hobbies.length > 0 || games.length > 0;
      case 'others':
        return others.length > 0;
    }
  };

  const canRenderPairedRow =
    pairedEnabled && hasSectionContent(pairedLeft) && hasSectionContent(pairedRight);

  const orderedSections: AboutSectionKey[] = canRenderPairedRow
    ? [
        pairedLeft,
        pairedRight,
        ...CANONICAL_SECTION_ORDER.filter(
          (k) => k !== pairedLeft && k !== pairedRight && hasSectionContent(k)
        ),
      ]
    : CANONICAL_SECTION_ORDER.filter((k) => hasSectionContent(k));

  const sectionJumpMeta: Record<AboutSectionKey, { name: string; href: string }> = {
    education: { name: 'Education', href: '#education' },
    certificates: { name: 'Certificates', href: '#certificates' },
    languages: { name: 'Languages', href: '#languages' },
    skills: { name: 'Skills', href: '#skills' },
    hobbies: {
      name: games.length > 0 ? 'Hobbies & Games' : 'Hobbies',
      href: '#hobbies',
    },
    others: { name: 'Others', href: '#others' },
  };

  const jumpLinks = orderedSections.map((key) => sectionJumpMeta[key]);

  const renderEducationSection = (compact: boolean) => {
    if (sortedEducation.length === 0) return null;
    const useTwoColCards = !compact && sortedEducation.length > 1;
    return (
      <div
        id="education"
        className={
          compact ? 'scroll-mt-16' : 'pt-12 mt-12 border-t border-border-default scroll-mt-16'
        }
      >
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
            <GraduationCap className="w-4 h-4" />
            <span>Academic Background</span>
          </div>
          <h3 className="text-2xl font-extrabold tracking-tight text-fg-primary">
            Education
          </h3>
        </div>

        <div className={useTwoColCards ? 'grid grid-cols-1 md:grid-cols-2 gap-5' : 'space-y-4'}>
          {sortedEducation.map((item) => {
            const levelMeta = item.level ? EDUCATION_LEVEL_META[item.level] : null;
            return (
              <div
                key={item.id}
                className="p-5 sm:p-6 rounded-2xl border border-border-default bg-bg-primary hover:border-border-strong transition space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {levelMeta && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-border-default bg-bg-surface text-fg-primary">
                          {levelMeta.label}
                        </span>
                      )}
                      <h4 className="font-bold text-base text-fg-primary">
                        {item.degree}
                      </h4>
                    </div>

                    {/* Separate School & Optional Location Rows with Respective Icons */}
                    <div className="space-y-1.5 text-xs sm:text-sm">
                      <div className="flex items-start gap-2 font-medium text-fg-secondary">
                        <SchoolBadgeIcon
                          iconUrl={item.schoolIconUrl}
                          schoolName={item.institution}
                        />
                        <span className="leading-snug">{item.institution}</span>
                      </div>

                      {showEducationAddress && item.location && (
                        <div className="flex items-start gap-2 text-xs text-fg-muted">
                          <MapPin className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <a
                            href={buildGoogleMapsUrl(item.location, item.locationUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open location in Google Maps"
                            className="inline-flex items-center gap-1.5 text-fg-muted hover:text-fg-primary underline-offset-4 hover:underline transition leading-snug"
                          >
                            <span>{item.location}</span>
                            <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {(item.startDate || item.endDate) && (
                    <span className="text-xs font-mono text-fg-muted shrink-0">
                      {item.startDate || '?'} – {item.endDate || 'Present'}
                    </span>
                  )}
                </div>

                {showEducationBullets && item.bullets.length > 0 && (
                  <ul className="space-y-1 text-xs text-fg-secondary list-disc list-inside pt-1">
                    {item.bullets.map((bullet, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderHobbiesSection = (compact: boolean) => {
    if (hobbies.length === 0 && games.length === 0) return null;
    const gridClass = compact
      ? 'grid grid-cols-1 gap-4'
      : 'grid grid-cols-1 md:grid-cols-2 gap-6';

    return (
      <div
        id="hobbies"
        className={
          compact ? 'scroll-mt-16' : 'pt-12 mt-12 border-t border-border-default scroll-mt-16'
        }
      >
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
            <Heart className="w-4 h-4" />
            <span>Off the Clock</span>
          </div>
          <h3 className="text-2xl font-extrabold tracking-tight text-fg-primary">
            {games.length > 0 ? 'Hobbies & Games' : 'Hobbies & Personal Interests'}
          </h3>
        </div>

        <div className={gridClass}>
          {hobbies.length > 0 && (
            <div className="p-6 rounded-2xl border border-border-default bg-bg-primary">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border-default">
                <Heart className="w-4 h-4 text-fg-primary" />
                <h4 className="font-bold text-sm text-fg-primary uppercase tracking-wider">
                  Hobbies &amp; Interests
                </h4>
              </div>
              <div className="space-y-3">
                {hobbies.map((hobby) => (
                  <div key={hobby.id} className="flex items-center justify-between text-xs gap-4">
                    {hobby.linkUrl ? (
                      <a
                        href={hobby.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-fg-primary hover:underline underline-offset-4 transition"
                      >
                        <span>{hobby.label}</span>
                        <ExternalLink className="w-3 h-3 text-fg-muted shrink-0" />
                      </a>
                    ) : (
                      <span className="font-semibold text-fg-primary">{hobby.label}</span>
                    )}
                    {hobby.proficiency && (
                      <span className="text-fg-muted text-[11px] font-medium text-right">
                        {hobby.proficiency}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {games.length > 0 && (
            <div className="p-6 rounded-2xl border border-border-default bg-bg-primary">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border-default">
                <Gamepad2 className="w-4 h-4 text-fg-primary" />
                <h4 className="font-bold text-sm text-fg-primary uppercase tracking-wider">
                  Games
                </h4>
              </div>
              <div className="space-y-3.5">
                {games.map((game) => {
                  const isCopied = copiedGameIdKey === game.id;
                  return (
                    <div
                      key={game.id}
                      className="p-3.5 rounded-xl border border-border-default bg-bg-surface/40 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {game.linkUrl ? (
                          <a
                            href={game.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-bold text-xs text-fg-primary hover:underline underline-offset-4 transition"
                          >
                            <span>{game.label}</span>
                            <ExternalLink className="w-3 h-3 text-fg-muted shrink-0" />
                          </a>
                        ) : (
                          <span className="font-bold text-xs text-fg-primary">{game.label}</span>
                        )}

                        {game.gameRank && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border border-border-default bg-bg-primary text-fg-primary">
                            {game.gameRank}
                          </span>
                        )}
                      </div>

                      {game.gameId && (
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono text-fg-secondary truncate">
                            ID: {game.gameId}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyGameId(game.id, game.gameId!)}
                            aria-label={`Copy ${game.label} ID`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border-default bg-bg-primary text-[10px] font-semibold text-fg-secondary hover:text-fg-primary hover:border-border-strong transition shrink-0"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy ID</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {game.description && (
                        <p className="text-[11px] text-fg-muted leading-relaxed">
                          {game.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderOthersSection = (compact: boolean) => {
    if (others.length === 0) return null;
    return (
      <div
        id="others"
        className={
          compact ? 'scroll-mt-16' : 'pt-12 mt-12 border-t border-border-default scroll-mt-16'
        }
      >
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Beyond Engineering</span>
          </div>
          <h3 className="text-2xl font-extrabold tracking-tight text-fg-primary">
            Others
          </h3>
        </div>

        <div className="p-6 rounded-2xl border border-border-default bg-bg-surface/40">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-fg-primary" />
            <h4 className="font-bold text-sm text-fg-primary uppercase tracking-wider">
              Additional Highlights &amp; Organizations
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {others.map((item) =>
              item.linkUrl ? (
                <a
                  key={item.id}
                  href={item.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Visit ${item.label}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-border-default text-fg-primary bg-bg-primary hover:border-border-strong hover:bg-bg-surface transition"
                >
                  <span>
                    {item.label} {item.proficiency ? `• ${item.proficiency}` : ''}
                  </span>
                  <ExternalLink className="w-3 h-3 text-fg-muted shrink-0" />
                </a>
              ) : (
                <span
                  key={item.id}
                  className="px-3 py-1 rounded-full text-xs font-medium border border-border-default text-fg-secondary bg-bg-primary"
                >
                  {item.label} {item.proficiency ? `• ${item.proficiency}` : ''}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderSectionByKey = (key: AboutSectionKey, compact: boolean): React.ReactNode => {
    switch (key) {
      case 'education':
        return renderEducationSection(compact);
      case 'skills':
        return (
          <SkillsPage
            skills={skills}
            embedded
            compact={compact}
            showNotes={showSkillNotes}
          />
        );
      case 'languages':
        return <LanguagesPage languages={languages} embedded compact={compact} />;
      case 'certificates':
        return <CertificatesPage certificates={certificates} embedded compact={compact} />;
      case 'hobbies':
        return renderHobbiesSection(compact);
      case 'others':
        return renderOthersSection(compact);
    }
  };

  const unpairedSections = canRenderPairedRow
    ? orderedSections.slice(2)
    : orderedSections;

  return (
    <section id="about" className="py-20 border-b border-border-default scroll-mt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
            <User className="w-4 h-4" />
            <span>Behind the Code</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-fg-primary">
            About Me & Personal Details
          </h2>
        </div>

        {/* Narrative & Location */}
        <div className="max-w-3xl space-y-4 text-sm sm:text-base text-fg-secondary leading-relaxed mb-8">
          {resolved.aboutParagraphs.length > 0 ? (
            resolved.aboutParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))
          ) : (
            <>
              <p>
                Hello! I'm <strong className="text-fg-primary">{personal.name}</strong>, a developer dedicated to
                building clean, scalable web software with an emphasis on dynamic personalization, robust architecture, and
                transparent user experiences.
              </p>
              <p>
                I created <strong className="text-fg-primary">DyPortfolio</strong> (Dynamic + Portfolio) out of a real-world
                need: having a fast, reliable, and accessible portfolio that lets you customize resume contents on the fly based
                on role necessities while delivering high-speed, ATS-compliant single-page PDF exports anywhere you are.
              </p>
            </>
          )}
          {(resolved.aboutLocation || resolved.aboutAvailability) && (
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-fg-muted pt-2">
              {resolved.aboutLocation && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {resolved.aboutLocation}
                </span>
              )}
              {resolved.aboutAvailability && (
                <span className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  {resolved.aboutAvailability}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Subsection Jump Pills */}
        <nav aria-label="About Me subsections" className="flex flex-wrap items-center gap-2">
          {jumpLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex items-center min-h-10 sm:min-h-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border-default bg-bg-surface text-fg-secondary hover:text-fg-primary hover:border-border-strong transition"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Dynamic Paired 2-Column Row (Default: Skills Left + Education Right) */}
        {canRenderPairedRow && (
          <div className="pt-12 mt-12 border-t border-border-default grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="min-w-0">{renderSectionByKey(pairedLeft, true)}</div>
            <div className="min-w-0">{renderSectionByKey(pairedRight, true)}</div>
          </div>
        )}

        {/* Remaining Full-Width Subsections */}
        {unpairedSections.map((sectionKey) => (
          <React.Fragment key={sectionKey}>
            {renderSectionByKey(sectionKey, false)}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
};
