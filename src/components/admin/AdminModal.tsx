import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  Lock,
  Eye,
  EyeOff,
  Contact,
  Home,
  SlidersHorizontal,
  GraduationCap,
  RefreshCw,
  PauseCircle,
  PlayCircle,
  AlertTriangle,
  Save,
  RotateCcw,
} from 'lucide-react';
import {
  CertificateItem,
  ContactSettings,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  PersonalDetailItem,
  ProjectItem,
  SkillItem,
} from '../../types';
import { CertManager } from './CertManager';
import { EducationManager } from './EducationManager';
import { PersonalDetailsManager } from './PersonalDetailsManager';
import { LanguagesSkillsManager } from './LanguagesSkillsManager';
import { AnalyticsViewer } from './AnalyticsViewer';
import { ProjectsManager } from './ProjectsManager';
import { ExperiencesManager } from './ExperiencesManager';
import { ProfileAvatarManager } from './ProfileAvatarManager';
import { ContactSettingsManager } from './ContactSettingsManager';
import { ConfirmModal } from '../common/ConfirmModal';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { dataService } from '../../lib/supabaseClient';

export interface AdminDirtyHandler {
  isDirty: boolean;
  onSave?: () => Promise<boolean>;
  onDiscard?: () => void;
}

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  languages: LanguageItem[];
  skillItems: SkillItem[];
  certificates: CertificateItem[];
  personalDetails: PersonalDetailItem[];
  contactSettings: ContactSettings | null;
  avatarUrl: string | null;
  onRefreshData: () => Promise<void>;
}

type AdminTab = 'profile' | 'projects' | 'experiences' | 'certs' | 'others';
type ProfileSubTab = 'account' | 'home' | 'education' | 'langskills' | 'contacts';
type OthersSubTab = 'hobbies' | 'telemetry';

const DEFAULT_ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim();
const SYNC_PAUSED_STORAGE_KEY = 'dyportfolio_admin_sync_paused';

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  projects,
  experiences,
  education,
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
    isConfigured,
    signInWithPassword,
    signOut,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('account');
  const [othersSubTab, setOthersSubTab] = useState<OthersSubTab>('hobbies');
  const [adminProjects, setAdminProjects] = useState<ProjectItem[]>(projects);
  const [adminExperiences, setAdminExperiences] = useState<ExperienceItem[]>(experiences);
  const [adminEducation, setAdminEducation] = useState<EducationItem[]>(education);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [isSyncPaused, setIsSyncPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(SYNC_PAUSED_STORAGE_KEY) === 'true';
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(() =>
    dataService.getLastSyncedAt()
  );

  // Unsaved-changes guard across admin panels
  const dirtyHandlerRef = useRef<AdminDirtyHandler>({ isDirty: false });
  const [isCurrentTabDirty, setIsCurrentTabDirty] = useState<boolean>(false);
  const [pendingNavAction, setPendingNavAction] = useState<(() => void) | null>(null);
  const [isSavingPending, setIsSavingPending] = useState<boolean>(false);

  const handleDirtyStateChange = useCallback((handler: AdminDirtyHandler) => {
    dirtyHandlerRef.current = handler;
    setIsCurrentTabDirty(handler.isDirty);
  }, []);

  const clearDirtyState = useCallback(() => {
    dirtyHandlerRef.current = { isDirty: false };
    setIsCurrentTabDirty(false);
  }, []);

  const guardNavigation = useCallback((action: () => void) => {
    if (dirtyHandlerRef.current.isDirty) {
      setPendingNavAction(() => action);
    } else {
      action();
    }
  }, []);

  // Reset dirty registration when switching panels or closing
  useEffect(() => {
    if (!isOpen) {
      clearDirtyState();
      setPendingNavAction(null);
    }
  }, [isOpen, clearDirtyState]);

  // Warn before accidental browser refresh/close when unsaved changes exist
  useEffect(() => {
    if (!isOpen || !isAdminAuthorized || !isCurrentTabDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isOpen, isAdminAuthorized, isCurrentTabDirty]);

  // Intercept Escape key on AdminModal so unsaved edits prompt before closing
  useEffect(() => {
    if (!isOpen || confirmSignOut || pendingNavAction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        guardNavigation(onClose);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, confirmSignOut, pendingNavAction, guardNavigation, onClose]);

  const handleConfirmSaveAndContinue = async () => {
    const action = pendingNavAction;
    if (!action) return;
    const saveFn = dirtyHandlerRef.current.onSave;
    if (!saveFn) {
      setPendingNavAction(null);
      return;
    }
    setIsSavingPending(true);
    try {
      const ok = await saveFn();
      setPendingNavAction(null);
      if (ok) {
        clearDirtyState();
        action();
      }
    } finally {
      setIsSavingPending(false);
    }
  };

  const handleConfirmDiscardAndContinue = () => {
    const action = pendingNavAction;
    dirtyHandlerRef.current.onDiscard?.();
    clearDirtyState();
    setPendingNavAction(null);
    action?.();
  };

  // Supabase Email + Password Auth Gate state
  const [emailInput, setEmailInput] = useState<string>(user?.email || DEFAULT_ADMIN_EMAIL);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadAdminItems = useCallback(async () => {
    if (!isAdminAuthorized) return;
    try {
      const all = await dataService.getAllResumeItemsAdmin();
      setAdminProjects(all.projects);
      setAdminExperiences(all.experiences);
      setAdminEducation(all.education);
    } catch {
      setAdminProjects(projects);
      setAdminExperiences(experiences);
      setAdminEducation(education);
    }
  }, [isAdminAuthorized, projects, experiences, education]);

  useEffect(() => {
    if (isOpen && isAdminAuthorized) {
      loadAdminItems();
    }
  }, [isOpen, isAdminAuthorized, loadAdminItems]);

  const handleRefreshAll = async (force = false) => {
    if (isSyncPaused && !force) {
      await loadAdminItems();
      return;
    }
    setIsSyncing(true);
    try {
      if (force) {
        dataService.invalidatePortfolioCache();
      }
      await onRefreshData();
      await loadAdminItems();
      setLastSyncedAt(dataService.getLastSyncedAt() ?? Date.now());
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleSyncPaused = () => {
    setIsSyncPaused((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SYNC_PAUSED_STORAGE_KEY, String(next));
      }
      return next;
    });
  };

  if (!isOpen) return null;

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPassword(emailInput, passwordInput);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const hobbiesCount = personalDetails.filter((d) => d.category !== 'language').length;

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'profile', label: 'Profile', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'projects', label: `Projects (${adminProjects.length})`, icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'experiences', label: `Experiences (${adminExperiences.length})`, icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'certs', label: `Certificates (${certificates.length})`, icon: <Award className="w-3.5 h-3.5" /> },
    { id: 'others', label: 'Others', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
  ];

  const profileSubTabs: Array<{ id: ProfileSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'account', label: 'Account & Avatar', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'home', label: 'Details on Home', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'education', label: 'Education', icon: <GraduationCap className="w-3.5 h-3.5" /> },
    { id: 'langskills', label: 'Languages & Skills', icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'contacts', label: 'Contacts', icon: <Contact className="w-3.5 h-3.5" /> },
  ];

  const othersSubTabs: Array<{ id: OthersSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'hobbies', label: `Hobbies (${hobbiesCount})`, icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'telemetry', label: 'Telemetry', icon: <BarChart3 className="w-3.5 h-3.5" /> },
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
                {isAdminAuthorized && isCurrentTabDirty && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Unsaved changes</span>
                  </span>
                )}
              </h3>
              <p className="text-xs text-fg-muted truncate">
                Full Supabase portfolio control protected by Supabase Admin Authentication.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => guardNavigation(onClose)}
            className="inline-flex items-center justify-center min-h-10 min-w-10 p-2 rounded-lg text-fg-muted hover:text-fg-primary hover:bg-bg-surface transition shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Supabase Password Auth Barrier */}
        {!isAdminAuthorized ? (
          <div className="p-6 sm:p-10 max-w-md w-full mx-auto my-auto space-y-5 overflow-y-auto">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full border border-border-default flex items-center justify-center mx-auto text-fg-primary bg-bg-surface">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-lg text-fg-primary">
                Admin Sign In
              </h4>
              <p className="text-xs text-fg-muted leading-relaxed">
                Sign in with your Supabase admin email and password to manage portfolio content.
              </p>
            </div>

            {!isConfigured ? (
              <div className="p-4 rounded-xl border border-status-error/40 bg-status-error/10 text-xs text-status-error text-center">
                Supabase is not configured. Set <code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>, and <code>VITE_ADMIN_EMAIL</code> in your environment.
              </div>
            ) : (
              <form onSubmit={handlePasswordSignIn} className="space-y-3 text-xs">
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

                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 px-3 inline-flex items-center text-fg-muted hover:text-fg-primary transition"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p className="text-status-error font-medium">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accent-bg text-accent-fg font-bold hover:bg-accent-hover transition shadow-sm disabled:opacity-50"
                >
                  <Lock className="w-4 h-4" />
                  <span>{authLoading ? 'Signing in...' : 'Sign In'}</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <>
            {/* Top-Level 5 Grouped Tabs (No header Lock button) */}
            <div className="px-4 sm:px-6 pt-3 border-b border-border-default">
              <div className="flex items-center gap-5 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === activeTab) return;
                      guardNavigation(() => {
                        clearDirtyState();
                        setActiveTab(tab.id);
                      });
                    }}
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
            </div>

            {/* Tab Contents */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  {/* Profile Sub-Navigation */}
                  <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-border-default">
                    {profileSubTabs.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          if (sub.id === profileSubTab) return;
                          guardNavigation(() => {
                            clearDirtyState();
                            setProfileSubTab(sub.id);
                          });
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          profileSubTab === sub.id
                            ? 'bg-accent-bg text-accent-fg shadow-sm'
                            : 'border border-border-default bg-bg-surface/40 text-fg-secondary hover:text-fg-primary hover:bg-bg-surface'
                        }`}
                      >
                        {sub.icon}
                        <span>{sub.label}</span>
                      </button>
                    ))}
                  </div>

                  {profileSubTab === 'account' && (
                    <div className="space-y-6">
                      <ProfileAvatarManager avatarUrl={avatarUrl} onRefresh={handleRefreshAll} />

                      {/* Portfolio Sync & Cache Control */}
                      <div className="p-4 rounded-xl border border-border-default bg-bg-surface/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1 text-xs min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-fg-primary">
                              Portfolio Sync & Cache
                            </span>
                            {isSyncPaused && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-border-strong bg-bg-primary text-fg-secondary">
                                Auto-sync paused
                              </span>
                            )}
                          </div>
                          <p className="text-fg-muted">
                            {isSyncPaused
                              ? 'Edits save to Supabase without refreshing the live site on every change. Click Sync Now when ready.'
                              : 'Live site refreshes automatically after each saved edit.'}
                          </p>
                          <p className="text-[11px] text-fg-muted font-mono">
                            Last synced:{' '}
                            {lastSyncedAt
                              ? new Date(lastSyncedAt).toLocaleString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })
                              : 'Not synced yet'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={handleToggleSyncPaused}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:bg-bg-surface text-xs font-semibold transition"
                          >
                            {isSyncPaused ? (
                              <>
                                <PlayCircle className="w-3.5 h-3.5" />
                                <span>Resume Auto-Sync</span>
                              </>
                            ) : (
                              <>
                                <PauseCircle className="w-3.5 h-3.5" />
                                <span>Pause Auto-Sync</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRefreshAll(true)}
                            disabled={isSyncing}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent-bg text-accent-fg hover:bg-accent-hover text-xs font-semibold transition disabled:opacity-50"
                          >
                            <RefreshCw
                              className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                            />
                            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Admin Account Session & Sign Out */}
                      <div className="p-4 rounded-xl border border-border-default bg-bg-surface/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-0.5 text-xs min-w-0">
                          <div className="font-bold text-fg-primary">Admin Session</div>
                          <p className="text-fg-muted truncate">
                            Signed in as <span className="font-semibold text-fg-primary">{user?.email}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => guardNavigation(() => setConfirmSignOut(true))}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-status-error hover:border-status-error/50 transition shrink-0"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {profileSubTab === 'home' && (
                    <ContactSettingsManager
                      section="home"
                      contactSettings={contactSettings}
                      onRefresh={handleRefreshAll}
                      onDirtyStateChange={handleDirtyStateChange}
                    />
                  )}

                  {profileSubTab === 'education' && (
                    <EducationManager
                      education={adminEducation}
                      onRefresh={handleRefreshAll}
                      onDirtyStateChange={handleDirtyStateChange}
                    />
                  )}

                  {profileSubTab === 'langskills' && (
                    <LanguagesSkillsManager
                      languages={languages}
                      skillItems={skillItems}
                      onRefresh={handleRefreshAll}
                      onDirtyStateChange={handleDirtyStateChange}
                    />
                  )}

                  {profileSubTab === 'contacts' && (
                    <ContactSettingsManager
                      section="contacts"
                      contactSettings={contactSettings}
                      onRefresh={handleRefreshAll}
                      onDirtyStateChange={handleDirtyStateChange}
                    />
                  )}
                </div>
              )}

              {activeTab === 'projects' && (
                <ProjectsManager
                  projects={adminProjects}
                  onRefresh={handleRefreshAll}
                  onDirtyStateChange={handleDirtyStateChange}
                />
              )}

              {activeTab === 'experiences' && (
                <ExperiencesManager
                  experiences={adminExperiences}
                  onRefresh={handleRefreshAll}
                  onDirtyStateChange={handleDirtyStateChange}
                />
              )}

              {activeTab === 'certs' && (
                <CertManager
                  certificates={certificates}
                  onRefresh={handleRefreshAll}
                  onDirtyStateChange={handleDirtyStateChange}
                />
              )}

              {activeTab === 'others' && (
                <div className="space-y-6">
                  {/* Others Sub-Navigation */}
                  <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-border-default">
                    {othersSubTabs.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          if (sub.id === othersSubTab) return;
                          guardNavigation(() => {
                            clearDirtyState();
                            setOthersSubTab(sub.id);
                          });
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          othersSubTab === sub.id
                            ? 'bg-accent-bg text-accent-fg shadow-sm'
                            : 'border border-border-default bg-bg-surface/40 text-fg-secondary hover:text-fg-primary hover:bg-bg-surface'
                        }`}
                      >
                        {sub.icon}
                        <span>{sub.label}</span>
                      </button>
                    ))}
                  </div>

                  {othersSubTab === 'hobbies' && (
                    <PersonalDetailsManager
                      details={personalDetails}
                      onRefresh={handleRefreshAll}
                      onDirtyStateChange={handleDirtyStateChange}
                    />
                  )}

                  {othersSubTab === 'telemetry' && <AnalyticsViewer />}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmSignOut}
        title="Sign out of Admin Portal?"
        description="You will be signed out of your Supabase admin session and returned to the sign-in screen."
        confirmLabel="Sign Out"
        variant="danger"
        onConfirm={async () => {
          setConfirmSignOut(false);
          await signOut();
        }}
        onCancel={() => setConfirmSignOut(false)}
      />

      {/* Unsaved Changes Guard Modal */}
      {pendingNavAction && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-changes-title"
          aria-describedby="unsaved-changes-desc"
          onClick={() => {
            if (!isSavingPending) setPendingNavAction(null);
          }}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-border-default bg-bg-primary p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="min-w-0 space-y-1">
                  <h4
                    id="unsaved-changes-title"
                    className="text-sm font-bold text-fg-primary leading-snug"
                  >
                    You have unsaved changes
                  </h4>
                  <p
                    id="unsaved-changes-desc"
                    className="text-xs text-fg-secondary leading-relaxed"
                  >
                    Save your changes before leaving this panel, or clear them to discard your edits.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isSavingPending}
                onClick={() => setPendingNavAction(null)}
                aria-label="Stay on current tab"
                className="p-1.5 rounded-lg text-fg-muted hover:text-fg-primary hover:bg-bg-surface transition disabled:opacity-40 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-border-default">
              <button
                type="button"
                disabled={isSavingPending}
                onClick={() => setPendingNavAction(null)}
                className="px-3 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition disabled:opacity-40"
              >
                Keep Editing
              </button>

              <button
                type="button"
                disabled={isSavingPending}
                onClick={handleConfirmDiscardAndContinue}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-status-error/40 bg-status-error/10 text-xs font-semibold text-status-error hover:bg-status-error/20 transition disabled:opacity-40"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Changes</span>
              </button>

              {dirtyHandlerRef.current.onSave && (
                <button
                  type="button"
                  disabled={isSavingPending}
                  onClick={handleConfirmSaveAndContinue}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingPending ? 'Saving...' : 'Save Changes'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminPortalHost: React.FC<AdminModalProps> = (props) => (
  <AuthProvider>
    <AdminModal {...props} />
  </AuthProvider>
);
