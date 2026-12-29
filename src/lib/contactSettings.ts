import { portfolioConfig } from '../../portfolio.config';
import { ContactMethodKey, ContactSettings } from '../types';

export interface ResolvedPersonalContact {
  name: string;
  location: string;
  portfolioUrl: string;
  titles: string[];
  bio: string;
  aboutParagraphs: string[];
  aboutLocation: string;
  aboutAvailability: string;
  emailProfessional: string;
  emailPersonal: string;
  phonePrimary: string;
  phoneSecondary: string;
  socials: {
    linkedin: string;
    github: string;
    x: string;
    facebook: string;
    instagram: string;
    tiktok: string;
    discord: string;
  };
}

export const CONTACT_METHOD_LABELS: Record<ContactMethodKey, string> = {
  emailProfessional: 'Professional Email',
  emailPersonal: 'Personal Email',
  phonePrimary: 'Primary Phone',
  phoneSecondary: 'Secondary Phone',
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  x: 'X',
  github: 'GitHub',
  linkedin: 'LinkedIn',
  discord: 'Discord',
};

export interface ResolvedMostActiveContact {
  key: ContactMethodKey;
  label: string;
  href: string;
}

const pickValue = (value?: string | null, fallback = ''): string => {
  const trimmed = (value || '').trim();
  return trimmed.length > 0 ? trimmed : fallback;
};

const toTelHref = (phone: string): string => `tel:${phone.replace(/[^+\d]/g, '')}`;

/**
 * Resolves the latest pinned "Mostly Active" contact method (last configured entry
 * in `mostActiveContacts`) into a direct navigable href for default Home CTAs.
 */
export function resolveLatestMostActiveContact(
  settings?: ContactSettings | null
): ResolvedMostActiveContact | null {
  const pinned = settings?.mostActiveContacts;
  if (!settings || !Array.isArray(pinned) || pinned.length === 0) {
    return null;
  }

  for (let i = pinned.length - 1; i >= 0; i -= 1) {
    const key = pinned[i];
    let href = '';
    switch (key) {
      case 'emailProfessional': {
        const val = (settings.emailProfessional || '').trim();
        if (val) href = `mailto:${val}`;
        break;
      }
      case 'emailPersonal': {
        const val = (settings.emailPersonal || '').trim();
        if (val) href = `mailto:${val}`;
        break;
      }
      case 'phonePrimary': {
        const val = (settings.phonePrimary || '').trim();
        if (val) href = toTelHref(val);
        break;
      }
      case 'phoneSecondary': {
        const val = (settings.phoneSecondary || '').trim();
        if (val) href = toTelHref(val);
        break;
      }
      case 'facebook':
        href = (settings.socials?.facebook || '').trim();
        break;
      case 'instagram':
        href = (settings.socials?.instagram || '').trim();
        break;
      case 'tiktok':
        href = (settings.socials?.tiktok || '').trim();
        break;
      case 'x':
        href = (settings.socials?.x || '').trim();
        break;
      case 'github':
        href = (settings.socials?.github || '').trim();
        break;
      case 'linkedin':
        href = (settings.socials?.linkedin || '').trim();
        break;
      case 'discord':
        href = (settings.socials?.discord || '').trim();
        break;
    }

    if (href) {
      return {
        key,
        label: CONTACT_METHOD_LABELS[key],
        href,
      };
    }
  }

  return null;
}

/**
 * Resolves live Supabase contact & social settings over the generalized
 * fallback values defined in `portfolio.config.ts`.
 */
export function resolvePersonalContact(
  settings?: ContactSettings | null
): ResolvedPersonalContact {
  const { personal } = portfolioConfig;

  const rawAboutBio = (settings?.aboutBio || '').trim();
  const aboutParagraphs = rawAboutBio
    ? rawAboutBio
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return {
    name: personal.name,
    location: personal.location,
    portfolioUrl: personal.portfolioUrl || '',
    titles:
      settings?.heroTitles && settings.heroTitles.length > 0
        ? settings.heroTitles
        : personal.titles,
    bio: pickValue(settings?.heroBio, personal.bio),
    aboutParagraphs,
    aboutLocation: pickValue(settings?.aboutLocation, personal.location),
    aboutAvailability: pickValue(
      settings?.aboutAvailability,
      'Available for Remote Opportunities'
    ),
    emailProfessional: pickValue(settings?.emailProfessional, personal.emailProfessional),
    emailPersonal: pickValue(settings?.emailPersonal, personal.emailPersonal),
    phonePrimary: pickValue(settings?.phonePrimary, personal.phonePrimary || ''),
    phoneSecondary: pickValue(settings?.phoneSecondary, personal.phoneSecondary || ''),
    socials: {
      linkedin: pickValue(settings?.socials?.linkedin, personal.socials.linkedin || ''),
      github: pickValue(settings?.socials?.github, personal.socials.github || ''),
      x: pickValue(settings?.socials?.x, personal.socials.x || ''),
      facebook: pickValue(settings?.socials?.facebook, personal.socials.facebook || ''),
      instagram: pickValue(settings?.socials?.instagram, personal.socials.instagram || ''),
      tiktok: pickValue(settings?.socials?.tiktok, personal.socials.tiktok || ''),
      discord: pickValue(settings?.socials?.discord, personal.socials.discord || ''),
    },
  };
}
