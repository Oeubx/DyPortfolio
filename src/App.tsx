import { Suspense, lazy, useEffect, useState, useCallback, useMemo } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ExperiencesPage } from './pages/ExperiencesPage';
import { LanguagesPage } from './pages/LanguagesPage';
import { SkillsPage } from './pages/SkillsPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { AboutPage } from './pages/AboutPage';
import { DynamicResumePage } from './pages/DynamicResumePage';
import { PostDownloadModal } from './components/resume/PostDownloadModal';
import { dataService } from './lib/supabaseClient';

// Compile-time dead-code elimination: completely stripped from production bundle
const AdminModal = __ADMIN_ENABLED__
  ? lazy(() =>
      import('./components/admin/AdminModal').then((m) => ({ default: m.AdminModal }))
    )
  : null;
import starterData from '../public/data/starterData.json';
import {
  CertificateItem,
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

export default function App() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [languages, setLanguages] = useState<LanguageItem[]>([]);
  const [skillItems, setSkillItems] = useState<SkillItem[]>([]);
  const [skills, setSkills] = useState<SkillCategory[]>(starterData.skills);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [personalDetails, setPersonalDetails] = useState<PersonalDetailItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [activeLogId, setActiveLogId] = useState<string | null>(null);

  const loadPortfolioData = useCallback(async () => {
    try {
      const [resumeData, loadedLanguages, loadedSkills, certs, details] = await Promise.all([
        dataService.getResumeItems(),
        dataService.getLanguages(),
        dataService.getSkillItems(),
        dataService.getCertificates(),
        dataService.getPersonalDetails(),
      ]);

      setExperiences(resumeData.experiences);
      setProjects(resumeData.projects);
      setLanguages(loadedLanguages);
      setSkillItems(loadedSkills);
      setCertificates(certs);
      setPersonalDetails(details);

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
        groupedSkills.size > 0
          ? Array.from(groupedSkills.entries()).map(([category, val]) => ({
              category,
              items: val.items,
              tags: Array.from(val.tags),
            }))
          : starterData.skills
      );
    } catch (err) {
      console.error('Failed to load portfolio data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolioData();
  }, [loadPortfolioData]);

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

  // Handles download telemetry & opens post-download modal
  const handleDownloadTriggered = async (presetName: string, selectedCount: number) => {
    try {
      const logId = await dataService.logDownload({
        presetName,
        selectedItemCount: selectedCount,
        consentLoggedIp: false,
      });
      setActiveLogId(logId);
      console.info(`[Download Event] Registered log '${logId}' for preset '${presetName}' (${selectedCount} items)`);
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
        certificates: visibleCertificates,
        personalDetails: resumePersonalDetails,
      };

      const doc = <ResumePDFDocument data={defaultPayload} />;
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
      <AuthProvider>
        <div className="min-h-screen bg-bg-primary text-fg-primary transition-colors duration-200 flex flex-col justify-between">
          <div>
            <Navbar />

            {isLoading ? (
              <div className="max-w-5xl mx-auto py-32 px-6 text-center text-sm text-fg-muted">
                Loading dynamic portfolio components...
              </div>
            ) : (
              <main>
                <HomePage onNavigateToResume={handleQuickDownload} />
                <ProjectsPage projects={projects} />
                <ExperiencesPage experiences={experiences} />
                <LanguagesPage languages={languages} />
                <SkillsPage skills={skillItems} />
                <CertificatesPage certificates={certificates} />
                <AboutPage personalDetails={personalDetails} />
                <DynamicResumePage
                  experiences={experiences}
                  projects={projects}
                  skills={skills}
                  certificates={visibleCertificates}
                  personalDetails={resumePersonalDetails}
                  onDownloadTriggered={handleDownloadTriggered}
                />
              </main>
            )}
          </div>

          <Footer
            onQuickDownload={handleQuickDownload}
            onOpenAdmin={__ADMIN_ENABLED__ ? () => setIsAdminModalOpen(true) : undefined}
          />

          {/* Post-Download Feedback Modal */}
          <PostDownloadModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSubmit={handleModalSubmit}
          />

          {/* Admin Management Modal (Staging / Local Dev Only) */}
          {__ADMIN_ENABLED__ && AdminModal && isAdminModalOpen && (
            <Suspense fallback={null}>
              <AdminModal
                isOpen={isAdminModalOpen}
                onClose={() => setIsAdminModalOpen(false)}
                experiences={experiences}
                languages={languages}
                skillItems={skillItems}
                certificates={certificates}
                personalDetails={personalDetails}
                onRefreshData={loadPortfolioData}
              />
            </Suspense>
          )}
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
