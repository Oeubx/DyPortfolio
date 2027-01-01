import { useEffect, useState, useCallback, useMemo, useRef, lazy, Suspense } from 'react';
import { ArrowDown } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ExperiencesPage } from './pages/ExperiencesPage';
import { AboutPage } from './pages/AboutPage';
import { DynamicResumePage } from './pages/DynamicResumePage';
import { PostDownloadModal } from './components/resume/PostDownloadModal';
import { dataService } from './lib/supabaseClient';
import {
  CertificateItem,
  ContactSettings,
  EDUCATION_LEVEL_META,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  PersonalDetailItem,
  PROFICIENCY_TIER_META,
  ProjectItem,
  SkillCategory,
  SkillItem,
} from './types';
import { pdf } from '@react-pdf/renderer';
import { ResumePDFDocument } from './components/resume/ResumePDF';
import { portfolioConfig } from '../portfolio.config';

const LazyAdminPortalHost = __ADMIN_ENABLED__
  ? lazy(() =>
      import('./components/admin/AdminModal').then((m) => ({
        default: m.AdminPortalHost,
      }))
    )
  : null;

export default function App() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [languages, setLanguages] = useState<LanguageItem[]>([]);
  const [skillItems, setSkillItems] = useState<SkillItem[]>([]);
  const [skills, setSkills] = useState<SkillCategory[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [personalDetails, setPersonalDetails] = useState<PersonalDetailItem[]>([]);
  const [contactSettings, setContactSettings] = useState<ContactSettings | null>(null);
  const [profileAvatarUrl, setProfileAvatarUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [activeLogId, setActiveLogId] = useState<string | null>(null);

  // Conditional navbar brand visibility (hidden while #home is in view)
  const [isHomeInView, setIsHomeInView] = useState<boolean>(true);
  // Conditional footer visibility state (hidden until bottommost section or explicit open)
  const [isFooterRevealed, setIsFooterRevealed] = useState<boolean>(false);
  const [isInAboutOrResume, setIsInAboutOrResume] = useState<boolean>(false);
  const [isFooterInView, setIsFooterInView] = useState<boolean>(false);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const footerWrapperRef = useRef<HTMLDivElement | null>(null);

  const loadPortfolioData = useCallback(async (forceRefresh = false) => {
    setLoadError(null);
    try {
      const snapshot = await dataService.getPortfolioSnapshot({ forceRefresh });
      const {
        experiences: loadedExperiences,
        projects: loadedProjects,
        education: loadedEducation,
        languages: loadedLanguages,
        skillItems: loadedSkills,
        certificates: certs,
        personalDetails: details,
        contactSettings: loadedContacts,
        avatarUrl,
      } = snapshot;

      setExperiences(loadedExperiences);
      setProjects(loadedProjects);
      setEducation(loadedEducation);
      setLanguages(loadedLanguages);
      setSkillItems(loadedSkills);
      setCertificates(certs);
      setPersonalDetails(details);
      setContactSettings(loadedContacts);
      setProfileAvatarUrl(avatarUrl);

      // Synthesize ATS skill categories from visible tech languages + tiered skillItems
      const techLangs = loadedLanguages.filter((l) => l.isVisible && l.track === 'tech');
      const groupedSkills = new Map<string, { items: string[]; tags: Set<string> }>();
      if (techLangs.length > 0) {
        groupedSkills.set('Languages', {
          items: techLangs.map((l) => l.name),
          tags: new Set(techLangs.flatMap((l) => l.tags)),
        });
      }
      for (const s of loadedSkills.filter((item) => item.isVisible)) {
        const entry = groupedSkills.get(s.category) ?? { items: [], tags: new Set<string>() };
        entry.items.push(s.name);
        s.tags.forEach((t) => entry.tags.add(t));
        groupedSkills.set(s.category, entry);
      }
      setSkills(
        Array.from(groupedSkills.entries()).map(([category, val]) => ({
          category,
          items: val.items,
          tags: Array.from(val.tags),
        }))
      );
    } catch (err) {
      console.error('Failed to load portfolio data from Supabase:', err);
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Could not connect to Supabase. Please check your configuration.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolioData();
  }, [loadPortfolioData]);

  // Dynamically update browser tab favicon to the fetched circular profile avatar (with static PR fallback)
  useEffect(() => {
    const cleanUrl = (profileAvatarUrl || '').trim();
    if (!cleanUrl) return;

    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!iconLink) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (cancelled) return;
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          iconLink.type = 'image/png';
          iconLink.href = cleanUrl;
          return;
        }
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        // Center-crop image into circular icon
        const minDim = Math.min(img.naturalWidth || size, img.naturalHeight || size);
        const sx = ((img.naturalWidth || size) - minDim) / 2;
        const sy = ((img.naturalHeight || size) - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        iconLink.type = 'image/png';
        iconLink.href = canvas.toDataURL('image/png');
      } catch {
        // CORS-tainted canvas fallback: point favicon directly to avatar URL
        iconLink.type = 'image/png';
        iconLink.href = cleanUrl;
      }
    };

    img.onerror = () => {
      // Keep the static PR SVG fallback in index.html if the avatar fails to load
    };

    img.src = cleanUrl;

    return () => {
      cancelled = true;
    };
  }, [profileAvatarUrl]);

  // Observe bottom sentinel (auto-reveal footer at bottommost section) and #about / #resume for contextual pill
  useEffect(() => {
    if (isLoading || typeof IntersectionObserver === 'undefined') return;

    const sentinel = bottomSentinelRef.current;
    const homeEl = document.getElementById('home');
    const aboutEl = document.getElementById('about');
    const resumeEl = document.getElementById('resume');
    const visibleSections = new Set<string>();

    const homeObserver = new IntersectionObserver(
      (entries) => {
        setIsHomeInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '-64px 0px 0px 0px', threshold: 0.05 }
    );
    if (homeEl) {
      homeObserver.observe(homeEl);
    }

    const sentinelObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsFooterRevealed(true);
        }
      },
      { rootMargin: '0px 0px 80px 0px', threshold: 0.01 }
    );

    if (sentinel) {
      sentinelObserver.observe(sentinel);
    }

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleSections.add(entry.target.id);
          } else {
            visibleSections.delete(entry.target.id);
          }
        }
        setIsInAboutOrResume(visibleSections.size > 0);
      },
      { threshold: 0.1 }
    );

    if (aboutEl) sectionObserver.observe(aboutEl);
    if (resumeEl) sectionObserver.observe(resumeEl);

    return () => {
      homeObserver.disconnect();
      sentinelObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, [isLoading]);

  // Hide contextual pill automatically once the revealed footer is on screen
  useEffect(() => {
    if (!isFooterRevealed || typeof IntersectionObserver === 'undefined') return;
    const footerEl = footerWrapperRef.current;
    if (!footerEl) return;

    const footerObserver = new IntersectionObserver(
      (entries) => {
        setIsFooterInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 }
    );

    footerObserver.observe(footerEl);
    return () => footerObserver.disconnect();
  }, [isFooterRevealed]);

  const handleRevealAndScrollToFooter = useCallback(() => {
    setIsFooterRevealed(true);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    });
  }, []);

  // Combine visible spoken languages (from public.languages) + visible personal details (hobbies/highlights) for the resume
  const resumePersonalDetails = useMemo<PersonalDetailItem[]>(() => {
    const spokenEntries: PersonalDetailItem[] = languages
      .filter((l) => l.isVisible && l.track === 'spoken')
      .map((l) => ({
        id: `spoken-${l.id}`,
        category: 'language',
        label: l.name,
        proficiency: l.note || PROFICIENCY_TIER_META[l.tier].label,
        isVisible: true,
      }));
    const hobbyEntries = personalDetails.filter(
      (d) => d.isVisible && d.category !== 'language'
    );
    return [...spokenEntries, ...hobbyEntries];
  }, [languages, personalDetails]);

  const visibleCertificates = useMemo(
    () => certificates.filter((c) => c.isVisible),
    [certificates]
  );

  const activeEducation = useMemo(
    () =>
      [...education]
        .filter((item) => item.isActive)
        .sort((a, b) => {
          const orderA = a.level ? EDUCATION_LEVEL_META[a.level].order : 99;
          const orderB = b.level ? EDUCATION_LEVEL_META[b.level].order : 99;
          return orderA - orderB;
        }),
    [education]
  );

  // Handles download telemetry & opens post-download modal
  const handleDownloadTriggered = async (presetName: string, selectedCount: number) => {
    try {
      const logId = await dataService.logDownload({
        presetName,
        selectedItemCount: selectedCount,
        consentLoggedIp: false,
      });
      setActiveLogId(logId);
      if (import.meta.env.DEV) {
        console.info(`[Download Event] Registered log '${logId}' for preset '${presetName}' (${selectedCount} items)`);
      }
    } catch (err) {
      console.warn('Failed to record initial download log:', err);
    } finally {
      setTimeout(() => {
        setIsModalOpen(true);
      }, 700);
    }
  };

  // Quick download from footer / hero
  const handleQuickDownload = async () => {
    try {
      const quickSelectedCount =
        experiences.length +
        projects.length +
        skills.length +
        activeEducation.length +
        visibleCertificates.length;

      const logId = await dataService.logDownload({
        presetName: 'Quick Download',
        selectedItemCount: quickSelectedCount,
        consentLoggedIp: false,
      });
      setActiveLogId(logId);

      const defaultPayload = {
        experiences,
        projects,
        skills,
        education: activeEducation,
        certificates: visibleCertificates,
        personalDetails: resumePersonalDetails,
      };

      const doc = (
        <ResumePDFDocument
          data={defaultPayload}
          pageMode="auto"
          designTemplate="classic-bw"
          projectsLayout="two-col"
          pairSkillsWithEducation={true}
          avatarUrl={profileAvatarUrl}
          contactSettings={contactSettings}
        />
      );
      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${portfolioConfig.personal.name.replace(/\s+/g, '_')}_Resume.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setTimeout(() => {
        setIsModalOpen(true);
      }, 700);
    } catch (err) {
      console.error('Failed to trigger quick download:', err);
    }
  };

  // Updates download log if user fills out optional form
  const handleModalSubmit = async (details: {
    name?: string;
    contact?: string;
    reason?: string;
    consentLoggedIp?: boolean;
  }) => {
    if (activeLogId) {
      await dataService.updateDownloadLead(activeLogId, {
        name: details.name,
        contact: details.contact,
        reason: details.reason,
        consentLoggedIp: details.consentLoggedIp,
      });
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-dvh bg-bg-primary text-fg-primary transition-colors duration-200 flex flex-col justify-between">
          <div>
            <Navbar
              avatarUrl={profileAvatarUrl}
              showBrand={Boolean(loadError) || !isHomeInView}
              contactSettings={contactSettings}
              isHomeInView={isHomeInView}
              onQuickDownload={handleQuickDownload}
              onJumpToFooter={handleRevealAndScrollToFooter}
            />

            {isLoading ? (
              <div className="max-w-5xl mx-auto py-32 px-4 sm:px-6 text-center text-sm text-fg-muted">
                Loading dynamic portfolio from Supabase...
              </div>
            ) : loadError ? (
              <div className="max-w-xl mx-auto my-24 px-4 sm:px-6">
                <div className="p-6 rounded-2xl border border-border-default bg-bg-surface/60 text-center space-y-3">
                  <h2 className="text-base font-bold text-fg-primary">
                    Unable to Load Portfolio Data
                  </h2>
                  <p className="text-xs text-fg-secondary leading-relaxed">
                    {loadError}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoading(true);
                      loadPortfolioData(true);
                    }}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
                  >
                    Retry Connection
                  </button>
                </div>
              </div>
            ) : (
              <main>
                <HomePage
                  avatarUrl={profileAvatarUrl}
                  contactSettings={contactSettings}
                  onNavigateToResume={handleQuickDownload}
                  onJumpToFooter={handleRevealAndScrollToFooter}
                />
                <ProjectsPage projects={projects} />
                <ExperiencesPage experiences={experiences} />
                <AboutPage
                  education={education}
                  certificates={certificates}
                  languages={languages}
                  skills={skillItems}
                  personalDetails={personalDetails}
                  contactSettings={contactSettings}
                />
                <DynamicResumePage
                  experiences={experiences}
                  projects={projects}
                  skills={skills}
                  education={activeEducation}
                  certificates={visibleCertificates}
                  personalDetails={resumePersonalDetails}
                  contactSettings={contactSettings}
                  avatarUrl={profileAvatarUrl}
                  onDownloadTriggered={handleDownloadTriggered}
                />
                {/* Bottommost sentinel: auto-reveals footer when reached */}
                <div ref={bottomSentinelRef} aria-hidden="true" className="h-px -mt-px w-full" />
              </main>
            )}
          </div>

          {isFooterRevealed && (
            <div ref={footerWrapperRef}>
              <Footer
                avatarUrl={profileAvatarUrl}
                contactSettings={contactSettings}
                onQuickDownload={handleQuickDownload}
                onOpenAdmin={__ADMIN_ENABLED__ ? () => setIsAdminModalOpen(true) : undefined}
              />
            </div>
          )}

          {/* Contextual Footer Trigger Pill on About Me & Dynamic Resume */}
          {!isLoading && isInAboutOrResume && !isFooterInView && (
            <button
              type="button"
              onClick={handleRevealAndScrollToFooter}
              className="fixed right-4 sm:right-6 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-full border border-border-strong bg-bg-primary/95 backdrop-blur-md text-xs font-semibold text-fg-primary shadow-lg hover:bg-bg-surface transition"
              aria-label="Reveal Contact and Footer section"
            >
              <span>Contact & Details</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Post-Download Feedback Modal */}
          <PostDownloadModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSubmit={handleModalSubmit}
          />

          {/* Staging-only Admin Management Modal (compile-time stripped on production) */}
          {__ADMIN_ENABLED__ && LazyAdminPortalHost && isAdminModalOpen && (
            <Suspense fallback={null}>
              <LazyAdminPortalHost
                isOpen={isAdminModalOpen}
                onClose={() => setIsAdminModalOpen(false)}
                projects={projects}
                experiences={experiences}
                education={education}
                languages={languages}
                skillItems={skillItems}
                certificates={certificates}
                personalDetails={personalDetails}
                contactSettings={contactSettings}
                avatarUrl={profileAvatarUrl}
                onRefreshData={() => loadPortfolioData(true)}
              />
            </Suspense>
          )}
      </div>
    </ThemeProvider>
  );
}
