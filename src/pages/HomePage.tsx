import React from 'react';
import {
  ArrowRight,
  Briefcase,
  ExternalLink,
  Mail,
} from 'lucide-react';
import { portfolioConfig } from '../../portfolio.config';
import {
  COMMISSION_STATUS_OPTIONS,
  ContactSettings,
  DEFAULT_COMMISSION_PRICING_TIERS,
} from '../types';
import { resolvePersonalContact } from '../lib/contactSettings';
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
  onJumpToFooter,
}) => {
  const { navigation } = portfolioConfig;
  const personal = resolvePersonalContact(contactSettings);

  const showLookingFor = Boolean(
    contactSettings?.lookingForEnabled && contactSettings?.lookingForStatus
  );
  const showCommissions = Boolean(
    contactSettings?.commissionsEnabled && contactSettings?.commissionsStatus
  );
  const hasActiveBanner = showLookingFor || showCommissions;

  const showCommissionPricing = Boolean(contactSettings?.commissionPricingEnabled);
  const commissionPricingTiers =
    contactSettings?.commissionPricingTiers && contactSettings.commissionPricingTiers.length > 0
      ? contactSettings.commissionPricingTiers
      : DEFAULT_COMMISSION_PRICING_TIERS;
  const commissionPricingTitle =
    contactSettings?.commissionPricingTitle || 'Minimum System Commission Pricing';
  const commissionPricingNote =
    contactSettings?.commissionPricingNote ||
    'System scope, integrations, and timeline may add a few more digits. Contact me to discuss your requirements.';
  const commissionPricingContactUrl =
    contactSettings?.commissionPricingContactUrl || contactSettings?.commissionsContactUrl;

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

  return (
    <section id="home" className="pt-20 pb-20 border-b border-border-default scroll-mt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        {/* Dual Configurable Availability Banners (hidden completely when unset/disabled) */}
        {hasActiveBanner && (
          <div
            className={`mb-10 grid grid-cols-1 gap-3 text-left ${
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

        {/* 1. Profile Pic + Name */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 mb-5">
          <ProfileAvatar
            size="lg"
            avatarUrl={avatarUrl}
            name={personal.name}
            className="shadow-sm"
          />
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-fg-primary">
            {personal.name}
          </h1>
        </div>

        {/* 2. Configurable Titles / Roles */}
        {personal.titles.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base text-fg-secondary font-medium mb-6">
            {personal.titles.map((title: string, idx: number) => (
              <React.Fragment key={`${title}-${idx}`}>
                <span>{title}</span>
                {idx < personal.titles.length - 1 && <span className="text-fg-muted">•</span>}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* 3. Configurable Bio Narrative */}
        {personal.bio && (
          <p className="text-base sm:text-lg text-fg-secondary max-w-2xl mx-auto mb-8 leading-relaxed">
            {personal.bio}
          </p>
        )}

        {/* 3.5. Configurable Commission Pricing / Rates (before Quick Jump) */}
        {showCommissionPricing && commissionPricingTiers.length > 0 && (
          <div className="max-w-3xl mx-auto mb-8 p-5 sm:p-6 rounded-2xl border border-border-default bg-bg-surface/50 text-left space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-fg-muted mb-1">
                  Commission Rates
                </p>
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-fg-primary">
                  {commissionPricingTitle}
                </h2>
              </div>
              {renderBannerContactLink(commissionPricingContactUrl, 'Contact Me')}
            </div>

            <div
              className={`grid grid-cols-1 gap-3 ${
                commissionPricingTiers.length === 1 ? '' : 'sm:grid-cols-2'
              }`}
            >
              {commissionPricingTiers.map((tier) => (
                <div
                  key={tier.id}
                  className="p-4 rounded-xl border border-border-default bg-bg-primary flex flex-col justify-between gap-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-fg-muted">
                      {tier.label}
                    </span>
                    <span className="text-base sm:text-lg font-extrabold tracking-tight text-fg-primary shrink-0">
                      {tier.price}
                    </span>
                  </div>
                  {tier.description && (
                    <p className="text-xs text-fg-secondary leading-relaxed">
                      {tier.description}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {commissionPricingNote && (
              <p className="text-xs text-fg-muted leading-relaxed">
                {commissionPricingNote}
              </p>
            )}
          </div>
        )}

        {/* 4. Quick Jump Options */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-fg-muted">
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
      </div>
    </section>
  );
};
