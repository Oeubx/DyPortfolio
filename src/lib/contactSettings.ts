import { portfolioConfig } from '../../portfolio.config';
import { ContactSettings } from '../types';

export interface ResolvedPersonalContact {
  name: string;
  location: string;
  portfolioUrl: string;
  titles: string[];
  bio: string;
  emailProfessional: string;
  emailPersonal: string;
  phonePrimary: string;
  phoneSecondary: string;
  socials: {
    linkedin: string;
    github: string;
    x: string;
    facebook: string;
  };
}

const pickValue = (value?: string | null, fallback = ''): string => {
  const trimmed = (value || '').trim();
  return trimmed.length > 0 ? trimmed : fallback;
};

/**
 * Resolves live Supabase contact & social settings over the generalized
 * fallback values defined in `portfolio.config.ts`.
 */
export function resolvePersonalContact(
  settings?: ContactSettings | null
): ResolvedPersonalContact {
  const { personal } = portfolioConfig;

  return {
    name: personal.name,
    location: personal.location,
    portfolioUrl: personal.portfolioUrl || '',
    titles:
      settings?.heroTitles && settings.heroTitles.length > 0
        ? settings.heroTitles
        : personal.titles,
    bio: pickValue(settings?.heroBio, personal.bio),
    emailProfessional: pickValue(settings?.emailProfessional, personal.emailProfessional),
    emailPersonal: pickValue(settings?.emailPersonal, personal.emailPersonal),
    phonePrimary: pickValue(settings?.phonePrimary, personal.phonePrimary || ''),
    phoneSecondary: pickValue(settings?.phoneSecondary, personal.phoneSecondary || ''),
    socials: {
      linkedin: pickValue(settings?.socials?.linkedin, personal.socials.linkedin || ''),
      github: pickValue(settings?.socials?.github, personal.socials.github || ''),
      x: pickValue(settings?.socials?.x, personal.socials.x || ''),
      facebook: pickValue(settings?.socials?.facebook, personal.socials.facebook || ''),
    },
  };
}
