import React, { useCallback, useEffect, useState } from 'react';
import {
  X,
  Shield,
  Award,
  Heart,
  BarChart3,
  LogOut,
  Wrench,
  Layers,
  Briefcase,
  User,
  Mail,
  KeyRound,
  Clock,
  Contact,
} from 'lucide-react';
import {
  CertificateItem,
  ContactSettings,
  ExperienceItem,
  LanguageItem,
  PersonalDetailItem,
  ProjectItem,
  SkillItem,
} from '../../types';
import { CertManager } from './CertManager';
import { PersonalDetailsManager } from './PersonalDetailsManager';
import { LanguagesSkillsManager } from './LanguagesSkillsManager';
import { AnalyticsViewer } from './AnalyticsViewer';
import { ProjectsManager } from './ProjectsManager';
import { ExperiencesManager } from './ExperiencesManager';
import { ProfileAvatarManager } from './ProfileAvatarManager';
import { ContactSettingsManager } from './ContactSettingsManager';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../lib/supabaseClient';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  languages: LanguageItem[];
  skillItems: SkillItem[];
  certificates: CertificateItem[];
  personalDetails: PersonalDetailItem[];
  contactSettings: ContactSettings | null;
  avatarUrl: string | null;
  onRefreshData: () => Promise<void>;
}

type AdminTab =
  | 'projects'
  | 'experiences'
  | 'certs'
  | 'langskills'
  | 'details'
  | 'contacts'
  | 'avatar'
  | 'analytics';

function formatRemaining(expiresAt: number | null): string {
  if (!expiresAt) return '';
  const diffMs = Math.max(0, expiresAt - Date.now());
  const totalMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hours}h ${mins}m left`;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  projects,
  experiences,
  languages,
  skillItems,
  certificates,
  personalDetails,
  contactSettings,
  avatarUrl,
  onRefreshData,
}) => {
  const {
    user,
    isAdminAuthorized,
    otpExpiresAt,
    isConfigured,
    sendAdminOtp,
    verifyAdminOtp,
    signOut,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [adminProjects, setAdminProjects] = useState<ProjectItem[]>(projects);
  const [adminExperiences, setAdminExperiences] = useState<ExperienceItem[]>(experiences);

  // Email OTP Auth Gate state
  const [emailInput, setEmailInput] = useState<string>(user?.email || '');
  const [otpInput, setOtpInput] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const loadAdminItems = useCallback(async () => {
    if (!isAdminAuthorized) return;
    try {
      const all = await dataService.getAllResumeItemsAdmin();
      setAdminProjects(all.projects);
      setAdminExperiences(all.experiences);
    } catch {
      setAdminProjects(projects);
      setAdminExperiences(experiences);
    }
  }, [isAdminAuthorized, projects, experiences]);

  useEffect(() => {
    if (isOpen && isAdminAuthorized) {
      loadAdminItems();
    }
  }, [isOpen, isAdminAuthorized, loadAdminItems]);

  const handleRefreshAll = async () => {
    await onRefreshData();
    await loadAdminItems();
  };

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      await sendAdminOtp(emailInput);
      setOtpSent(true);
      setAuthNotice(`6-digit OTP sent to ${emailInput.trim()}. Valid for 12 hours once verified.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      await verifyAdminOtp(emailInput, otpInput);
      setOtpInput('');
      setOtpSent(false);
      setAuthNotice(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid or expired OTP code.');
    } finally {
      setAuthLoading(false);
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'projects', label: `Projects (${adminProjects.length})`, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'experiences', label: `Experiences (${adminExperiences.length})`, icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'certs', label: `Certificates (${certificates.length})`, icon: <Award className="w-3.5 h-3.5" /> },
    { id: 'langskills', label: 'Languages & Skills', icon: <Wrench className="w-3.5 h-3.5" /> },
    {
      id: 'details',
      label: `Hobbies (${personalDetails.filter((d) => d.category !== 'language').length})`,
      icon: <Heart className="w-3.5 h-3.5" />,
    },
    { id: 'contacts', label: 'Contacts & Status', icon: <Contact className="w-3.5 h-3.5" /> },
    { id: 'avatar', label: 'Avatar', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'analytics', label: 'Telemetry', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="relative w-full max-w-5xl max-h-[92dvh] flex flex-col rounded-2xl border border-border-default bg-bg-primary shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-border-default bg-bg-surface/40">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-accent-bg text-accent-fg shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="admin-modal-title"
                className="font-bold text-sm sm:text-base text-fg-primary flex flex-wrap items-center gap-2"
              >
                <span>Admin Management Portal</span>
                {isAdminAuthorized && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-bg-elevated border border-border-default text-fg-primary">
                    <Clock className="w-3 h-3" />
                    <span>{formatRemaining(otpExpiresAt)}</span>
                  </span>
                )}
              </h3>
              <p className="text-xs text-fg-muted truncate">
                Full Supabase portfolio control protected by Email OTP (12-hour session).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-h-10 min-w-10 p-2 rounded-lg text-fg-muted hover:text-fg-primary hover:bg-bg-surface transition shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Email OTP Auth Barrier */}
        {!isAdminAuthorized ? (
          <div className="p-6 sm:p-10 max-w-md w-full mx-auto my-auto space-y-5 overflow-y-auto">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full border border-border-default flex items-center justify-center mx-auto text-fg-primary bg-bg-surface">
                {otpSent ? <KeyRound className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
              </div>
              <h4 className="font-bold text-lg text-fg-primary">
                Admin OTP Verification
              </h4>
              <p className="text-xs text-fg-muted leading-relaxed">
                Sign in with your designated admin email to receive a 6-digit OTP code. Once verified, this session stays unlocked for 12 hours.
              </p>
            </div>

            {!isConfigured ? (
              <div className="p-4 rounded-xl border border-status-error/40 bg-status-error/10 text-xs text-status-error text-center">
                Supabase is not configured. Set <code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>, and <code>VITE_ADMIN_EMAIL</code> in your environment.
              </div>
            ) : !otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Admin Email Address
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                {authError && (
                  <p className="text-status-error font-medium">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accent-bg text-accent-fg font-bold hover:bg-accent-hover transition shadow-sm disabled:opacity-50"
                >
                  <Mail className="w-4 h-4" />
                  <span>{authLoading ? 'Sending OTP...' : 'Send 6-Digit OTP'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3 text-xs">
                {authNotice && (
                  <div className="p-3 rounded-xl border border-border-default bg-bg-surface text-fg-secondary">
                    {authNotice}
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    6-Digit OTP Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-default bg-bg-surface text-fg-primary font-mono tracking-widest text-center text-base"
                  />
                </div>

                {authError && (
                  <p className="text-status-error font-medium">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accent-bg text-accent-fg font-bold hover:bg-accent-hover transition shadow-sm disabled:opacity-50"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{authLoading ? 'Verifying...' : 'Verify & Unlock (12h)'}</span>
                </button>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpInput('');
                      setAuthError(null);
                    }}
                    className="text-fg-muted hover:text-fg-primary transition"
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={handleSendOtp}
                    className="text-fg-secondary hover:text-fg-primary font-semibold transition"
                  >
                    Resend code
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <>
            {/* Top Navigation Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-6 pt-3 border-b border-border-default">
              <div className="flex items-center gap-4 overflow-x-auto pb-0.5">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 pb-3 text-xs font-bold transition border-b-2 whitespace-nowrap shrink-0 ${
                      activeTab === tab.id
                        ? 'border-fg-primary text-fg-primary'
                        : 'border-transparent text-fg-muted hover:text-fg-primary'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Sign Out / Lock */}
              <div className="flex items-center justify-end gap-3 pb-2.5 text-xs shrink-0">
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 text-fg-muted hover:text-status-error text-[11px] font-semibold transition"
                  title="Lock Admin Portal & Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Lock ({user?.email})</span>
                </button>
              </div>
            </div>

            {/* Tab Contents */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0">
              {activeTab === 'projects' && (
                <ProjectsManager projects={adminProjects} onRefresh={handleRefreshAll} />
              )}
              {activeTab === 'experiences' && (
                <ExperiencesManager experiences={adminExperiences} onRefresh={handleRefreshAll} />
              )}
              {activeTab === 'certs' && (
                <CertManager certificates={certificates} onRefresh={handleRefreshAll} />
              )}
              {activeTab === 'langskills' && (
                <LanguagesSkillsManager
                  experiences={adminExperiences}
                  languages={languages}
                  skillItems={skillItems}
                  onRefresh={handleRefreshAll}
                />
              )}
              {activeTab === 'details' && (
                <PersonalDetailsManager details={personalDetails} onRefresh={handleRefreshAll} />
              )}
              {activeTab === 'contacts' && (
                <ContactSettingsManager
                  contactSettings={contactSettings}
                  onRefresh={handleRefreshAll}
                />
              )}
              {activeTab === 'avatar' && (
                <ProfileAvatarManager avatarUrl={avatarUrl} onRefresh={handleRefreshAll} />
              )}
              {activeTab === 'analytics' && <AnalyticsViewer />}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
