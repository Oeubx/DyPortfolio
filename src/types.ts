export const MAX_PINNED_EXPERIENCES = 3;

export type ResumePageMode = 'one-page' | 'auto';

export type ResumeDesignTemplate =
  | 'classic-bw'
  | 'navy-banner'
  | 'slate-editorial'
  | 'teal-minimal';

export type ResumeExportFormat = 'pdf' | 'docx';

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  isPinned?: boolean;
  bullets: string[];
  tags: string[];
  isActive: boolean;
}

export type ProjectOrigin = 'commissioned' | 'personal';

export type AppStatus = 'active' | 'inactive';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description?: string;
  iconUrl?: string;
  appStatus?: AppStatus;
  origin: ProjectOrigin;
  clientOrContext?: string;
  techStack: string[];
  bullets: string[];
  githubUrl?: string;
  liveUrl?: string;
  installUrl?: string;
  demoVideoUrl?: string;
  tags: string[];
  isActive: boolean;
}

export type ProficiencyTier = 'introductory' | 'sufficient' | 'proficient';

export type LanguageTrack = 'spoken' | 'tech';

export const PROFICIENCY_TIER_META: Record<
  ProficiencyTier,
  { label: string; level: 1 | 2 | 3; order: number }
> = {
  proficient: { label: 'Proficient', level: 3, order: 1 },
  sufficient: { label: 'Sufficient', level: 2, order: 2 },
  introductory: { label: 'Introductory', level: 1, order: 3 },
};

export interface LanguageItem {
  id: string;
  track: LanguageTrack;
  name: string;
  tier: ProficiencyTier;
  note?: string;
  tags: string[];
  isVisible: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  tier: ProficiencyTier;
  note?: string;
  tags: string[];
  isVisible: boolean;
}

export interface SkillCategory {
  category: string;
  items: string[];
  tags: string[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
  fileUrl?: string;
  tags: string[];
  isVisible: boolean;
}

export interface PersonalDetailItem {
  id: string;
  category: 'language' | 'hobby' | 'interest' | 'custom';
  label: string;
  proficiency?: string;
  isVisible: boolean;
}

export interface ContactSettings {
  emailProfessional?: string;
  emailPersonal?: string;
  phonePrimary?: string;
  phoneSecondary?: string;
  socials: {
    linkedin?: string;
    github?: string;
    x?: string;
    facebook?: string;
  };
}

export interface DownloadLogEntry {
  id?: string;
  userEmail?: string;
  userName?: string;
  downloadReason?: string;
  presetName: string;
  selectedItemCount?: number;
  consentLoggedIp: boolean;
  downloadedAt?: string;
}
