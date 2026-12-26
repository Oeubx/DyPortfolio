import React from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  Mail,
  Sparkles,
} from 'lucide-react';
import { portfolioConfig } from '../../portfolio.config';
import { COMMISSION_STATUS_OPTIONS, ContactSettings } from '../types';
import { ProfileAvatar } from '../components/common/ProfileAvatar';

interface HomePageProps {
  avatarUrl?: string | null;
  contactSettings?: ContactSettings | null;
  onNavigateToResume?: () => void;
  onJumpToFooter?: () => void;
}

const isMailtoOrAnchor = (url: string): boolean =>
  url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('#');

export const HomePage: React.FC<HomePageProps> = ({
  avatarUrl,
  contactSettings,
  onNavigateToResume,
  onJumpToFooter,
}) => {
  const { personal, navigation } = portfolioConfig;

  const showLookingFor = Boolean(
    contactSettings?.lookingForEnabled && contactSettings?.lookingForStatus
  );
  const showCommissions = Boolean(
    contactSettings?.commissionsEnabled && contactSettings?.commissionsStatus
  );
  const hasActiveBanner = showLookingFor || showCommissions;

  const commissionMeta = COMMISSION_STATUS_OPTIONS.find(
    (opt) => opt.value === contactSettings?.commissionsStatus
  );

  const renderBannerContactLink = (url: string | undefined, label: string) => {
    const trimmed = (url || '').trim();
    if (trimmed) {
      const sameTab = isMailtoOrAnchor(trimmed);
      return (
        <a
          href={trimmed}
          target={sameTab ? undefined : '_blank'}
          rel={sameTab ? undefined : 'noopener noreferrer'}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shrink-0"
        >
          <span>{label}</span>
          {sameTab ? (
            <Mail className="w-3.5 h-3.5" />
          ) : (
            <ExternalLink className="w-3.5 h-3.5" />
          )}
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={onJumpToFooter}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shrink-0"
      >
        <span>{label}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    );
  };

  const highlights = [
    { title: 'Dynamic Resume Engine', desc: 'Select role presets or toggle individual skills on the fly' },
    { title: '1-Page ATS Compliance', desc: 'Strict single-page layout optimization ready for recruiters' },
    { title: 'Dynamic Credentials', desc: 'Upload and show/hide certificates without git commits' },
    { title: 'Audited Telemetry', desc: 'Instant downloads with non-intrusive visitor feedback' },
  ];

  return (
    <section id="home" className="pt-24 pb-20 border-b border-border-default scroll-mt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        {/* Dual Configurable Availability Banners (hidden completely when unset/disabled) */}
        {hasActiveBanner && (
          <div
            className={`mb-8 grid grid-cols-1 gap-3 text-left ${
              showLookingFor && showCommissions
                ? 'md:grid-cols-2'
                : 'max-w-2xl mx-auto'
            }`}
          >
            {showLookingFor && contactSettings?.lookingForStatus && (
              <div className="p-4 sm:p-5 rounded-2xl border-2 border-border-strong bg-bg-surface/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                    <span className="w-2 h-2 rounded-full bg-fg-primary motion-safe:animate-pulse shrink-0" />
                    <span>Currently Available</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base sm:text-lg font-extrabold tracking-tight text-fg-primary">
                      LOOKING FOR
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-accent-bg text-accent-fg text-sm sm:text-base font-black tracking-wider">
                      {contactSettings.lookingForStatus}
                    </span>
                  </div>
                  {contactSettings.lookingForNote && (
                    <p className="text-xs text-fg-secondary leading-relaxed">
                      {contactSettings.lookingForNote}
                    </p>
                  )}
                </div>
                {renderBannerContactLink(
                  contactSettings.lookingForContactUrl,
                  'Reach Out'
                )}
              </div>
            )}

            {showCommissions && commissionMeta && (
              <div className="p-4 sm:p-5 rounded-2xl border border-border-strong bg-bg-primary shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                    <Briefcase className="w-3 h-3 text-fg-primary shrink-0" />
                    <span>Commissions Status</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base sm:text-lg font-extrabold tracking-tight text-fg-primary">
                      {commissionMeta.headline}
                    </span>
                  </div>
                  {contactSettings?.commissionsNote && (
                    <p className="text-xs text-fg-secondary leading-relaxed">
                      {contactSettings.commissionsNote}
                    </p>
                  )}
                </div>
                {renderBannerContactLink(
                  contactSettings?.commissionsContactUrl,
                  'Inquire'
                )}
              </div>
            )}
          </div>
        )}

        {/* Default Badge (shown when no status banner is active) */}
        {!hasActiveBanner && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border-default text-xs font-medium text-fg-secondary mb-6 bg-bg-surface">
            <Sparkles className="w-3.5 h-3.5 text-fg-primary" />
            <span>Dynamic Portfolio & Single-Page Resume Engine</span>
          </div>
        )}

        {/* Profile Avatar + Hero Title */}
        <div className="flex flex-col items-center justify-center gap-4 mb-6">
          <ProfileAvatar
            size="lg"
            avatarUrl={avatarUrl}
            name={personal.name}
            className="shadow-sm"
          />
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-fg-primary">
            {personal.name}
          </h1>
        </div>

        {/* Subtitle / Roles */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base text-fg-secondary font-medium mb-8">
          {personal.titles.map((title: string, idx: number) => (
            <React.Fragment key={title}>
              <span>{title}</span>
              {idx < personal.titles.length - 1 && <span className="text-fg-muted">•</span>}
            </React.Fragment>
          ))}
        </div>

        {/* Bio Narrative */}
        <p className="text-base sm:text-lg text-fg-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
          {personal.bio}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
          <button
            type="button"
            onClick={onNavigateToResume}
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-accent-bg text-accent-fg font-semibold text-sm hover:bg-accent-hover transition shadow-sm"
          >
            <FileText className="w-4 h-4" />
            <span>Customize & Download Resume</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#projects"
            className="px-6 py-3 rounded-lg border border-border-default text-sm font-semibold text-fg-primary hover:bg-bg-surface hover:border-border-strong transition"
          >
            View Projects
          </a>
        </div>

        {/* One-Click Quick Links to About Me & Updated Subsections */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-fg-muted mb-16">
          <span className="font-medium text-fg-secondary">Quick jump:</span>
          {navigation.footerDetailLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-border-default bg-bg-surface/60 text-fg-secondary hover:text-fg-primary hover:border-border-strong transition font-medium"
            >
              <span>{link.name}</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          ))}
        </div>

        {/* Four Highlight Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="p-5 rounded-xl border border-border-default bg-bg-surface/60"
            >
              <CheckCircle2 className="w-4 h-4 text-fg-primary mb-2" />
              <div className="font-semibold text-sm text-fg-primary mb-1">
                {item.title}
              </div>
              <p className="text-xs text-fg-secondary leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
