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
import {
  resolveLatestMostActiveContact,
  resolvePersonalContact,
} from '../lib/contactSettings';
import { ProfileAvatar } from '../components/common/ProfileAvatar';
import { LookingForSignboard } from '../components/common/LookingForSignboard';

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
  const latestMostActive = resolveLatestMostActiveContact(contactSettings);
  const explicitCommissionContactUrl = (
    contactSettings?.commissionsContactUrl ||
    contactSettings?.commissionPricingContactUrl ||
    ''
  ).trim();
  const commissionContactUrl = explicitCommissionContactUrl || latestMostActive?.href;
  const commissionContactTitle =
    !explicitCommissionContactUrl && latestMostActive
      ? `Inquire via ${latestMostActive.label} (Mostly Active)`
      : undefined;

  const commissionMeta = COMMISSION_STATUS_OPTIONS.find(
    (opt) => opt.value === contactSettings?.commissionsStatus
  );

  const showUnifiedCommissions =
    (showCommissions && Boolean(commissionMeta)) ||
    (showCommissionPricing && commissionPricingTiers.length > 0);

  const renderBannerContactLink = (
    url: string | undefined,
    label: string,
    fullWidth = false,
    title?: string
  ) => {
    const trimmed = (url || '').trim();
    const widthClass = fullWidth ? 'w-full justify-center' : 'shrink-0';
    if (trimmed) {
      const sameTab = isMailtoOrAnchor(trimmed);
      return (
        <a
          href={trimmed}
          title={title}
          target={sameTab ? undefined : '_blank'}
          rel={sameTab ? undefined : 'noopener noreferrer'}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition ${widthClass}`}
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
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition ${widthClass}`}
      >
        <span>{label}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    );
  };

  return (
    <section id="home" className="pt-16 sm:pt-20 pb-20 border-b border-border-default scroll-mt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        {/* 1. Hero Identity + Optional Monochrome Hanging Signboard */}
        {showLookingFor && contactSettings?.lookingForStatus ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start text-left">
            {/* Left: Option B one-row avatar+name with centered titles/bio on < lg; left-aligned on lg+ */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 lg:gap-5">
                <ProfileAvatar
                  size="lg"
                  avatarUrl={avatarUrl}
                  name={personal.name}
                  className="shadow-sm !w-12 !h-12 sm:!w-16 sm:!h-16 lg:!w-24 lg:!h-24"
                />
                <h1 className="text-xl sm:text-3xl lg:text-5xl font-extrabold tracking-tight text-fg-primary text-left leading-tight">
                  {personal.name}
                </h1>
              </div>

              {personal.titles.length > 0 && (
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-sm sm:text-base text-fg-secondary font-medium text-center lg:text-left">
                  {personal.titles.map((title: string, idx: number) => (
                    <React.Fragment key={`${title}-${idx}`}>
                      <span>{title}</span>
                      {idx < personal.titles.length - 1 && (
                        <span className="text-fg-muted">•</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {personal.bio && (
                <p className="text-base sm:text-lg text-fg-secondary max-w-2xl mx-auto lg:mx-0 text-center lg:text-left leading-relaxed">
                  {personal.bio}
                </p>
              )}
            </div>

            {/* Right: Monochrome Architectural Hanging Signboard (Desktop lg+ only; mobile uses delayed Navbar drop-in) */}
            <div className="hidden lg:flex lg:col-span-4 lg:justify-end">
              <LookingForSignboard
                contactSettings={contactSettings}
                variant="desktop"
                onJumpToFooter={onJumpToFooter}
              />
            </div>
          </div>
        ) : (
          <div className="text-center space-y-5">
            <div className="flex flex-row items-center justify-center gap-3 sm:gap-4 lg:gap-5">
              <ProfileAvatar
                size="lg"
                avatarUrl={avatarUrl}
                name={personal.name}
                className="shadow-sm !w-12 !h-12 sm:!w-16 sm:!h-16 lg:!w-24 lg:!h-24"
              />
              <h1 className="text-xl sm:text-3xl lg:text-5xl font-extrabold tracking-tight text-fg-primary text-left leading-tight">
                {personal.name}
              </h1>
            </div>

            {personal.titles.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base text-fg-secondary font-medium">
                {personal.titles.map((title: string, idx: number) => (
                  <React.Fragment key={`${title}-${idx}`}>
                    <span>{title}</span>
                    {idx < personal.titles.length - 1 && (
                      <span className="text-fg-muted">•</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}

            {personal.bio && (
              <p className="text-base sm:text-lg text-fg-secondary max-w-2xl mx-auto leading-relaxed">
                {personal.bio}
              </p>
            )}
          </div>
        )}

        {/* 2. Unified Commissions Status + Pricing Tiers (Below Bio, Above Quick Jump) */}
        {showUnifiedCommissions && (
          <div className="p-5 sm:p-6 rounded-2xl border border-border-strong bg-bg-surface/45 shadow-sm text-left">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Commission Status & Primary CTA */}
              <div className="lg:col-span-5 space-y-3">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                  <Briefcase className="w-3 h-3 text-fg-primary shrink-0" />
                  <span>Commissions Status</span>
                </div>

                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-fg-primary">
                  {showCommissions && commissionMeta
                    ? commissionMeta.headline
                    : commissionPricingTitle}
                </h2>

                {showCommissions && contactSettings?.commissionsNote && (
                  <p className="text-xs text-fg-secondary leading-relaxed">
                    {contactSettings.commissionsNote}
                  </p>
                )}

                <div className="pt-1">
                  {renderBannerContactLink(
                    commissionContactUrl,
                    'Inquire',
                    false,
                    commissionContactTitle
                  )}
                </div>
              </div>

              {/* Right: Pricing Tiers Grid */}
              {commissionPricingTiers.length > 0 && (
                <div className="lg:col-span-7 space-y-3">
                  <div
                    className={`grid grid-cols-1 gap-3 ${
                      commissionPricingTiers.length === 1 ? '' : 'sm:grid-cols-2'
                    }`}
                  >
                    {commissionPricingTiers.map((tier) => (
                      <div
                        key={tier.id}
                        className="p-4 rounded-xl border border-border-default bg-bg-primary flex flex-col justify-between gap-2 min-w-0 overflow-hidden"
                      >
                        <div className="space-y-1 min-w-0">
                          <span className="block text-[11px] font-bold uppercase tracking-wider text-fg-muted break-words">
                            {tier.label}
                          </span>
                          <span className="block text-sm sm:text-base font-extrabold tracking-tight text-fg-primary break-words">
                            {tier.price}
                          </span>
                        </div>
                        {tier.description && (
                          <p className="text-xs text-fg-secondary leading-relaxed break-words">
                            {tier.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {commissionPricingNote && (
                    <p className="text-[11px] text-fg-muted leading-relaxed">
                      {commissionPricingNote}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Quick Jump Options */}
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
