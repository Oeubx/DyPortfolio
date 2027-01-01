import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Briefcase, Contact, DollarSign, Home, Megaphone, Pin, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import {
  ABOUT_SECTION_OPTIONS,
  AboutSectionKey,
  COMMISSION_STATUS_OPTIONS,
  CommissionPricingTier,
  CommissionStatusOption,
  ContactMethodKey,
  ContactSettings,
  DEFAULT_COMMISSION_PRICING_TIERS,
  LOOKING_FOR_OPTIONS,
  LookingForOption,
  MAX_MOST_ACTIVE_CONTACTS,
} from '../../types';
import { dataService } from '../../lib/supabaseClient';
import { CONTACT_METHOD_LABELS } from '../../lib/contactSettings';
import { portfolioConfig } from '../../../portfolio.config';
import {
  MAX_PRICING_DESC_LENGTH,
  MAX_PRICING_LABEL_LENGTH,
  MAX_PRICING_PRICE_LENGTH,
  validateCommissionPricingTier,
  validateOptionalEmail,
  validateOptionalUrl,
} from '../../lib/adminValidation';
import type { AdminDirtyHandler } from './AdminModal';

interface ContactSettingsManagerProps {
  contactSettings: ContactSettings | null;
  section?: 'home' | 'contacts' | 'all';
  onRefresh: () => Promise<void>;
  onDirtyStateChange?: (handler: AdminDirtyHandler) => void;
}

const cloneDefaultTiers = (): CommissionPricingTier[] =>
  DEFAULT_COMMISSION_PRICING_TIERS.map((t) => ({ ...t }));

export const ContactSettingsManager: React.FC<ContactSettingsManagerProps> = ({
  contactSettings,
  section = 'all',
  onRefresh,
  onDirtyStateChange,
}) => {
  const showHome = section === 'home' || section === 'all';
  const showContacts = section === 'contacts' || section === 'all';

  // Home Profile (Titles & Bio)
  const [heroTitlesText, setHeroTitlesText] = useState(
    (contactSettings?.heroTitles || []).join('\n')
  );
  const [heroBio, setHeroBio] = useState(contactSettings?.heroBio || '');

  // About Me Intro (Narrative, Location, Availability)
  const [aboutBio, setAboutBio] = useState(contactSettings?.aboutBio || '');
  const [aboutLocation, setAboutLocation] = useState(contactSettings?.aboutLocation || '');
  const [aboutAvailability, setAboutAvailability] = useState(
    contactSettings?.aboutAvailability || ''
  );

  // About Me Dynamic 2-Column Layout & Compact Display
  const [aboutPairedEnabled, setAboutPairedEnabled] = useState<boolean>(
    contactSettings?.aboutPairedEnabled ?? true
  );
  const [aboutPairedLeft, setAboutPairedLeft] = useState<AboutSectionKey>(
    contactSettings?.aboutPairedLeft ?? 'skills'
  );
  const [aboutPairedRight, setAboutPairedRight] = useState<AboutSectionKey>(
    contactSettings?.aboutPairedRight ?? 'education'
  );
  const [aboutShowSkillNotes, setAboutShowSkillNotes] = useState<boolean>(
    contactSettings?.aboutShowSkillNotes ?? true
  );
  const [aboutShowEducationAddress, setAboutShowEducationAddress] = useState<boolean>(
    contactSettings?.aboutShowEducationAddress ?? true
  );
  const [aboutShowEducationBullets, setAboutShowEducationBullets] = useState<boolean>(
    contactSettings?.aboutShowEducationBullets ?? true
  );

  // Home Banner 1: Looking For (OJT / INTERNSHIP / WORK)
  const [lookingForEnabled, setLookingForEnabled] = useState(
    Boolean(contactSettings?.lookingForEnabled)
  );
  const [lookingForStatus, setLookingForStatus] = useState<LookingForOption | null>(
    contactSettings?.lookingForStatus ?? null
  );
  const [lookingForNote, setLookingForNote] = useState(contactSettings?.lookingForNote || '');
  const [lookingForContactUrl, setLookingForContactUrl] = useState(
    contactSettings?.lookingForContactUrl || ''
  );

  // Home Banner 2: Commissions Status (OPEN / LIMITED / WAITLIST)
  const [commissionsEnabled, setCommissionsEnabled] = useState(
    Boolean(contactSettings?.commissionsEnabled)
  );
  const [commissionsStatus, setCommissionsStatus] = useState<CommissionStatusOption | null>(
    contactSettings?.commissionsStatus ?? null
  );
  const [commissionsNote, setCommissionsNote] = useState(contactSettings?.commissionsNote || '');
  const [commissionsContactUrl, setCommissionsContactUrl] = useState(
    contactSettings?.commissionsContactUrl || ''
  );

  // Home Section 3: Commission Pricing & Rates
  const [commissionPricingEnabled, setCommissionPricingEnabled] = useState(
    Boolean(contactSettings?.commissionPricingEnabled)
  );
  const [commissionPricingTitle, setCommissionPricingTitle] = useState(
    contactSettings?.commissionPricingTitle || 'Minimum System Commission Pricing'
  );
  const [commissionPricingNote, setCommissionPricingNote] = useState(
    contactSettings?.commissionPricingNote ||
      'System scope, integrations, and timeline may add a few more digits. Contact me to discuss your requirements.'
  );
  const [commissionPricingContactUrl, setCommissionPricingContactUrl] = useState(
    contactSettings?.commissionPricingContactUrl || ''
  );
  const [commissionPricingTiers, setCommissionPricingTiers] = useState<CommissionPricingTier[]>(
    contactSettings?.commissionPricingTiers && contactSettings.commissionPricingTiers.length > 0
      ? contactSettings.commissionPricingTiers
      : cloneDefaultTiers()
  );

  // Contact & Social Links
  const [emailProfessional, setEmailProfessional] = useState(
    contactSettings?.emailProfessional || ''
  );
  const [emailPersonal, setEmailPersonal] = useState(contactSettings?.emailPersonal || '');
  const [phonePrimary, setPhonePrimary] = useState(contactSettings?.phonePrimary || '');
  const [phoneSecondary, setPhoneSecondary] = useState(contactSettings?.phoneSecondary || '');
  const [linkedin, setLinkedin] = useState(contactSettings?.socials.linkedin || '');
  const [github, setGithub] = useState(contactSettings?.socials.github || '');
  const [xUrl, setXUrl] = useState(contactSettings?.socials.x || '');
  const [facebook, setFacebook] = useState(contactSettings?.socials.facebook || '');
  const [instagram, setInstagram] = useState(contactSettings?.socials.instagram || '');
  const [tiktok, setTiktok] = useState(contactSettings?.socials.tiktok || '');
  const [discord, setDiscord] = useState(contactSettings?.socials.discord || '');
  const [mostActiveContacts, setMostActiveContacts] = useState<ContactMethodKey[]>(
    contactSettings?.mostActiveContacts || []
  );

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetToSaved = useCallback(() => {
    setHeroTitlesText((contactSettings?.heroTitles || []).join('\n'));
    setHeroBio(contactSettings?.heroBio || '');

    setAboutBio(contactSettings?.aboutBio || '');
    setAboutLocation(contactSettings?.aboutLocation || '');
    setAboutAvailability(contactSettings?.aboutAvailability || '');
    setAboutPairedEnabled(contactSettings?.aboutPairedEnabled ?? true);
    setAboutPairedLeft(contactSettings?.aboutPairedLeft ?? 'skills');
    setAboutPairedRight(contactSettings?.aboutPairedRight ?? 'education');
    setAboutShowSkillNotes(contactSettings?.aboutShowSkillNotes ?? true);
    setAboutShowEducationAddress(contactSettings?.aboutShowEducationAddress ?? true);
    setAboutShowEducationBullets(contactSettings?.aboutShowEducationBullets ?? true);

    setLookingForEnabled(Boolean(contactSettings?.lookingForEnabled));
    setLookingForStatus(contactSettings?.lookingForStatus ?? null);
    setLookingForNote(contactSettings?.lookingForNote || '');
    setLookingForContactUrl(contactSettings?.lookingForContactUrl || '');

    setCommissionsEnabled(Boolean(contactSettings?.commissionsEnabled));
    setCommissionsStatus(contactSettings?.commissionsStatus ?? null);
    setCommissionsNote(contactSettings?.commissionsNote || '');
    setCommissionsContactUrl(contactSettings?.commissionsContactUrl || '');

    setCommissionPricingEnabled(Boolean(contactSettings?.commissionPricingEnabled));
    setCommissionPricingTitle(
      contactSettings?.commissionPricingTitle || 'Minimum System Commission Pricing'
    );
    setCommissionPricingNote(
      contactSettings?.commissionPricingNote ||
        'System scope, integrations, and timeline may add a few more digits. Contact me to discuss your requirements.'
    );
    setCommissionPricingContactUrl(contactSettings?.commissionPricingContactUrl || '');
    setCommissionPricingTiers(
      contactSettings?.commissionPricingTiers && contactSettings.commissionPricingTiers.length > 0
        ? contactSettings.commissionPricingTiers
        : cloneDefaultTiers()
    );

    setEmailProfessional(contactSettings?.emailProfessional || '');
    setEmailPersonal(contactSettings?.emailPersonal || '');
    setPhonePrimary(contactSettings?.phonePrimary || '');
    setPhoneSecondary(contactSettings?.phoneSecondary || '');
    setLinkedin(contactSettings?.socials.linkedin || '');
    setGithub(contactSettings?.socials.github || '');
    setXUrl(contactSettings?.socials.x || '');
    setFacebook(contactSettings?.socials.facebook || '');
    setInstagram(contactSettings?.socials.instagram || '');
    setTiktok(contactSettings?.socials.tiktok || '');
    setDiscord(contactSettings?.socials.discord || '');
    setMostActiveContacts(contactSettings?.mostActiveContacts || []);
    setError(null);
    setMessage(null);
  }, [contactSettings]);

  useEffect(() => {
    resetToSaved();
  }, [resetToSaved]);

  const isDirty = useMemo(() => {
    const baseTiers =
      contactSettings?.commissionPricingTiers && contactSettings.commissionPricingTiers.length > 0
        ? contactSettings.commissionPricingTiers
        : cloneDefaultTiers();

    const homeDirty =
      heroTitlesText !== (contactSettings?.heroTitles || []).join('\n') ||
      heroBio !== (contactSettings?.heroBio || '') ||
      aboutBio !== (contactSettings?.aboutBio || '') ||
      aboutLocation !== (contactSettings?.aboutLocation || '') ||
      aboutAvailability !== (contactSettings?.aboutAvailability || '') ||
      aboutPairedEnabled !== (contactSettings?.aboutPairedEnabled ?? true) ||
      aboutPairedLeft !== (contactSettings?.aboutPairedLeft ?? 'skills') ||
      aboutPairedRight !== (contactSettings?.aboutPairedRight ?? 'education') ||
      aboutShowSkillNotes !== (contactSettings?.aboutShowSkillNotes ?? true) ||
      aboutShowEducationAddress !== (contactSettings?.aboutShowEducationAddress ?? true) ||
      aboutShowEducationBullets !== (contactSettings?.aboutShowEducationBullets ?? true) ||
      lookingForEnabled !== Boolean(contactSettings?.lookingForEnabled) ||
      lookingForStatus !== (contactSettings?.lookingForStatus ?? null) ||
      lookingForNote !== (contactSettings?.lookingForNote || '') ||
      lookingForContactUrl !== (contactSettings?.lookingForContactUrl || '') ||
      commissionsEnabled !== Boolean(contactSettings?.commissionsEnabled) ||
      commissionsStatus !== (contactSettings?.commissionsStatus ?? null) ||
      commissionsNote !== (contactSettings?.commissionsNote || '') ||
      commissionsContactUrl !== (contactSettings?.commissionsContactUrl || '') ||
      commissionPricingEnabled !== Boolean(contactSettings?.commissionPricingEnabled) ||
      commissionPricingTitle !==
        (contactSettings?.commissionPricingTitle || 'Minimum System Commission Pricing') ||
      commissionPricingNote !==
        (contactSettings?.commissionPricingNote ||
          'System scope, integrations, and timeline may add a few more digits. Contact me to discuss your requirements.') ||
      commissionPricingContactUrl !== (contactSettings?.commissionPricingContactUrl || '') ||
      JSON.stringify(commissionPricingTiers) !== JSON.stringify(baseTiers);

    const contactsDirty =
      emailProfessional !== (contactSettings?.emailProfessional || '') ||
      emailPersonal !== (contactSettings?.emailPersonal || '') ||
      phonePrimary !== (contactSettings?.phonePrimary || '') ||
      phoneSecondary !== (contactSettings?.phoneSecondary || '') ||
      linkedin !== (contactSettings?.socials.linkedin || '') ||
      github !== (contactSettings?.socials.github || '') ||
      xUrl !== (contactSettings?.socials.x || '') ||
      facebook !== (contactSettings?.socials.facebook || '') ||
      instagram !== (contactSettings?.socials.instagram || '') ||
      tiktok !== (contactSettings?.socials.tiktok || '') ||
      discord !== (contactSettings?.socials.discord || '') ||
      JSON.stringify(mostActiveContacts) !==
        JSON.stringify(contactSettings?.mostActiveContacts || []);

    return (showHome && homeDirty) || (showContacts && contactsDirty);
  }, [
    showHome,
    showContacts,
    contactSettings,
    heroTitlesText,
    heroBio,
    aboutBio,
    aboutLocation,
    aboutAvailability,
    aboutPairedEnabled,
    aboutPairedLeft,
    aboutPairedRight,
    aboutShowSkillNotes,
    aboutShowEducationAddress,
    aboutShowEducationBullets,
    lookingForEnabled,
    lookingForStatus,
    lookingForNote,
    lookingForContactUrl,
    commissionsEnabled,
    commissionsStatus,
    commissionsNote,
    commissionsContactUrl,
    commissionPricingEnabled,
    commissionPricingTitle,
    commissionPricingNote,
    commissionPricingContactUrl,
    commissionPricingTiers,
    emailProfessional,
    emailPersonal,
    phonePrimary,
    phoneSecondary,
    linkedin,
    github,
    xUrl,
    facebook,
    instagram,
    tiktok,
    discord,
    mostActiveContacts,
  ]);

  const getContactValueByKey = (key: ContactMethodKey): string => {
    switch (key) {
      case 'emailProfessional':
        return emailProfessional;
      case 'emailPersonal':
        return emailPersonal;
      case 'phonePrimary':
        return phonePrimary;
      case 'phoneSecondary':
        return phoneSecondary;
      case 'facebook':
        return facebook;
      case 'instagram':
        return instagram;
      case 'tiktok':
        return tiktok;
      case 'x':
        return xUrl;
      case 'github':
        return github;
      case 'linkedin':
        return linkedin;
      case 'discord':
        return discord;
    }
  };

  const handleToggleMostActive = (key: ContactMethodKey) => {
    setMostActiveContacts((prev) => {
      if (prev.includes(key)) {
        return prev.filter((item) => item !== key);
      }
      if (!getContactValueByKey(key).trim()) {
        return prev;
      }
      if (prev.length >= MAX_MOST_ACTIVE_CONTACTS) {
        return prev;
      }
      return [...prev, key];
    });
  };

  const latestPinnedKey: ContactMethodKey | null =
    mostActiveContacts.length > 0
      ? mostActiveContacts[mostActiveContacts.length - 1]
      : null;

  const renderPinControl = (key: ContactMethodKey, rawValue: string) => {
    const isPinned = mostActiveContacts.includes(key);
    const isLatest = latestPinnedKey === key;
    const hasValue = rawValue.trim().length > 0;
    const atLimit = !isPinned && mostActiveContacts.length >= MAX_MOST_ACTIVE_CONTACTS;
    const disabled = (!isPinned && !hasValue) || atLimit;

    const tooltip = isPinned
      ? isLatest
        ? 'Unpin (currently Default CTA for Inquire / Reach Out)'
        : 'Unpin from Mostly Active'
      : !hasValue
      ? 'Enter a contact value before pinning'
      : atLimit
      ? `Maximum of ${MAX_MOST_ACTIVE_CONTACTS} Mostly Active pins reached. Unpin one first.`
      : 'Pin as Mostly Active (latest pinned becomes Default CTA)';

    return (
      <button
        type="button"
        onClick={() => handleToggleMostActive(key)}
        disabled={disabled}
        title={tooltip}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition ${
          isPinned
            ? 'bg-accent-bg text-accent-fg shadow-sm hover:opacity-90'
            : 'border border-border-default bg-bg-primary text-fg-muted hover:text-fg-primary hover:border-border-strong disabled:opacity-40 disabled:cursor-not-allowed'
        }`}
      >
        <Pin className="w-2.5 h-2.5" />
        <span>
          {isPinned ? (isLatest ? 'Mostly Active • Default' : 'Mostly Active') : 'Pin'}
        </span>
      </button>
    );
  };

  const handleAddPricingTier = () => {
    setCommissionPricingTiers((prev) => [
      ...prev,
      {
        id: `tier-${Date.now()}`,
        label: '',
        price: '',
        description: '',
      },
    ]);
  };

  const handleUpdateTier = (
    id: string,
    field: keyof CommissionPricingTier,
    value: string
  ) => {
    setCommissionPricingTiers((prev) =>
      prev.map((tier) => (tier.id === id ? { ...tier, [field]: value } : tier))
    );
  };

  const handleRemoveTier = (id: string) => {
    setCommissionPricingTiers((prev) => prev.filter((tier) => tier.id !== id));
  };

  const validateAll = (): string | null => {
    if (showHome) {
      const homeErr =
        validateOptionalUrl(lookingForContactUrl, 'Looking For Contact URL', {
          allowMailtoOrAnchor: true,
        }) ||
        validateOptionalUrl(commissionsContactUrl, 'Commissions Contact URL', {
          allowMailtoOrAnchor: true,
        }) ||
        validateOptionalUrl(commissionPricingContactUrl, 'Commission Pricing Contact URL', {
          allowMailtoOrAnchor: true,
        });
      if (homeErr) return homeErr;

      if (commissionPricingEnabled) {
        const validTiers = commissionPricingTiers.filter(
          (t) => t.label.trim() && t.price.trim()
        );
        if (validTiers.length === 0) {
          return 'Add at least one pricing tier with both a label and price while Commission Pricing is visible.';
        }
        for (let i = 0; i < commissionPricingTiers.length; i += 1) {
          const tierErr = validateCommissionPricingTier(commissionPricingTiers[i], i);
          if (tierErr) return tierErr;
        }
      }
    }

    if (showContacts) {
      const contactErr =
        validateOptionalEmail(emailProfessional, 'Professional Email') ||
        validateOptionalEmail(emailPersonal, 'Personal Email') ||
        validateOptionalUrl(linkedin, 'LinkedIn URL') ||
        validateOptionalUrl(github, 'GitHub URL') ||
        validateOptionalUrl(xUrl, 'X (Twitter) URL') ||
        validateOptionalUrl(facebook, 'Facebook URL') ||
        validateOptionalUrl(instagram, 'Instagram URL') ||
        validateOptionalUrl(tiktok, 'TikTok URL') ||
        validateOptionalUrl(discord, 'Discord URL');
      if (contactErr) return contactErr;
    }

    return null;
  };

  const saveSettings = async (): Promise<boolean> => {
    setMessage(null);
    setError(null);

    const validationErr = validateAll();
    if (validationErr) {
      setError(validationErr);
      return false;
    }

    setIsSaving(true);

    try {
      const parsedHeroTitles = heroTitlesText
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean);

      const cleanedTiers = commissionPricingTiers
        .map((t, idx) => ({
          id: t.id || `tier-${idx + 1}`,
          label: t.label.trim(),
          price: t.price.trim(),
          description: (t.description || '').trim() || undefined,
        }))
        .filter((t) => t.label && t.price);

      const cleanedMostActive = mostActiveContacts
        .filter((key) => getContactValueByKey(key).trim().length > 0)
        .slice(0, MAX_MOST_ACTIVE_CONTACTS);

      await dataService.upsertContactSettings({
        heroTitles: parsedHeroTitles,
        heroBio,
        emailProfessional,
        emailPersonal,
        phonePrimary,
        phoneSecondary,
        socials: {
          linkedin,
          github,
          x: xUrl,
          facebook,
          instagram,
          tiktok,
          discord,
        },
        mostActiveContacts: cleanedMostActive,
        lookingForEnabled,
        lookingForStatus,
        lookingForNote,
        lookingForContactUrl,
        commissionsEnabled,
        commissionsStatus,
        commissionsNote,
        commissionsContactUrl,
        commissionPricingEnabled,
        commissionPricingTitle,
        commissionPricingNote,
        commissionPricingContactUrl,
        commissionPricingTiers: cleanedTiers,
        aboutBio: showHome ? aboutBio.trim() : contactSettings?.aboutBio,
        aboutLocation: showHome ? aboutLocation.trim() : contactSettings?.aboutLocation,
        aboutAvailability: showHome
          ? aboutAvailability.trim()
          : contactSettings?.aboutAvailability,
        aboutPairedEnabled: showHome
          ? aboutPairedEnabled
          : (contactSettings?.aboutPairedEnabled ?? true),
        aboutPairedLeft: showHome
          ? aboutPairedLeft
          : (contactSettings?.aboutPairedLeft ?? 'skills'),
        aboutPairedRight: showHome
          ? aboutPairedRight
          : (contactSettings?.aboutPairedRight ?? 'education'),
        aboutShowSkillNotes: showHome
          ? aboutShowSkillNotes
          : (contactSettings?.aboutShowSkillNotes ?? true),
        aboutShowEducationAddress: showHome
          ? aboutShowEducationAddress
          : (contactSettings?.aboutShowEducationAddress ?? true),
        aboutShowEducationBullets: showHome
          ? aboutShowEducationBullets
          : (contactSettings?.aboutShowEducationBullets ?? true),
      });
      setMessage(
        section === 'home'
          ? 'Home details, availability banners, and commission pricing saved to Supabase.'
          : section === 'contacts'
          ? 'Contact details and social links saved to Supabase.'
          : 'Availability banners, commission pricing, contact details, and social links saved to Supabase.'
      );
      await onRefresh();
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save settings.'
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const saveSettingsRef = useRef(saveSettings);
  saveSettingsRef.current = saveSettings;

  useEffect(() => {
    onDirtyStateChange?.({
      isDirty,
      onSave: () => saveSettingsRef.current(),
      onDiscard: resetToSaved,
    });
  }, [isDirty, onDirtyStateChange, resetToSaved]);

  useEffect(() => {
    return () => {
      onDirtyStateChange?.({ isDirty: false });
    };
  }, [onDirtyStateChange]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSettings();
  };

  const defaults = portfolioConfig.personal;

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-border-default">
        <h4 className="font-bold text-sm text-fg-primary flex items-center gap-2">
          {section === 'home' ? <Home className="w-4 h-4" /> : <Contact className="w-4 h-4" />}
          <span>
            {section === 'home'
              ? 'Details on Home & Commission Pricing'
              : section === 'contacts'
              ? 'Contacts & Social Links'
              : 'Home Status Banners, Contacts & Social Links'}
          </span>
        </h4>
        <p className="text-xs text-fg-muted">
          Stored in Supabase (<code>public.contact_settings</code>). Disabled banners and pricing stay hidden on Home; blank contact fields fall back to defaults in <code>portfolio.config.ts</code>.
        </p>
      </div>

      <form onSubmit={handleSave} noValidate className="space-y-6 text-xs">
        {showHome && (
          <>
            {/* SECTION 0: HOME PROFILE (TITLES & BIO) */}
            <div className="p-4 rounded-xl border border-border-default bg-bg-surface/40 space-y-3">
              <div>
                <h5 className="font-bold text-fg-primary">Home Profile (Titles & Bio)</h5>
                <p className="text-[11px] text-fg-muted mt-0.5">
                  Customize the roles/titles and bio displayed on the Home hero. Leave blank to fall back to defaults in <code>portfolio.config.ts</code>.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Titles / Roles (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={heroTitlesText}
                    onChange={(e) => setHeroTitlesText(e.target.value)}
                    placeholder={defaults.titles.join('\n')}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Bio Narrative
                  </label>
                  <textarea
                    rows={3}
                    value={heroBio}
                    onChange={(e) => setHeroBio(e.target.value)}
                    placeholder={defaults.bio}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 0.5: ABOUT ME INTRO */}
            <div className="p-4 rounded-xl border border-border-default bg-bg-surface/40 space-y-3">
              <div>
                <h5 className="font-bold text-fg-primary">About Me Intro (#about)</h5>
                <p className="text-[11px] text-fg-muted mt-0.5">
                  Customize the narrative paragraphs, location, and work availability shown in About Me. Separate paragraphs with a blank line; leave blank to use defaults.
                </p>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    About Narrative (blank line between paragraphs)
                  </label>
                  <textarea
                    rows={4}
                    value={aboutBio}
                    onChange={(e) => setAboutBio(e.target.value)}
                    placeholder="Write 1–3 paragraphs about your background, focus, and engineering approach..."
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted resize-y"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-fg-secondary mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={aboutLocation}
                      onChange={(e) => setAboutLocation(e.target.value)}
                      placeholder={defaults.location}
                      className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-fg-secondary mb-1">
                      Work Mode / Availability
                    </label>
                    <input
                      type="text"
                      value={aboutAvailability}
                      onChange={(e) => setAboutAvailability(e.target.value)}
                      placeholder="Available for Remote Opportunities"
                      className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 0.75: ABOUT ME 2-COLUMN LAYOUT & COMPACT DISPLAY */}
            <div className="p-4 rounded-xl border border-border-default bg-bg-surface/40 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h5 className="font-bold text-fg-primary">
                    About Me Layout &amp; Compact Display
                  </h5>
                  <p className="text-[11px] text-fg-muted mt-0.5">
                    Pair any two About Me subsections side-by-side on desktop and optionally hide extra notes/addresses to save vertical space. (Resume exports still keep all stored details.)
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-fg-secondary font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aboutPairedEnabled}
                    onChange={(e) => setAboutPairedEnabled(e.target.checked)}
                  />
                  <span>{aboutPairedEnabled ? '2-Column Pair ON' : 'Full-Width Stack'}</span>
                </label>
              </div>

              {aboutPairedEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-fg-secondary mb-1">
                      Left Column Section
                    </label>
                    <select
                      value={aboutPairedLeft}
                      onChange={(e) => {
                        const nextLeft = e.target.value as AboutSectionKey;
                        if (nextLeft === aboutPairedRight) {
                          setAboutPairedRight(aboutPairedLeft);
                        }
                        setAboutPairedLeft(nextLeft);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary"
                    >
                      {ABOUT_SECTION_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-fg-secondary mb-1">
                      Right Column Section
                    </label>
                    <select
                      value={aboutPairedRight}
                      onChange={(e) => {
                        const nextRight = e.target.value as AboutSectionKey;
                        if (nextRight === aboutPairedLeft) {
                          setAboutPairedLeft(aboutPairedRight);
                        }
                        setAboutPairedRight(nextRight);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary"
                    >
                      {ABOUT_SECTION_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-border-default flex flex-wrap gap-x-5 gap-y-2">
                <label className="inline-flex items-center gap-2 text-fg-secondary font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aboutShowSkillNotes}
                    onChange={(e) => setAboutShowSkillNotes(e.target.checked)}
                  />
                  <span>Show Skill Notes</span>
                </label>
                <label className="inline-flex items-center gap-2 text-fg-secondary font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aboutShowEducationAddress}
                    onChange={(e) => setAboutShowEducationAddress(e.target.checked)}
                  />
                  <span>Show Education Address / Map</span>
                </label>
                <label className="inline-flex items-center gap-2 text-fg-secondary font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aboutShowEducationBullets}
                    onChange={(e) => setAboutShowEducationBullets(e.target.checked)}
                  />
                  <span>Show Education Notes / Bullets</span>
                </label>
              </div>
            </div>

            {/* SECTION A: DUAL HOME STATUS BANNERS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Banner 1: LOOKING FOR */}
              <div className="p-4 rounded-xl border border-border-default bg-bg-surface/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-fg-primary">
                    <Megaphone className="w-4 h-4" />
                    <span>LOOKING FOR Banner</span>
                  </div>
                  <label className="inline-flex items-center gap-2 text-fg-secondary font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lookingForEnabled}
                      onChange={(e) => setLookingForEnabled(e.target.checked)}
                    />
                    <span>{lookingForEnabled ? 'Visible' : 'Hidden'}</span>
                  </label>
                </div>

                <div>
                  <label className="block font-semibold text-fg-secondary mb-1.5">
                    Select Status (one at a time)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {LOOKING_FOR_OPTIONS.map((option) => {
                      const active = lookingForStatus === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setLookingForStatus(active ? null : option)}
                          className={`px-2.5 py-2 rounded-lg border font-bold tracking-wide transition ${
                            active
                              ? 'border-accent-bg bg-accent-bg text-accent-fg'
                              : 'border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Short Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={lookingForNote}
                    onChange={(e) => setLookingForNote(e.target.value)}
                    placeholder="e.g. Open to remote or hybrid opportunities"
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Contact Hyperlink URL (Optional — defaults to latest &quot;Mostly Active&quot; contact, or Contact Footer)
                  </label>
                  <input
                    type="text"
                    value={lookingForContactUrl}
                    onChange={(e) => setLookingForContactUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/... or mailto:..."
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                  />
                </div>
              </div>

              {/* Banner 2: COMMISSIONS */}
              <div className="p-4 rounded-xl border border-border-default bg-bg-surface/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-fg-primary">
                    <Briefcase className="w-4 h-4" />
                    <span>Commissions Status Banner</span>
                  </div>
                  <label className="inline-flex items-center gap-2 text-fg-secondary font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={commissionsEnabled}
                      onChange={(e) => setCommissionsEnabled(e.target.checked)}
                    />
                    <span>{commissionsEnabled ? 'Visible' : 'Hidden'}</span>
                  </label>
                </div>

                <div>
                  <label className="block font-semibold text-fg-secondary mb-1.5">
                    Select Status (one at a time)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {COMMISSION_STATUS_OPTIONS.map((option) => {
                      const active = commissionsStatus === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setCommissionsStatus(active ? null : option.value)}
                          className={`px-2.5 py-2 rounded-lg border font-bold tracking-wide transition ${
                            active
                              ? 'border-accent-bg bg-accent-bg text-accent-fg'
                              : 'border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Short Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={commissionsNote}
                    onChange={(e) => setCommissionsNote(e.target.value)}
                    placeholder="e.g. Web apps, landing pages, and fullstack builds"
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Commissions Contact URL (Optional — defaults to latest &quot;Mostly Active&quot; contact, or Contact Footer)
                  </label>
                  <input
                    type="text"
                    value={commissionsContactUrl}
                    onChange={(e) => setCommissionsContactUrl(e.target.value)}
                    placeholder="https://facebook.com/... or mailto:..."
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                  />
                </div>
              </div>
            </div>

            {/* SECTION A2: CONFIGURABLE HOME COMMISSION PRICING */}
            <div className="p-4 rounded-xl border border-border-default bg-bg-surface/40 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-fg-primary">
                  <DollarSign className="w-4 h-4" />
                  <span>Home Commission Pricing / Rates (auto-shown with Commissions Status)</span>
                </div>
                <label className="inline-flex items-center gap-2 text-fg-secondary font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commissionPricingEnabled}
                    onChange={(e) => setCommissionPricingEnabled(e.target.checked)}
                  />
                  <span>{commissionPricingEnabled ? 'Visible on Home' : 'Hidden'}</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    value={commissionPricingTitle}
                    onChange={(e) => setCommissionPricingTitle(e.target.value)}
                    placeholder="Minimum System Commission Pricing"
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-fg-secondary mb-1">
                    Contact / Inquire URL (Optional — defaults to latest &quot;Mostly Active&quot; contact, or Footer)
                  </label>
                  <input
                    type="text"
                    value={commissionPricingContactUrl}
                    onChange={(e) => setCommissionPricingContactUrl(e.target.value)}
                    placeholder="https://... or mailto:..."
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-fg-secondary mb-1">
                  Scope / Disclaimer Note
                </label>
                <input
                  type="text"
                  value={commissionPricingNote}
                  onChange={(e) => setCommissionPricingNote(e.target.value)}
                  placeholder="System scope may add a few more digits. Contact me for an exact quote."
                  className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-fg-secondary">
                      Pricing Tiers ({commissionPricingTiers.length})
                    </span>
                    <p className="text-[11px] text-fg-muted">
                      Keep prices concise (max {MAX_PRICING_PRICE_LENGTH} chars, e.g. ₱2,500+); put scope notes in Description.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddPricingTier}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border-default bg-bg-primary text-fg-primary font-semibold hover:bg-bg-surface transition"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Tier</span>
                  </button>
                </div>

                {commissionPricingTiers.map((tier) => (
                  <div
                    key={tier.id}
                    className="p-3 rounded-lg border border-border-default bg-bg-primary grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      maxLength={MAX_PRICING_LABEL_LENGTH}
                      value={tier.label}
                      onChange={(e) => handleUpdateTier(tier.id, 'label', e.target.value)}
                      placeholder="Tier Label (e.g. Academic Level)"
                      className="sm:col-span-3 px-2.5 py-1.5 rounded border border-border-default bg-bg-surface/40 text-fg-primary placeholder:text-fg-muted"
                    />
                    <input
                      type="text"
                      maxLength={MAX_PRICING_PRICE_LENGTH}
                      value={tier.price}
                      onChange={(e) => handleUpdateTier(tier.id, 'price', e.target.value)}
                      placeholder="Price (e.g. ₱2,500+)"
                      className="sm:col-span-3 px-2.5 py-1.5 rounded border border-border-default bg-bg-surface/40 text-fg-primary placeholder:text-fg-muted"
                    />
                    <input
                      type="text"
                      maxLength={MAX_PRICING_DESC_LENGTH}
                      value={tier.description || ''}
                      onChange={(e) => handleUpdateTier(tier.id, 'description', e.target.value)}
                      placeholder="Short description (optional)"
                      className="sm:col-span-5 px-2.5 py-1.5 rounded border border-border-default bg-bg-surface/40 text-fg-primary placeholder:text-fg-muted"
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveTier(tier.id)}
                        className="p-1.5 rounded text-fg-muted hover:text-status-error transition"
                        title="Remove tier"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {showContacts && (
          <>
            {/* SECTION B: EMAILS & PHONES */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h5 className="font-semibold text-fg-primary">Contact Details</h5>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border-default bg-bg-surface text-[11px] font-medium text-fg-secondary">
                  <Pin className="w-3 h-3 text-fg-primary" />
                  <span>
                    Mostly Active: {mostActiveContacts.length} / {MAX_MOST_ACTIVE_CONTACTS}
                  </span>
                  {latestPinnedKey && (
                    <span className="text-fg-muted">
                      • Default CTA:{' '}
                      <strong className="text-fg-primary">
                        {CONTACT_METHOD_LABELS[latestPinnedKey]}
                      </strong>
                    </span>
                  )}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      Professional Email
                    </label>
                    {renderPinControl('emailProfessional', emailProfessional)}
                  </div>
                  <input
                    type="email"
                    value={emailProfessional}
                    onChange={(e) => setEmailProfessional(e.target.value)}
                    placeholder={defaults.emailProfessional}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      Personal Email
                    </label>
                    {renderPinControl('emailPersonal', emailPersonal)}
                  </div>
                  <input
                    type="email"
                    value={emailPersonal}
                    onChange={(e) => setEmailPersonal(e.target.value)}
                    placeholder={defaults.emailPersonal}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      Primary Phone
                    </label>
                    {renderPinControl('phonePrimary', phonePrimary)}
                  </div>
                  <input
                    type="text"
                    value={phonePrimary}
                    onChange={(e) => setPhonePrimary(e.target.value)}
                    placeholder={defaults.phonePrimary}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      Secondary Phone
                    </label>
                    {renderPinControl('phoneSecondary', phoneSecondary)}
                  </div>
                  <input
                    type="text"
                    value={phoneSecondary}
                    onChange={(e) => setPhoneSecondary(e.target.value)}
                    placeholder={defaults.phoneSecondary}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>
              </div>
            </div>

            {/* SECTION C: SOCIAL MEDIA LINKS */}
            <div className="pt-3 border-t border-border-default space-y-3">
              <h5 className="font-semibold text-fg-primary">Social Media &amp; Community Links</h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      Facebook URL
                    </label>
                    {renderPinControl('facebook', facebook)}
                  </div>
                  <input
                    type="url"
                    value={facebook}
                    onChange={(e) => setFacebook(e.target.value)}
                    placeholder={defaults.socials.facebook}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      Instagram URL
                    </label>
                    {renderPinControl('instagram', instagram)}
                  </div>
                  <input
                    type="url"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      TikTok URL
                    </label>
                    {renderPinControl('tiktok', tiktok)}
                  </div>
                  <input
                    type="url"
                    value={tiktok}
                    onChange={(e) => setTiktok(e.target.value)}
                    placeholder="https://tiktok.com/@..."
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      X (Twitter) URL
                    </label>
                    {renderPinControl('x', xUrl)}
                  </div>
                  <input
                    type="url"
                    value={xUrl}
                    onChange={(e) => setXUrl(e.target.value)}
                    placeholder={defaults.socials.x}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      LinkedIn URL
                    </label>
                    {renderPinControl('linkedin', linkedin)}
                  </div>
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder={defaults.socials.linkedin}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      GitHub URL
                    </label>
                    {renderPinControl('github', github)}
                  </div>
                  <input
                    type="url"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder={defaults.socials.github}
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="font-semibold text-fg-secondary">
                      Discord URL
                    </label>
                    {renderPinControl('discord', discord)}
                  </div>
                  <input
                    type="url"
                    value={discord}
                    onChange={(e) => setDiscord(e.target.value)}
                    placeholder="https://discord.com/users/..."
                    className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {message && (
          <div className="p-3 rounded-lg border border-border-default bg-bg-surface text-xs font-medium text-fg-primary">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg border border-status-error/40 bg-status-error/10 text-xs font-medium text-status-error">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-bg text-accent-fg font-semibold hover:bg-accent-hover transition disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>
              {isSaving
                ? 'Saving...'
                : section === 'home'
                ? 'Save Home Details'
                : section === 'contacts'
                ? 'Save Contact Settings'
                : 'Save Status & Contact Settings'}
            </span>
          </button>

          {isDirty && (
            <button
              type="button"
              disabled={isSaving}
              onClick={resetToSaved}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface font-semibold transition disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Changes</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
