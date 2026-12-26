import React, { useEffect, useState } from 'react';
import { Contact, Save } from 'lucide-react';
import { ContactSettings } from '../../types';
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
      await dataService.upsertContactSettings({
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
      });
      setMessage('Contact details and social links saved to Supabase.');
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save contact settings.'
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
          <span>Contact Details & Social Links</span>
        </h4>
        <p className="text-xs text-fg-muted">
          Stored in Supabase (<code>public.contact_settings</code>). Updates Footer, Dynamic Resume preview, PDF, and DOCX exports immediately. Any blank field falls back to the generalized default in <code>portfolio.config.ts</code>.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5 text-xs">
        {/* Emails & Phones */}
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

        {/* Social Media Links */}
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
          <span>{isSaving ? 'Saving...' : 'Save Contact & Social Settings'}</span>
        </button>
      </form>
    </div>
  );
};
