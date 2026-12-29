import React, { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  Linkedin,
  Twitter,
  Facebook,
  Github,
  Instagram,
  Pin,
  Download,
  Shield,
  ArrowRight,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import { portfolioConfig } from '../../../portfolio.config';
import { ContactMethodKey, ContactSettings } from '../../types';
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

const DiscordIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5 shrink-0' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M9 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" />
    <path d="M13 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" />
    <path d="M15.5 17c0 1 1.5 3 2 3c1.5 0 2.833 -1.667 3.5 -3c.667 -1.667 .5 -5.833 -1.5 -11.5c-1.457 -1.015 -3 -1.34 -4.5 -1.5l-.972 1.923a11.913 11.913 0 0 0 -4.053 0l-.975 -1.923c-1.5 .16 -3.043 .485 -4.5 1.5c-2 5.667 -2.167 9.833 -1.5 11.5c.667 1.333 2 3 3.5 3c.5 0 2 -2 2 -3" />
    <path d="M7 16.5c3.5 1 6.5 1 10 0" />
  </svg>
);

const TikTokIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5 shrink-0' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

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
  const configuredInstagram = (contactSettings?.socials?.instagram || '').trim();
  const configuredTiktok = (contactSettings?.socials?.tiktok || '').trim();
  const configuredX = (contactSettings?.socials?.x || '').trim();
  const configuredGithub = (contactSettings?.socials?.github || '').trim();
  const configuredLinkedin = (contactSettings?.socials?.linkedin || '').trim();
  const configuredDiscord = (contactSettings?.socials?.discord || '').trim();
  const mostActiveSet = new Set<ContactMethodKey>(contactSettings?.mostActiveContacts || []);

  const renderMostlyActiveBadge = (key: ContactMethodKey) => {
    if (!mostActiveSet.has(key)) return null;
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-accent-bg text-accent-fg text-[9px] font-semibold tracking-wide leading-none whitespace-nowrap shrink-0">
        <Pin className="w-2.5 h-2.5" />
        <span>Mostly Active</span>
      </span>
    );
  };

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
            <div className="md:col-span-3 lg:col-span-2 space-y-3">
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
            <div className="md:col-span-9 lg:col-span-10 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                Contact
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.55fr)_minmax(145px,1fr)_minmax(160px,1fr)_minmax(155px,1fr)] gap-6 text-xs">
                {/* Emails */}
                <div className="space-y-2.5 min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    Email
                  </div>
                  <div className="space-y-2.5">
                    {configuredEmailPro ? (
                      <a
                        href={`mailto:${configuredEmailPro}`}
                        title={configuredEmailPro}
                        className="flex items-start gap-2 text-fg-secondary hover:text-fg-primary transition min-w-0"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="leading-snug min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5 font-medium text-fg-primary">
                            <span>Professional</span>
                            {renderMostlyActiveBadge('emailProfessional')}
                          </span>
                          <span className="block text-[11px] text-fg-muted break-words">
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
                        className="flex items-start gap-2 text-fg-secondary hover:text-fg-primary transition min-w-0"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="leading-snug min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5 font-medium text-fg-primary">
                            <span>Personal</span>
                            {renderMostlyActiveBadge('emailPersonal')}
                          </span>
                          <span className="block text-[11px] text-fg-muted break-words">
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
                <div className="space-y-2.5 min-w-0">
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
                        <span className="leading-snug min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5 font-medium text-fg-primary">
                            <span>Primary</span>
                            {renderMostlyActiveBadge('phonePrimary')}
                          </span>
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
                        <span className="leading-snug min-w-0">
                          <span className="flex flex-wrap items-center gap-1.5 font-medium text-fg-primary">
                            <span>Secondary</span>
                            {renderMostlyActiveBadge('phoneSecondary')}
                          </span>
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
                <div className="space-y-2.5 min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    Social Media
                  </div>
                  <div className="space-y-2">
                    {configuredFacebook ? (
                      <a
                        href={configuredFacebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-wrap items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Facebook className="w-3.5 h-3.5 shrink-0" />
                        <span>Facebook</span>
                        {renderMostlyActiveBadge('facebook')}
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-facebook',
                        'Facebook',
                        <Facebook className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}

                    {configuredInstagram ? (
                      <a
                        href={configuredInstagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-wrap items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Instagram className="w-3.5 h-3.5 shrink-0" />
                        <span>Instagram</span>
                        {renderMostlyActiveBadge('instagram')}
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-instagram',
                        'Instagram',
                        <Instagram className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}

                    {configuredTiktok ? (
                      <a
                        href={configuredTiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-wrap items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <TikTokIcon />
                        <span>TikTok</span>
                        {renderMostlyActiveBadge('tiktok')}
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-tiktok',
                        'TikTok',
                        <TikTokIcon />
                      )
                    )}

                    {configuredX ? (
                      <a
                        href={configuredX}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-wrap items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Twitter className="w-3.5 h-3.5 shrink-0" />
                        <span>X</span>
                        {renderMostlyActiveBadge('x')}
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

                {/* Others (GitHub, LinkedIn, Discord) */}
                <div className="space-y-2.5 min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                    Others
                  </div>
                  <div className="space-y-2">
                    {configuredGithub ? (
                      <a
                        href={configuredGithub}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-wrap items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Github className="w-3.5 h-3.5 shrink-0" />
                        <span>GitHub</span>
                        {renderMostlyActiveBadge('github')}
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
                        className="flex flex-wrap items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <Linkedin className="w-3.5 h-3.5 shrink-0" />
                        <span>LinkedIn</span>
                        {renderMostlyActiveBadge('linkedin')}
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-linkedin',
                        'LinkedIn',
                        <Linkedin className="w-3.5 h-3.5 shrink-0" />
                      )
                    )}

                    {configuredDiscord ? (
                      <a
                        href={configuredDiscord}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-wrap items-center gap-2 text-fg-secondary hover:text-fg-primary transition"
                      >
                        <DiscordIcon />
                        <span>Discord</span>
                        {renderMostlyActiveBadge('discord')}
                      </a>
                    ) : (
                      renderUnconfiguredContact(
                        'social-discord',
                        'Discord',
                        <DiscordIcon />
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
              <span className="text-[11px] font-mono text-fg-muted">
                • v{__APP_VERSION__}
              </span>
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
