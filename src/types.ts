export const MAX_PINNED_EXPERIENCES = 3;
export const MAX_PINNED_PROJECTS = 4;
export const MAX_MOST_ACTIVE_CONTACTS = 3;

export const CONTACT_METHOD_KEYS = [
  'emailProfessional',
  'emailPersonal',
  'phonePrimary',
  'phoneSecondary',
  'facebook',
  'instagram',
  'tiktok',
  'x',
  'github',
  'linkedin',
  'discord',
] as const;

export type ContactMethodKey = (typeof CONTACT_METHOD_KEYS)[number];

export const DEFAULT_PROJECT_TAGS = [
  'Web App',
  'Desktop App',
  'Website',
  'Mobile App',
  'Agent Skills',
  'API / Backend',
  'CLI / Tool',
] as const;

export const EMPLOYMENT_TYPE_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contractual',
  'On-call',
  'Freelance',
  'Internship',
  'OJT',
  'Volunteer',
] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPE_OPTIONS)[number];

export type ResumePageMode = 'one-page' | 'auto';

export type ResumeDesignTemplate =
  | 'classic-bw'
  | 'navy-banner'
  | 'slate-editorial'
  | 'teal-minimal';

export type ResumeExportFormat = 'pdf' | 'docx';

export type ResumeProjectsLayout = 'two-col' | 'hybrid' | 'one-col';

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location: string;
  employmentType?: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  isPinned?: boolean;
  bullets: string[];
  tags: string[];
  isActive: boolean;
}

export type EducationLevel = 'elementary' | 'jhs' | 'shs' | 'tertiary';

export const EDUCATION_LEVEL_META: Record<
  EducationLevel,
  { label: string; shortLabel: string; order: number; degreePlaceholder: string }
> = {
  tertiary: {
    label: 'Tertiary / College',
    shortLabel: 'Tertiary',
    order: 1,
    degreePlaceholder: 'e.g. BS in Computer Science',
  },
  shs: {
    label: 'Senior High School (SHS)',
    shortLabel: 'SHS',
    order: 2,
    degreePlaceholder: 'e.g. STEM Strand / ICT Strand',
  },
  jhs: {
    label: 'Junior High School (JHS)',
    shortLabel: 'JHS',
    order: 3,
    degreePlaceholder: 'e.g. Special Science / 2-Year ICT Strand',
  },
  elementary: {
    label: 'Elementary / Primary',
    shortLabel: 'Elementary',
    order: 4,
    degreePlaceholder: 'e.g. Primary Education',
  },
};

export interface EducationItem {
  id: string;
  level?: EducationLevel;
  institution: string;
  degree: string;
  location?: string;
  locationUrl?: string;
  schoolIconUrl?: string;
  startDate?: string;
  endDate?: string;
  bullets: string[];
  tags: string[];
  isActive: boolean;
}

export type ProjectOrigin = 'commissioned' | 'personal' | 'co_developer';

export type ProjectBuildMode = 'manual' | 'ai_assisted';

export const PROJECT_BUILD_MODE_META: Record<
  ProjectBuildMode,
  { label: string }
> = {
  manual: { label: 'Manual' },
  ai_assisted: { label: 'AI-Assisted' },
};

export type AboutSectionKey =
  | 'education'
  | 'skills'
  | 'languages'
  | 'certificates'
  | 'hobbies'
  | 'others';

export const ABOUT_SECTION_OPTIONS: Array<{
  key: AboutSectionKey;
  label: string;
}> = [
  { key: 'skills', label: 'Skills' },
  { key: 'education', label: 'Education' },
  { key: 'languages', label: 'Languages' },
  { key: 'certificates', label: 'Certificates' },
  { key: 'hobbies', label: 'Hobbies & Games' },
  { key: 'others', label: 'Others (Highlights & Orgs)' },
];

export type AppStatus = 'active' | 'inactive';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description?: string;
  iconUrl?: string;
  appStatus?: AppStatus;
  origin: ProjectOrigin;
  buildMode?: ProjectBuildMode;
  role?: string;
  clientOrContext?: string;
  techStack: string[];
  bullets: string[];
  githubUrl?: string;
  liveUrl?: string;
  installUrl?: string;
  demoVideoUrl?: string;
  tags: string[];
  isPinned?: boolean;
  isActive: boolean;
}

export type ProficiencyTier = 'introductory' | 'sufficient' | 'proficient';

export type LanguageTrack = 'spoken' | 'tech';

export const PROFICIENCY_TIER_META: Record<
  ProficiencyTier,
  { label: string; experienceLabel: string; level: 1 | 2 | 3; order: number }
> = {
  proficient: {
    label: 'Proficient',
    experienceLabel: 'At least 3+ years',
    level: 3,
    order: 1,
  },
  sufficient: {
    label: 'Sufficient',
    experienceLabel: 'More than one year',
    level: 2,
    order: 2,
  },
  introductory: {
    label: 'Introductory',
    experienceLabel: 'Almost a year',
    level: 1,
    order: 3,
  },
};

export interface LanguageItem {
  id: string;
  track: LanguageTrack;
  name: string;
  tier: ProficiencyTier;
  experienceDuration?: string;
  note?: string;
  tags: string[];
  isVisible: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  tier: ProficiencyTier;
  experienceDuration?: string;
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
  category: 'language' | 'hobby' | 'interest' | 'custom' | 'game';
  label: string;
  proficiency?: string;
  linkUrl?: string;
  gameRank?: string;
  gameId?: string;
  description?: string;
  isVisible: boolean;
}

export type LookingForOption = 'OJT' | 'INTERNSHIP' | 'WORK';

export const LOOKING_FOR_OPTIONS: LookingForOption[] = ['OJT', 'INTERNSHIP', 'WORK'];

export type CommissionStatusOption = 'OPEN' | 'LIMITED' | 'WAITLIST';

export const COMMISSION_STATUS_OPTIONS: Array<{
  value: CommissionStatusOption;
  label: string;
  headline: string;
}> = [
  { value: 'OPEN', label: 'Open', headline: 'OPEN FOR COMMISSIONS' },
  { value: 'LIMITED', label: 'Limited Slots', headline: 'COMMISSIONS: LIMITED SLOTS' },
  { value: 'WAITLIST', label: 'Waitlist', headline: 'COMMISSIONS: WAITLIST OPEN' },
];

export interface CommissionPricingTier {
  id: string;
  label: string;
  price: string;
  description?: string;
}

export const DEFAULT_COMMISSION_PRICING_TIERS: CommissionPricingTier[] = [
  {
    id: 'academic',
    label: 'Academic Level',
    price: '₱2,500+ (2.5k PHP)',
    description: 'Capstone prototypes, thesis systems, and academic software projects.',
  },
  {
    id: 'business',
    label: 'Business Level',
    price: '₱25,000+ (25k PHP)',
    description: 'Production business systems, dashboards, and scalable fullstack builds.',
  },
];

export interface ContactSettings {
  heroTitles?: string[];
  heroBio?: string;
  aboutBio?: string;
  aboutLocation?: string;
  aboutAvailability?: string;
  aboutPairedEnabled?: boolean;
  aboutPairedLeft?: AboutSectionKey;
  aboutPairedRight?: AboutSectionKey;
  aboutShowSkillNotes?: boolean;
  aboutShowEducationAddress?: boolean;
  aboutShowEducationBullets?: boolean;
  emailProfessional?: string;
  emailPersonal?: string;
  phonePrimary?: string;
  phoneSecondary?: string;
  socials: {
    linkedin?: string;
    github?: string;
    x?: string;
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    discord?: string;
  };
  mostActiveContacts?: ContactMethodKey[];
  lookingForEnabled?: boolean;
  lookingForStatus?: LookingForOption | null;
  lookingForNote?: string;
  lookingForContactUrl?: string;
  commissionsEnabled?: boolean;
  commissionsStatus?: CommissionStatusOption | null;
  commissionsNote?: string;
  commissionsContactUrl?: string;
  commissionPricingEnabled?: boolean;
  commissionPricingTitle?: string;
  commissionPricingNote?: string;
  commissionPricingContactUrl?: string;
  commissionPricingTiers?: CommissionPricingTier[];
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
