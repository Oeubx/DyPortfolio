import React, { useState } from 'react';
import { X, Shield, Award, Heart, BarChart3, LogIn, LogOut, CheckCircle, Wrench } from 'lucide-react';
import { CertificateItem, ExperienceItem, LanguageItem, PersonalDetailItem, SkillItem } from '../../types';
import { CertManager } from './CertManager';
import { PersonalDetailsManager } from './PersonalDetailsManager';
import { LanguagesSkillsManager } from './LanguagesSkillsManager';
import { AnalyticsViewer } from './AnalyticsViewer';
import { useAuth } from '../../context/AuthContext';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  experiences: ExperienceItem[];
  languages: LanguageItem[];
  skillItems: SkillItem[];
  certificates: CertificateItem[];
  personalDetails: PersonalDetailItem[];
  onRefreshData: () => Promise<void>;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  experiences,
  languages,
  skillItems,
  certificates,
  personalDetails,
  onRefreshData,
}) => {
  const { user, isAdmin, isConfigured, signInWithGoogle, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'certs' | 'langskills' | 'details' | 'analytics'>('certs');
  const [demoAdminUnlocked, setDemoAdminUnlocked] = useState<boolean>(!isConfigured);

  if (!isOpen) return null;

  const hasAdminAccess = isAdmin || demoAdminUnlocked;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-border-default bg-bg-primary shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-default bg-bg-surface/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-accent-bg text-accent-fg">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-fg-primary flex items-center gap-2">
                <span>Admin Management Portal</span>
                {hasAdminAccess && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-bg-elevated border border-border-default text-fg-primary">
                    Authorized
                  </span>
                )}
              </h3>
              <p className="text-xs text-fg-muted">
                Manage dynamic content, certificates, and view download telemetry in real time.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-fg-muted hover:text-fg-primary hover:bg-bg-surface transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Barrier if not signed in or not authorized */}
        {!hasAdminAccess ? (
          <div className="p-10 text-center space-y-4 max-w-md mx-auto my-auto">
            <div className="w-12 h-12 rounded-full border border-border-default flex items-center justify-center mx-auto text-fg-muted">
              <Shield className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-lg text-fg-primary">
              Restricted Admin Access
            </h4>
            <p className="text-xs text-fg-muted leading-relaxed">
              This portal allows the portfolio owner to manage certificates, personal details, and view visitor download logs.
            </p>

            <div className="pt-2 space-y-3">
              {isConfigured ? (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accent-bg text-accent-fg text-xs font-bold hover:bg-accent-hover transition shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in with Google Account</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setDemoAdminUnlocked(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accent-bg text-accent-fg text-xs font-bold hover:bg-accent-hover transition shadow-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Unlock Template Demo Admin Mode</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Top Navigation Tabs */}
            <div className="flex items-center justify-between px-6 pt-3 border-b border-border-default">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('certs')}
                  className={`flex items-center gap-2 pb-3 text-xs font-bold transition border-b-2 ${
                    activeTab === 'certs'
                      ? 'border-fg-primary text-fg-primary'
                      : 'border-transparent text-fg-muted hover:text-fg-primary'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Certificates ({certificates.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('langskills')}
                  className={`flex items-center gap-2 pb-3 text-xs font-bold transition border-b-2 ${
                    activeTab === 'langskills'
                      ? 'border-fg-primary text-fg-primary'
                      : 'border-transparent text-fg-muted hover:text-fg-primary'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Pins, Languages & Skills</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className={`flex items-center gap-2 pb-3 text-xs font-bold transition border-b-2 ${
                    activeTab === 'details'
                      ? 'border-fg-primary text-fg-primary'
                      : 'border-transparent text-fg-muted hover:text-fg-primary'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Hobbies & Highlights ({personalDetails.filter((d) => d.category !== 'language').length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('analytics')}
                  className={`flex items-center gap-2 pb-3 text-xs font-bold transition border-b-2 ${
                    activeTab === 'analytics'
                      ? 'border-fg-primary text-fg-primary'
                      : 'border-transparent text-fg-muted hover:text-fg-primary'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Download Telemetry</span>
                </button>
              </div>

              {/* Status / Sign Out */}
              <div className="flex items-center gap-3 pb-3 text-xs">
                {user ? (
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex items-center gap-1 text-fg-muted hover:text-status-error text-[11px] transition"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Sign Out ({user.email})</span>
                  </button>
                ) : (
                  <span className="text-[11px] font-mono text-fg-muted">
                    Template Demo Mode
                  </span>
                )}
              </div>
            </div>

            {/* Tab Contents */}
            <div className="p-6 overflow-y-auto flex-1">
              {activeTab === 'certs' && (
                <CertManager certificates={certificates} onRefresh={onRefreshData} />
              )}
              {activeTab === 'langskills' && (
                <LanguagesSkillsManager
                  experiences={experiences}
                  languages={languages}
                  skillItems={skillItems}
                  onRefresh={onRefreshData}
                />
              )}
              {activeTab === 'details' && (
                <PersonalDetailsManager details={personalDetails} onRefresh={onRefreshData} />
              )}
              {activeTab === 'analytics' && <AnalyticsViewer />}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
