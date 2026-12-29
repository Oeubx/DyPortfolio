import React, { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  Linkedin,
  Twitter,
  Facebook,
  Github,
  Download,
  Shield,
  ArrowRight,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import { portfolioConfig } from '../../../portfolio.config';
import { ContactSettings } from '../../types';
import { resolvePersonalContact } from '../../lib/contactSettings';
import { dataService } from '../../lib/supabaseClient';
import { ProfileAvatar } from './ProfileAvatar';

interface FooterProps {
  avatarUrl?: string | null;
  contactSettings?: ContactSettings | null;
  onQuickDownload?: () => void;
  onOpenAdmin?: () => void;
}

const toTelHref = (phone: string): string => `tel:${phone.replace(/[^+\d]/g, '')}`;

export const Footer: React.FC<FooterProps> = ({
  avatarUrl,
  contactSettings,
  onQuickDownload,
  onOpenAdmin,
}) => {
  const { project, navigation } = portfolioConfig;
  const personal = resolvePersonalContact(contactSettings);
  const [isProjectOpen, setIsProjectOpen] = useState(false);
  const [openUnconfiguredKey, setOpenUnconfiguredKey] = useState<string | null>(null);

  useEffect(() => {
    if (!openUnconfiguredKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenUnconfiguredKey(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openUnconfiguredKey]);

  const configuredEmailPro = (contactSettings?.emailProfessional || '').trim();
  const configuredEmailPersonal = (contactSettings?.emailPersonal || '').trim();
  const configuredPhonePrimary = (contactSettings?.phonePrimary || '').trim();
  const configuredPhoneSecondary = (contactSettings?.phoneSecondary || '').trim();
  const configuredFacebook = (contactSettings?.socials?.facebook || '').trim();
  const configuredX = (contactSettings?.socials?.x || '').trim();
  const configuredGithub = (contactSettings?.socials?.github || '').trim();
  const configuredLinkedin = (contactSettings?.socials?.linkedin || '').trim();

  const renderUnconfiguredContact = (
    key: string,
    label: string,
    icon: React.ReactNode
  ) => {
    const isOpen = openUnconfiguredKey === key;
    return (
      <div key={key} className="relative group inline-flex w-full">
        <button
          type="button"
          onClick={() => setOpenUnconfiguredKey((prev) => (prev === key ? null : key))}
          onBlur={() => {
            if (isOpen) setOpenUnconfiguredKey(null);
          }}
          aria-label={`${label} — Not yet configured`}
          className="flex items-center gap-2 text-fg-muted hover:text-fg-secondary transition text-left cursor-help"
        >
          {icon}
          <span>{label}</span>
        </button>
        <span
          role="tooltip"
          className={`pointer-events-none absolute left-0 bottom-full mb-1.5 px-2.5 py-1 rounded-md bg-accent-bg text-accent-fg text-[11px] font-medium whitespace-nowrap shadow-md transition-opacity duration-150 z-20 ${
            isOpen
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
          }`}
        >
          Not yet configured
        </span>
      </div>
    );
  };

  return (
    <footer
      id="footer"
      className="border-t border-border-default bg-bg-primary transition-colors duration-200 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-[max(3.5rem,env(safe-area-inset-bottom))] space-y-10">
        {/* SECTION 1: ABOUT ME */}
        <section aria-labelledby="footer-about-me-heading" className="space-y-6">
          {/* Header Row: Avatar + Name (left) & Download Default Resume + Dynamic Resume callout (right) */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <ProfileAvatar
                size="md"
                avatarUrl={avatarUrl}
                name={personal.name}
              />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted mb-0.5">
                  About Me
                </p>
                <a
                  id="footer-about-me-heading"
                  href="#about"
                  className="text-xl font-bold tracking-tight text-fg-primary hover:opacity-80 transition"
                >
                  {personal.name}
                </a>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <button
                type="button"
                onClick={onQuickDownload}
                title="Download default Resume containing all details"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Download Default Resume</span>
              </button>
              <p className="text-[11px] text-fg-muted sm:text-right leading-relaxed">
                Get only what you need — tailor a single-page Resume at{' '}
                <a
                  href="#resume"
                  className="font-semibold text-fg-primary underline underline-offset-4 hover:opacity-80 transition"
                >
                  Dynamic Resume
                </a>
                .
              </p>
            </div>
          </div>

          {/* Lower Grid: View Other Details & Contact */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6 border-t border-border-default">
            {/* View Other Details */}
            <div className="md:col-span-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                View Other Details
              </h3>
              <ul className="flex flex-wrap md:flex-col gap-2 text-xs">
                {navigation.footerDetailLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="inline-flex items-center gap-1.5 text-fg-secondary hover:text-fg-primary transition font-medium"
                    >
                      <span>{link.name}</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Section */}
            <div className="md:col-span-8 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                Contact
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
                {/* Emails */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    Email
                  </div>
                  <div className="space-y-2.5">
                    {configuredEmailPro ? (
                      <a
                        href={`mailto:${configuredEmailPro}`}
                        title={configuredEmailPro}
                        className="flex items-start gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="leading-snug min-w-0">
                          <span className="block font-medium text-fg-primary">Professional</span>
                          <span className="block text-[11px] text-fg-muted break-all">
                            {configuredEmailPro}
                          </span>
                        </span>
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'email-pro',
                        'Professional Email',
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}

                    {configuredEmailPersonal ? (
                      <a
                        href={`mailto:${configuredEmailPersonal}`}
                        title={configuredEmailPersonal}
                        className="flex items-start gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="leading-snug min-w-0">
                          <span className="block font-medium text-fg-primary">Personal</span>
                          <span className="block text-[11px] text-fg-muted break-all">
                            {configuredEmailPersonal}
                          </span>
                        </span>
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'email-personal',
                        'Personal Email',
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}
                  </div>
                </div>

                {/* Contact Numbers */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    Phone
                  </div>
                  <div className="space-y-2.5">
                    {configuredPhonePrimary ? (
                      <a
                        href={toTelHref(configuredPhonePrimary)}
                        className="flex items-start gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="leading-snug">
                          <span className="block font-medium text-fg-primary">Primary</span>
                          <span className="text-[11px] text-fg-muted">{configuredPhonePrimary}</span>
                        </span>
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'phone-primary',
                        'Primary Phone',
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}

                    {configuredPhoneSecondary ? (
                      <a
                        href={toTelHref(configuredPhoneSecondary)}
                        className="flex items-start gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="leading-snug">
                          <span className="block font-medium text-fg-primary">Secondary</span>
                          <span className="text-[11px] text-fg-muted">{configuredPhoneSecondary}</span>
                        </span>
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'phone-secondary',
                        'Secondary Phone',
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}
                  </div>
                </div>

                {/* Social Media */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    Social Media
                  </div>
                  <div className="space-y-2">
                    {configuredFacebook ? (
                      <a
                        href={configuredFacebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Facebook className="w-3.5 h-3.5 shrink-0" />
                        <span>Facebook</span>
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-facebook',
                        'Facebook',
                        <Facebook className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}

                    {configuredX ? (
                      <a
                        href={configuredX}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Twitter className="w-3.5 h-3.5 shrink-0" />
                        <span>X</span>
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-x',
                        'X',
                        <Twitter className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}
                  </div>
                </div>

                {/* Others (GitHub, LinkedIn) */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    Others
                  </div>
                  <div className="space-y-2">
                    {configuredGithub ? (
                      <a
                        href={configuredGithub}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Github className="w-3.5 h-3.5 shrink-0" />
                        <span>GitHub</span>
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-github',
                        'GitHub',
                        <Github className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}

                    {configuredLinkedin ? (
                      <a
                        href={configuredLinkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Linkedin className="w-3.5 h-3.5 shrink-0" />
                        <span>LinkedIn</span>
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-linkedin',
                        'LinkedIn',
                        <Linkedin className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: ABOUT THIS PROJECT -> DYNAMIC PORTFOLIO (Initially Minimized) */}
        <section
          aria-labelledby="footer-project-heading"
          className="pt-8 border-t border-border-default space-y-6"
        >
          <div className="rounded-xl border border-border-default bg-bg-surface/40 overflow-hidden">
            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <button
                id="footer-project-heading"
                type="button"
                onClick={() => setIsProjectOpen((prev) => !prev)}
                aria-expanded={isProjectOpen}
                aria-controls="footer-project-details"
                className="flex flex-wrap items-center gap-2 text-xs text-left hover:opacity-80 transition"
              >
                <span className="font-semibold uppercase tracking-wider text-fg-muted">
                  About This Project
                </span>
                <span className="text-fg-muted" aria-hidden="true">
                  →
                </span>
                <span className="font-bold text-fg-primary">
                  {project.name}
                </span>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default bg-bg-primary text-fg-primary text-xs font-semibold hover:bg-bg-surface hover:border-border-strong transition"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>View Repository</span>
                  <ExternalLink className="w-3 h-3 text-fg-muted" />
                </a>

                <button
                  type="button"
                  onClick={() => setIsProjectOpen((prev) => !prev)}
                  aria-expanded={isProjectOpen}
                  aria-controls="footer-project-details"
                  aria-label={isProjectOpen ? 'Minimize project details' : 'Expand project details'}
                  className="inline-flex items-center justify-center p-1.5 rounded-lg border border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:bg-bg-surface hover:border-border-strong transition"
                >
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isProjectOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {isProjectOpen && (
              <div
                id="footer-project-details"
                className="px-5 py-4 border-t border-border-default text-xs sm:text-[13px]"
              >
                <p className="text-fg-secondary leading-relaxed">
                  {project.description}
                </p>
              </div>
            )}
          </div>

          {/* Bottom Utility Strip */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-fg-muted">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
              <p>
                © {new Date().getFullYear()} {personal.name}. {project.name} • Licensed under MIT.
              </p>
              {(() => {
                const lastSynced = dataService.getLastSyncedAt();
                if (!lastSynced) return null;
                return (
                  <span className="text-[11px] text-fg-muted">
                    • Last updated:{' '}
                    {new Date(lastSynced).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                );
              })()}
            </div>

            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface text-xs font-semibold transition"
                title="Open Staging Admin Management Portal"
                aria-label="Open Staging Admin Management Portal"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Staging • Admin</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </footer>
  );
};
