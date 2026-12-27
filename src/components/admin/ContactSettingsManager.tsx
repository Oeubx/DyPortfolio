import React, { useEffect, useState } from 'react';
import { Briefcase, Contact, Megaphone, Save } from 'lucide-react';
import {
  COMMISSION_STATUS_OPTIONS,
  CommissionStatusOption,
  ContactSettings,
  LOOKING_FOR_OPTIONS,
  LookingForOption,
} from '../../types';
import { dataService } from '../../lib/supabaseClient';
import { portfolioConfig } from '../../../portfolio.config';

interface ContactSettingsManagerProps {
  contactSettings: ContactSettings | null;
  onRefresh: () => Promise<void>;
}

export const ContactSettingsManager: React.FC<ContactSettingsManagerProps> = ({
  contactSettings,
  onRefresh,
}) => {
  // Home Profile (Titles & Bio)
  const [heroTitlesText, setHeroTitlesText] = useState(
    (contactSettings?.heroTitles || []).join('\n')
  );
  const [heroBio, setHeroBio] = useState(contactSettings?.heroBio || '');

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

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHeroTitlesText((contactSettings?.heroTitles || []).join('\n'));
    setHeroBio(contactSettings?.heroBio || '');

    setLookingForEnabled(Boolean(contactSettings?.lookingForEnabled));
    setLookingForStatus(contactSettings?.lookingForStatus ?? null);
    setLookingForNote(contactSettings?.lookingForNote || '');
    setLookingForContactUrl(contactSettings?.lookingForContactUrl || '');

    setCommissionsEnabled(Boolean(contactSettings?.commissionsEnabled));
    setCommissionsStatus(contactSettings?.commissionsStatus ?? null);
    setCommissionsNote(contactSettings?.commissionsNote || '');
    setCommissionsContactUrl(contactSettings?.commissionsContactUrl || '');

    setEmailProfessional(contactSettings?.emailProfessional || '');
    setEmailPersonal(contactSettings?.emailPersonal || '');
    setPhonePrimary(contactSettings?.phonePrimary || '');
    setPhoneSecondary(contactSettings?.phoneSecondary || '');
    setLinkedin(contactSettings?.socials.linkedin || '');
    setGithub(contactSettings?.socials.github || '');
    setXUrl(contactSettings?.socials.x || '');
    setFacebook(contactSettings?.socials.facebook || '');
  }, [contactSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);
    setError(null);

    try {
      const parsedHeroTitles = heroTitlesText
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean);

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
        },
        lookingForEnabled,
        lookingForStatus,
        lookingForNote,
        lookingForContactUrl,
        commissionsEnabled,
        commissionsStatus,
        commissionsNote,
        commissionsContactUrl,
      });
      setMessage('Availability banners, contact details, and social links saved to Supabase.');
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save contact and status settings.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const defaults = portfolioConfig.personal;

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-border-default">
        <h4 className="font-bold text-sm text-fg-primary flex items-center gap-2">
          <Contact className="w-4 h-4" />
          <span>Home Status Banners, Contacts & Social Links</span>
        </h4>
        <p className="text-xs text-fg-muted">
          Stored in Supabase (<code>public.contact_settings</code>). Disabled or unset banners stay hidden on Home; blank contact fields fall back to generalized defaults in <code>portfolio.config.ts</code>.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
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
                      onClick={() =>
                        setLookingForStatus(active ? null : option)
                      }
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
                Contact Hyperlink URL (Optional — defaults to Contact Footer)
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
                      onClick={() =>
                        setCommissionsStatus(active ? null : option.value)
                      }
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
                Commissions Contact URL (Optional — defaults to Contact Footer)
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

        {/* SECTION B: EMAILS & PHONES */}
        <div className="pt-3 border-t border-border-default space-y-3">
          <h5 className="font-semibold text-fg-primary">Contact Details</h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                Professional Email
              </label>
              <input
                type="email"
                value={emailProfessional}
                onChange={(e) => setEmailProfessional(e.target.value)}
                placeholder={defaults.emailProfessional}
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                Personal Email
              </label>
              <input
                type="email"
                value={emailPersonal}
                onChange={(e) => setEmailPersonal(e.target.value)}
                placeholder={defaults.emailPersonal}
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                Primary Phone
              </label>
              <input
                type="text"
                value={phonePrimary}
                onChange={(e) => setPhonePrimary(e.target.value)}
                placeholder={defaults.phonePrimary}
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                Secondary Phone
              </label>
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
          <h5 className="font-semibold text-fg-primary">Social Media Links</h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder={defaults.socials.linkedin}
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                GitHub URL
              </label>
              <input
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder={defaults.socials.github}
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                X (Twitter) URL
              </label>
              <input
                type="url"
                value={xUrl}
                onChange={(e) => setXUrl(e.target.value)}
                placeholder={defaults.socials.x}
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
              />
            </div>

            <div>
              <label className="block font-semibold text-fg-secondary mb-1">
                Facebook URL
              </label>
              <input
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder={defaults.socials.facebook}
                className="w-full px-3 py-2 rounded-lg border border-border-default bg-bg-surface text-fg-primary placeholder:text-fg-muted"
              />
            </div>
          </div>
        </div>

        {message && (
          <p className="text-xs font-medium text-fg-primary">{message}</p>
        )}
        {error && (
          <p className="text-xs font-medium text-status-error">{error}</p>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-bg text-accent-fg font-semibold hover:bg-accent-hover transition disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isSaving ? 'Saving...' : 'Save Status & Contact Settings'}</span>
        </button>
      </form>
    </div>
  );
};
