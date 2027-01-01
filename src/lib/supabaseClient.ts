import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { normalizeProjectTags } from './adminValidation';
import {
  ABOUT_SECTION_OPTIONS,
  AboutSectionKey,
  AppStatus,
  CertificateItem,
  CommissionPricingTier,
  CommissionStatusOption,
  CONTACT_METHOD_KEYS,
  ContactMethodKey,
  ContactSettings,
  DownloadLogEntry,
  EducationItem,
  EducationLevel,
  ExperienceItem,
  LanguageItem,
  LookingForOption,
  MAX_MOST_ACTIVE_CONTACTS,
  MAX_PINNED_EXPERIENCES,
  MAX_PINNED_PROJECTS,
  PersonalDetailItem,
  ProficiencyTier,
  ProjectBuildMode,
  ProjectItem,
  ProjectOrigin,
  SkillItem,
} from '../types';

export interface PortfolioSnapshot {
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  languages: LanguageItem[];
  skillItems: SkillItem[];
  certificates: CertificateItem[];
  personalDetails: PersonalDetailItem[];
  contactSettings: ContactSettings | null;
  avatarUrl: string | null;
}

const PORTFOLIO_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const PORTFOLIO_CACHE_VERSION = 'v1';

interface CachedPortfolioEnvelope {
  fetchedAt: number;
  snapshot: PortfolioSnapshot;
}

let memorySnapshotCache: CachedPortfolioEnvelope | null = null;

function getCacheStorageKey(): string {
  return `dyportfolio_snapshot_${PORTFOLIO_CACHE_VERSION}:${supabaseUrl || 'default'}`;
}

function readCachedSnapshot(): PortfolioSnapshot | null {
  const now = Date.now();
  if (memorySnapshotCache && now - memorySnapshotCache.fetchedAt < PORTFOLIO_CACHE_TTL_MS) {
    return memorySnapshotCache.snapshot;
  }
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(getCacheStorageKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPortfolioEnvelope;
    if (
      parsed &&
      typeof parsed.fetchedAt === 'number' &&
      parsed.snapshot &&
      now - parsed.fetchedAt < PORTFOLIO_CACHE_TTL_MS
    ) {
      memorySnapshotCache = parsed;
      return parsed.snapshot;
    }
  } catch {
    // Ignore storage read / parse failures (e.g. private browsing)
  }
  return null;
}

function writeCachedSnapshot(snapshot: PortfolioSnapshot): void {
  const envelope: CachedPortfolioEnvelope = {
    fetchedAt: Date.now(),
    snapshot,
  };
  memorySnapshotCache = envelope;
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(getCacheStorageKey(), JSON.stringify(envelope));
  } catch {
    // Ignore quota or storage unavailability
  }
}

function clearCachedSnapshot(): void {
  memorySnapshotCache = null;
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(getCacheStorageKey());
  } catch {
    // Ignore storage unavailability
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-project') &&
  !supabaseAnonKey.includes('your-anon')
);

export const supabase: SupabaseClient | null = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.'
    );
  }
  return supabase;
}

function requireAdminClient(): SupabaseClient {
  if (!__ADMIN_ENABLED__) {
    throw new Error('Admin operations are disabled in production.');
  }
  return requireSupabase();
}

function mapExperienceRow(item: Record<string, unknown>): ExperienceItem {
  return {
    id: String(item.id),
    title: String(item.title || ''),
    company: String(item.subtitle || ''),
    location: String(item.location || ''),
    employmentType: item.employment_type ? String(item.employment_type) : undefined,
    startDate: String(item.start_date || ''),
    endDate: String(item.end_date || ''),
    isCurrent: Boolean(item.is_current),
    isPinned: Boolean(item.is_pinned),
    bullets: Array.isArray(item.description) ? (item.description as string[]) : [],
    tags: Array.isArray(item.tags) ? (item.tags as string[]) : [],
    isActive: Boolean(item.is_active),
  };
}

function mapEducationRow(item: Record<string, unknown>): EducationItem {
  const tags = Array.isArray(item.tags) ? (item.tags as string[]) : [];
  const levelTag = tags.find((t) => t.startsWith('level:'));
  const rawLevel = levelTag ? levelTag.slice('level:'.length) : undefined;
  const level =
    rawLevel === 'elementary' ||
    rawLevel === 'jhs' ||
    rawLevel === 'shs' ||
    rawLevel === 'tertiary'
      ? (rawLevel as EducationLevel)
      : undefined;

  return {
    id: String(item.id),
    level,
    degree: String(item.title || ''),
    institution: String(item.subtitle || ''),
    location: item.location ? String(item.location) : undefined,
    locationUrl: item.location_url ? String(item.location_url) : undefined,
    schoolIconUrl: item.school_icon_url ? String(item.school_icon_url) : undefined,
    startDate: item.start_date ? String(item.start_date) : undefined,
    endDate: item.end_date ? String(item.end_date) : undefined,
    bullets: Array.isArray(item.description) ? (item.description as string[]) : [],
    tags,
    isActive: Boolean(item.is_active),
  };
}

function mapProjectRow(item: Record<string, unknown>): ProjectItem {
  const tags = normalizeProjectTags(Array.isArray(item.tags) ? (item.tags as string[]) : []);
  const techStack = normalizeProjectTags(
    Array.isArray(item.tech_stack) ? (item.tech_stack as string[]) : []
  );
  const rawOrigin = String(item.project_origin || 'personal');
  const origin: ProjectOrigin =
    rawOrigin === 'commissioned' || rawOrigin === 'co_developer' ? rawOrigin : 'personal';
  const rawBuildMode = String(item.build_mode || 'manual');
  const buildMode: ProjectBuildMode =
    rawBuildMode === 'ai_assisted' ? 'ai_assisted' : 'manual';

  return {
    id: String(item.id),
    title: String(item.title || ''),
    subtitle: String(item.subtitle || ''),
    description: item.app_description ? String(item.app_description) : undefined,
    iconUrl: item.app_icon_url ? String(item.app_icon_url) : undefined,
    appStatus: item.app_status === 'inactive' ? ('inactive' as AppStatus) : ('active' as AppStatus),
    origin,
    buildMode,
    role: item.project_role ? String(item.project_role) : undefined,
    clientOrContext: item.client_context ? String(item.client_context) : undefined,
    techStack,
    bullets: Array.isArray(item.description) ? (item.description as string[]) : [],
    githubUrl: item.github_url ? String(item.github_url) : undefined,
    liveUrl: item.live_url ? String(item.live_url) : undefined,
    installUrl: item.install_url ? String(item.install_url) : undefined,
    demoVideoUrl: item.demo_video_url ? String(item.demo_video_url) : undefined,
    tags,
    isPinned: Boolean(item.is_pinned),
    isActive: Boolean(item.is_active),
  };
}

function mapContactSettingsRow(row: Record<string, unknown>): ContactSettings {
  const clean = (v: unknown): string | undefined => {
    if (typeof v !== 'string') return undefined;
    const trimmed = v.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  };

  const rawLookingFor = clean(row.looking_for_status);
  const lookingForStatus: LookingForOption | null =
    rawLookingFor === 'OJT' || rawLookingFor === 'INTERNSHIP' || rawLookingFor === 'WORK'
      ? rawLookingFor
      : null;

  const rawCommissions = clean(row.commissions_status);
  const commissionsStatus: CommissionStatusOption | null =
    rawCommissions === 'OPEN' || rawCommissions === 'LIMITED' || rawCommissions === 'WAITLIST'
      ? rawCommissions
      : null;

  const rawTitles = Array.isArray(row.hero_titles)
    ? (row.hero_titles as unknown[])
        .map((t) => (typeof t === 'string' ? t.trim() : ''))
        .filter(Boolean)
    : [];

  const rawPricingTiers: CommissionPricingTier[] = Array.isArray(row.commission_pricing_tiers)
    ? (row.commission_pricing_tiers as unknown[])
        .map((entry, idx) => {
          if (!entry || typeof entry !== 'object') return null;
          const obj = entry as Record<string, unknown>;
          const label = clean(obj.label);
          const price = clean(obj.price);
          if (!label || !price) return null;
          return {
            id: clean(obj.id) || `tier-${idx + 1}`,
            label,
            price,
            description: clean(obj.description),
          } as CommissionPricingTier;
        })
        .filter((t): t is CommissionPricingTier => t !== null)
    : [];

  const validContactKeySet = new Set<string>(CONTACT_METHOD_KEYS);
  const rawMostActive: ContactMethodKey[] = Array.isArray(row.most_active_contacts)
    ? Array.from(
        new Set(
          (row.most_active_contacts as unknown[])
            .map((v) => (typeof v === 'string' ? v.trim() : ''))
            .filter((v): v is ContactMethodKey => validContactKeySet.has(v))
        )
      ).slice(0, MAX_MOST_ACTIVE_CONTACTS)
    : [];

  const validAboutSectionSet = new Set<string>(ABOUT_SECTION_OPTIONS.map((o) => o.key));
  const parseAboutSection = (val: unknown, fallback: AboutSectionKey): AboutSectionKey => {
    const cleaned = clean(val);
    return cleaned && validAboutSectionSet.has(cleaned) ? (cleaned as AboutSectionKey) : fallback;
  };
  const aboutPairedLeft = parseAboutSection(row.about_paired_left, 'skills');
  const rawRight = parseAboutSection(row.about_paired_right, 'education');
  const aboutPairedRight: AboutSectionKey =
    rawRight === aboutPairedLeft
      ? aboutPairedLeft === 'education'
        ? 'skills'
        : 'education'
      : rawRight;

  return {
    heroTitles: rawTitles.length > 0 ? rawTitles : undefined,
    heroBio: clean(row.hero_bio),
    aboutBio: clean(row.about_bio),
    aboutLocation: clean(row.about_location),
    aboutAvailability: clean(row.about_availability),
    aboutPairedEnabled:
      typeof row.about_paired_enabled === 'boolean' ? row.about_paired_enabled : true,
    aboutPairedLeft,
    aboutPairedRight,
    aboutShowSkillNotes:
      typeof row.about_show_skill_notes === 'boolean' ? row.about_show_skill_notes : true,
    aboutShowEducationAddress:
      typeof row.about_show_education_address === 'boolean'
        ? row.about_show_education_address
        : true,
    aboutShowEducationBullets:
      typeof row.about_show_education_bullets === 'boolean'
        ? row.about_show_education_bullets
        : true,
    emailProfessional: clean(row.email_professional),
    emailPersonal: clean(row.email_personal),
    phonePrimary: clean(row.phone_primary),
    phoneSecondary: clean(row.phone_secondary),
    socials: {
      linkedin: clean(row.social_linkedin),
      github: clean(row.social_github),
      x: clean(row.social_x),
      facebook: clean(row.social_facebook),
      instagram: clean(row.social_instagram),
      tiktok: clean(row.social_tiktok),
      discord: clean(row.social_discord),
    },
    mostActiveContacts: rawMostActive.length > 0 ? rawMostActive : undefined,
    lookingForEnabled: Boolean(row.looking_for_enabled),
    lookingForStatus,
    lookingForNote: clean(row.looking_for_note),
    lookingForContactUrl: clean(row.looking_for_contact_url),
    commissionsEnabled: Boolean(row.commissions_enabled),
    commissionsStatus,
    commissionsNote: clean(row.commissions_note),
    commissionsContactUrl: clean(row.commissions_contact_url),
    commissionPricingEnabled: Boolean(row.commission_pricing_enabled),
    commissionPricingTitle: clean(row.commission_pricing_title),
    commissionPricingNote: clean(row.commission_pricing_note),
    commissionPricingContactUrl: clean(row.commission_pricing_contact_url),
    commissionPricingTiers: rawPricingTiers.length > 0 ? rawPricingTiers : undefined,
  };
}

export const dataService = {
  invalidatePortfolioCache(): void {
    clearCachedSnapshot();
  },

  getLastSyncedAt(): number | null {
    if (memorySnapshotCache?.fetchedAt) {
      return memorySnapshotCache.fetchedAt;
    }
    if (typeof window === 'undefined' || !window.localStorage) return null;
    try {
      const raw = window.localStorage.getItem(getCacheStorageKey());
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<CachedPortfolioEnvelope>;
      return typeof parsed.fetchedAt === 'number' ? parsed.fetchedAt : null;
    } catch {
      return null;
    }
  },

  async getPortfolioSnapshot(options?: { forceRefresh?: boolean }): Promise<PortfolioSnapshot> {
    if (!options?.forceRefresh) {
      const cached = readCachedSnapshot();
      if (cached) {
        return cached;
      }
    }

    const [resumeData, languages, skillItems, certificates, personalDetails, contactSettings, avatarUrl] =
      await Promise.all([
        this.getResumeItems(),
        this.getLanguages(),
        this.getSkillItems(),
        this.getCertificates(),
        this.getPersonalDetails(),
        this.getContactSettings(),
        this.getProfileAvatarUrl(),
      ]);

    const snapshot: PortfolioSnapshot = {
      experiences: resumeData.experiences,
      projects: resumeData.projects,
      education: resumeData.education,
      languages,
      skillItems,
      certificates,
      personalDetails,
      contactSettings,
      avatarUrl,
    };

    writeCachedSnapshot(snapshot);
    return snapshot;
  },
  async getContactSettings(): Promise<ContactSettings | null> {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from('contact_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();

      if (error || !data) {
        return null;
      }

      return mapContactSettingsRow(data as Record<string, unknown>);
    } catch {
      return null;
    }
  },

  async upsertContactSettings(settings: ContactSettings): Promise<ContactSettings> {
    const client = requireAdminClient();
    const clean = (v?: string): string | null => {
      const trimmed = (v || '').trim();
      return trimmed.length > 0 ? trimmed : null;
    };

    const cleanedTitles = (settings.heroTitles || [])
      .map((t) => t.trim())
      .filter(Boolean);

    const cleanedTiers = (settings.commissionPricingTiers || [])
      .map((tier, idx) => ({
        id: (tier.id || `tier-${idx + 1}`).trim(),
        label: tier.label.trim(),
        price: tier.price.trim(),
        description: clean(tier.description) || undefined,
      }))
      .filter((t) => t.label.length > 0 && t.price.length > 0);

    const validContactKeySet = new Set<string>(CONTACT_METHOD_KEYS);
    const cleanedMostActive = Array.from(
      new Set(
        (settings.mostActiveContacts || []).filter((k): k is ContactMethodKey =>
          validContactKeySet.has(k)
        )
      )
    ).slice(0, MAX_MOST_ACTIVE_CONTACTS);

    const { data, error } = await client
      .from('contact_settings')
      .upsert(
        {
          id: 'default',
          hero_titles: cleanedTitles.length > 0 ? cleanedTitles : null,
          hero_bio: clean(settings.heroBio),
          about_bio: clean(settings.aboutBio),
          about_location: clean(settings.aboutLocation),
          about_availability: clean(settings.aboutAvailability),
          about_paired_enabled:
            settings.aboutPairedEnabled !== undefined ? Boolean(settings.aboutPairedEnabled) : true,
          about_paired_left: settings.aboutPairedLeft || 'skills',
          about_paired_right: settings.aboutPairedRight || 'education',
          about_show_skill_notes:
            settings.aboutShowSkillNotes !== undefined ? Boolean(settings.aboutShowSkillNotes) : true,
          about_show_education_address:
            settings.aboutShowEducationAddress !== undefined
              ? Boolean(settings.aboutShowEducationAddress)
              : true,
          about_show_education_bullets:
            settings.aboutShowEducationBullets !== undefined
              ? Boolean(settings.aboutShowEducationBullets)
              : true,
          email_professional: clean(settings.emailProfessional),
          email_personal: clean(settings.emailPersonal),
          phone_primary: clean(settings.phonePrimary),
          phone_secondary: clean(settings.phoneSecondary),
          social_linkedin: clean(settings.socials.linkedin),
          social_github: clean(settings.socials.github),
          social_x: clean(settings.socials.x),
          social_facebook: clean(settings.socials.facebook),
          social_instagram: clean(settings.socials.instagram),
          social_tiktok: clean(settings.socials.tiktok),
          social_discord: clean(settings.socials.discord),
          most_active_contacts: cleanedMostActive,
          looking_for_enabled: Boolean(settings.lookingForEnabled),
          looking_for_status: settings.lookingForStatus || null,
          looking_for_note: clean(settings.lookingForNote),
          looking_for_contact_url: clean(settings.lookingForContactUrl),
          commissions_enabled: Boolean(settings.commissionsEnabled),
          commissions_status: settings.commissionsStatus || null,
          commissions_note: clean(settings.commissionsNote),
          commissions_contact_url: clean(settings.commissionsContactUrl),
          commission_pricing_enabled: Boolean(settings.commissionPricingEnabled),
          commission_pricing_title: clean(settings.commissionPricingTitle),
          commission_pricing_note: clean(settings.commissionPricingNote),
          commission_pricing_contact_url: clean(settings.commissionPricingContactUrl),
          commission_pricing_tiers: cleanedTiers.length > 0 ? cleanedTiers : null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (error) {
      throw new Error(`Failed to save contact settings: ${error.message}`);
    }

    clearCachedSnapshot();
    return mapContactSettingsRow(data as Record<string, unknown>);
  },

  async getProfileAvatarUrl(): Promise<string | null> {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase.rpc('get_public_avatar_url');
      if (error || typeof data !== 'string') {
        return null;
      }
      const trimmed = data.trim();
      return trimmed.length > 0 ? trimmed : null;
    } catch {
      return null;
    }
  },

  async uploadProfileAvatar(file: File): Promise<string> {
    const client = requireAdminClient();
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData.user) {
      throw new Error('You must be signed in as admin to update your profile avatar.');
    }

    const fileExt = file.name.split('.').pop() || 'png';
    const filePath = `avatar-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await client.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      throw new Error(`Avatar upload failed: ${uploadError.message}`);
    }

    const { data: publicData } = client.storage
      .from('avatars')
      .getPublicUrl(filePath);

    const avatarUrl = publicData.publicUrl;

    const { error: updateErr } = await client
      .from('profiles')
      .update({ avatar_url: avatarUrl })
      .eq('id', userData.user.id);

    if (updateErr) {
      throw new Error(`Failed to save avatar URL to profile: ${updateErr.message}`);
    }

    clearCachedSnapshot();
    return avatarUrl;
  },

  async uploadSchoolIcon(file: File): Promise<string> {
    const client = requireAdminClient();
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData.user) {
      throw new Error('You must be signed in as admin to upload a school icon.');
    }

    const fileExt = file.name.split('.').pop() || 'png';
    const filePath = `school-icons/school-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await client.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      throw new Error(`School icon upload failed: ${uploadError.message}`);
    }

    const { data: publicData } = client.storage
      .from('avatars')
      .getPublicUrl(filePath);

    return publicData.publicUrl;
  },

  async clearProfileAvatar(): Promise<void> {
    const client = requireAdminClient();
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr || !userData.user) {
      throw new Error('You must be signed in as admin to reset your profile avatar.');
    }

    const { error: updateErr } = await client
      .from('profiles')
      .update({ avatar_url: null })
      .eq('id', userData.user.id);

    if (updateErr) {
      throw new Error(`Failed to reset avatar URL: ${updateErr.message}`);
    }

    clearCachedSnapshot();
  },

  async reorderTableItems(
    table: 'resume_items' | 'certificates' | 'languages' | 'skills' | 'personal_details',
    orderedIds: string[]
  ): Promise<void> {
    const client = requireAdminClient();
    await Promise.all(
      orderedIds.map((id, index) =>
        client
          .from(table)
          .update({ display_order: index })
          .eq('id', id)
      )
    );
    clearCachedSnapshot();
  },

  async getResumeItems(): Promise<{
    experiences: ExperienceItem[];
    projects: ProjectItem[];
    education: EducationItem[];
  }> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('resume_items')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      throw new Error(`Failed to load resume items: ${error.message}`);
    }

    const rows = (data ?? []) as Record<string, unknown>[];
    const experiences = rows
      .filter((item) => item.category === 'experience')
      .map(mapExperienceRow)
      .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

    const projects = rows
      .filter((item) => item.category === 'project')
      .map(mapProjectRow)
      .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

    const education = rows
      .filter((item) => item.category === 'education')
      .map(mapEducationRow);

    return { experiences, projects, education };
  },

  async getAllResumeItemsAdmin(): Promise<{
    experiences: ExperienceItem[];
    projects: ProjectItem[];
    education: EducationItem[];
  }> {
    const client = requireAdminClient();
    const { data, error } = await client
      .from('resume_items')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      throw new Error(`Failed to load admin resume items: ${error.message}`);
    }

    const rows = (data ?? []) as Record<string, unknown>[];
    const experiences = rows
      .filter((item) => item.category === 'experience')
      .map(mapExperienceRow)
      .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

    const projects = rows
      .filter((item) => item.category === 'project')
      .map(mapProjectRow)
      .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

    const education = rows
      .filter((item) => item.category === 'education')
      .map(mapEducationRow);

    return { experiences, projects, education };
  },

  // --- EDUCATION CRUD ---
  async addEducation(edu: Omit<EducationItem, 'id'>): Promise<EducationItem> {
    const client = requireAdminClient();
    const baseTags = edu.tags.filter((t) => !t.startsWith('level:'));
    const mergedTags = edu.level ? [`level:${edu.level}`, ...baseTags] : baseTags;

    const { data, error } = await client
      .from('resume_items')
      .insert({
        category: 'education',
        title: edu.degree,
        subtitle: edu.institution,
        location: edu.location || null,
        location_url: edu.locationUrl || null,
        school_icon_url: edu.schoolIconUrl || null,
        start_date: edu.startDate || null,
        end_date: edu.endDate || null,
        description: edu.bullets,
        tags: mergedTags,
        is_active: edu.isActive,
      })
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();
    return mapEducationRow(data as Record<string, unknown>);
  },

  async updateEducation(
    id: string,
    edu: Partial<Omit<EducationItem, 'id'>>
  ): Promise<EducationItem> {
    const client = requireAdminClient();
    const patch: Record<string, unknown> = {};
    if (edu.degree !== undefined) patch.title = edu.degree;
    if (edu.institution !== undefined) patch.subtitle = edu.institution;
    if (edu.location !== undefined) patch.location = edu.location || null;
    if (edu.locationUrl !== undefined) patch.location_url = edu.locationUrl || null;
    if (edu.schoolIconUrl !== undefined) patch.school_icon_url = edu.schoolIconUrl || null;
    if (edu.startDate !== undefined) patch.start_date = edu.startDate || null;
    if (edu.endDate !== undefined) patch.end_date = edu.endDate || null;
    if (edu.bullets !== undefined) patch.description = edu.bullets;
    if (edu.isActive !== undefined) patch.is_active = edu.isActive;
    if (edu.tags !== undefined || edu.level !== undefined) {
      const baseTags = (edu.tags || []).filter((t) => !t.startsWith('level:'));
      patch.tags = edu.level ? [`level:${edu.level}`, ...baseTags] : baseTags;
    }

    const { data, error } = await client
      .from('resume_items')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();
    return mapEducationRow(data as Record<string, unknown>);
  },

  async toggleEducationVisibility(id: string, isActive: boolean): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client
      .from('resume_items')
      .update({ is_active: isActive })
      .eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  async deleteEducation(id: string): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('resume_items').delete().eq('id', id);
    if (error) throw error;
    clearCachedSnapshot();
    return true;
  },

  // --- PROJECTS CRUD ---
  async addProject(project: Omit<ProjectItem, 'id'>): Promise<ProjectItem> {
    const client = requireAdminClient();
    const { data, error } = await client
      .from('resume_items')
      .insert({
        category: 'project',
        title: project.title,
        subtitle: project.subtitle || null,
        app_description: project.description || null,
        app_icon_url: project.iconUrl || null,
        app_status: project.appStatus || 'active',
        project_origin: project.origin || 'personal',
        build_mode: project.buildMode || 'manual',
        project_role: project.role || null,
        client_context: project.clientOrContext || null,
        tech_stack: project.techStack,
        description: project.bullets,
        github_url: project.githubUrl || null,
        live_url: project.liveUrl || null,
        install_url: project.installUrl || null,
        demo_video_url: project.demoVideoUrl || null,
        tags: project.tags,
        is_pinned: Boolean(project.isPinned),
        is_active: project.isActive,
      })
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();
    return mapProjectRow(data as Record<string, unknown>);
  },

  async updateProject(id: string, project: Partial<Omit<ProjectItem, 'id'>>): Promise<ProjectItem> {
    const client = requireAdminClient();
    const patch: Record<string, unknown> = {};
    if (project.title !== undefined) patch.title = project.title;
    if (project.subtitle !== undefined) patch.subtitle = project.subtitle || null;
    if (project.description !== undefined) patch.app_description = project.description || null;
    if (project.iconUrl !== undefined) patch.app_icon_url = project.iconUrl || null;
    if (project.appStatus !== undefined) patch.app_status = project.appStatus;
    if (project.origin !== undefined) patch.project_origin = project.origin;
    if (project.buildMode !== undefined) patch.build_mode = project.buildMode;
    if (project.role !== undefined) patch.project_role = project.role || null;
    if (project.clientOrContext !== undefined) patch.client_context = project.clientOrContext || null;
    if (project.techStack !== undefined) patch.tech_stack = project.techStack;
    if (project.bullets !== undefined) patch.description = project.bullets;
    if (project.githubUrl !== undefined) patch.github_url = project.githubUrl || null;
    if (project.liveUrl !== undefined) patch.live_url = project.liveUrl || null;
    if (project.installUrl !== undefined) patch.install_url = project.installUrl || null;
    if (project.demoVideoUrl !== undefined) patch.demo_video_url = project.demoVideoUrl || null;
    if (project.tags !== undefined) patch.tags = project.tags;
    if (project.isPinned !== undefined) patch.is_pinned = project.isPinned;
    if (project.isActive !== undefined) patch.is_active = project.isActive;

    const { data, error } = await client
      .from('resume_items')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();
    return mapProjectRow(data as Record<string, unknown>);
  },

  async deleteProject(id: string): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('resume_items').delete().eq('id', id);
    if (error) throw error;
    clearCachedSnapshot();
    return true;
  },

  async toggleProjectPin(id: string, nextPinned: boolean): Promise<{ ok: boolean; reason?: string }> {
    const client = requireAdminClient();

    try {
      if (nextPinned) {
        const { count, error: countError } = await client
          .from('resume_items')
          .select('id', { count: 'exact', head: true })
          .eq('category', 'project')
          .eq('is_pinned', true)
          .neq('id', id);

        if (countError) {
          return { ok: false, reason: countError.message };
        }
        if ((count ?? 0) >= MAX_PINNED_PROJECTS) {
          return {
            ok: false,
            reason: `Maximum of ${MAX_PINNED_PROJECTS} pinned projects reached. Unpin a project first.`,
          };
        }
      }

      const { error } = await client
        .from('resume_items')
        .update({ is_pinned: nextPinned })
        .eq('id', id);

      if (error) {
        return { ok: false, reason: error.message };
      }
      clearCachedSnapshot();
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        reason: err instanceof Error ? err.message : 'Failed to update pinned project.',
      };
    }
  },

  // --- EXPERIENCES CRUD ---
  async addExperience(exp: Omit<ExperienceItem, 'id'>): Promise<ExperienceItem> {
    const client = requireAdminClient();
    const { data, error } = await client
      .from('resume_items')
      .insert({
        category: 'experience',
        title: exp.title,
        subtitle: exp.company || null,
        location: exp.location || null,
        employment_type: exp.employmentType || null,
        start_date: exp.startDate || null,
        end_date: exp.endDate || null,
        is_current: exp.isCurrent,
        is_pinned: Boolean(exp.isPinned),
        description: exp.bullets,
        tags: exp.tags,
        is_active: exp.isActive,
      })
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();
    return mapExperienceRow(data as Record<string, unknown>);
  },

  async updateExperience(id: string, exp: Partial<Omit<ExperienceItem, 'id'>>): Promise<ExperienceItem> {
    const client = requireAdminClient();
    const patch: Record<string, unknown> = {};
    if (exp.title !== undefined) patch.title = exp.title;
    if (exp.company !== undefined) patch.subtitle = exp.company || null;
    if (exp.location !== undefined) patch.location = exp.location || null;
    if (exp.employmentType !== undefined) patch.employment_type = exp.employmentType || null;
    if (exp.startDate !== undefined) patch.start_date = exp.startDate || null;
    if (exp.endDate !== undefined) patch.end_date = exp.endDate || null;
    if (exp.isCurrent !== undefined) patch.is_current = exp.isCurrent;
    if (exp.isPinned !== undefined) patch.is_pinned = exp.isPinned;
    if (exp.bullets !== undefined) patch.description = exp.bullets;
    if (exp.tags !== undefined) patch.tags = exp.tags;
    if (exp.isActive !== undefined) patch.is_active = exp.isActive;

    const { data, error } = await client
      .from('resume_items')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();
    return mapExperienceRow(data as Record<string, unknown>);
  },

  async deleteExperience(id: string): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('resume_items').delete().eq('id', id);
    if (error) throw error;
    clearCachedSnapshot();
    return true;
  },

  async toggleExperiencePin(id: string, nextPinned: boolean): Promise<{ ok: boolean; reason?: string }> {
    const client = requireAdminClient();

    try {
      if (nextPinned) {
        const { count, error: countError } = await client
          .from('resume_items')
          .select('id', { count: 'exact', head: true })
          .eq('category', 'experience')
          .eq('is_pinned', true)
          .neq('id', id);

        if (countError) {
          return { ok: false, reason: countError.message };
        }
        if ((count ?? 0) >= MAX_PINNED_EXPERIENCES) {
          return {
            ok: false,
            reason: `Maximum of ${MAX_PINNED_EXPERIENCES} pinned experiences reached. Unpin an item first.`,
          };
        }
      }

      const { error } = await client
        .from('resume_items')
        .update({ is_pinned: nextPinned })
        .eq('id', id);

      if (error) {
        return { ok: false, reason: error.message };
      }
      clearCachedSnapshot();
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        reason: err instanceof Error ? err.message : 'Failed to update pinned experience.',
      };
    }
  },

  // --- LANGUAGES CRUD ---
  async getLanguages(): Promise<LanguageItem[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('languages')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      throw new Error(`Failed to load languages: ${error.message}`);
    }

    return (data ?? []).map((item) => ({
      id: item.id,
      track: item.track,
      name: item.name,
      tier: item.tier as ProficiencyTier,
      experienceDuration: item.experience_duration || undefined,
      note: item.note || undefined,
      tags: item.tags || [],
      isVisible: item.is_visible,
    }));
  },

  async addLanguage(lang: Omit<LanguageItem, 'id'>): Promise<LanguageItem> {
    const client = requireAdminClient();
    const { data, error } = await client
      .from('languages')
      .insert({
        track: lang.track,
        name: lang.name,
        tier: lang.tier,
        experience_duration: lang.experienceDuration || null,
        note: lang.note || null,
        tags: lang.tags,
        is_visible: lang.isVisible,
      })
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();

    return {
      id: data.id,
      track: data.track,
      name: data.name,
      tier: data.tier as ProficiencyTier,
      experienceDuration: data.experience_duration || undefined,
      note: data.note || undefined,
      tags: data.tags || [],
      isVisible: data.is_visible,
    };
  },

  async updateLanguage(id: string, lang: Partial<Omit<LanguageItem, 'id'>>): Promise<boolean> {
    const client = requireAdminClient();
    const patch: Record<string, unknown> = {};
    if (lang.track !== undefined) patch.track = lang.track;
    if (lang.name !== undefined) patch.name = lang.name;
    if (lang.tier !== undefined) patch.tier = lang.tier;
    if (lang.experienceDuration !== undefined) patch.experience_duration = lang.experienceDuration || null;
    if (lang.note !== undefined) patch.note = lang.note || null;
    if (lang.tags !== undefined) patch.tags = lang.tags;
    if (lang.isVisible !== undefined) patch.is_visible = lang.isVisible;

    const { error } = await client.from('languages').update(patch).eq('id', id);
    if (error) throw error;
    clearCachedSnapshot();
    return true;
  },

  async updateLanguageTier(id: string, tier: ProficiencyTier): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('languages').update({ tier }).eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  async toggleLanguageVisibility(id: string, isVisible: boolean): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('languages').update({ is_visible: isVisible }).eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  async deleteLanguage(id: string): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('languages').delete().eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  // --- SKILLS CRUD ---
  async getSkillItems(): Promise<SkillItem[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      throw new Error(`Failed to load skills: ${error.message}`);
    }

    return (data ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      tier: item.tier as ProficiencyTier,
      experienceDuration: item.experience_duration || undefined,
      note: item.note || undefined,
      tags: item.tags || [],
      isVisible: item.is_visible,
    }));
  },

  async addSkillItem(skill: Omit<SkillItem, 'id'>): Promise<SkillItem> {
    const client = requireAdminClient();
    const { data, error } = await client
      .from('skills')
      .insert({
        name: skill.name,
        category: skill.category,
        tier: skill.tier,
        experience_duration: skill.experienceDuration || null,
        note: skill.note || null,
        tags: skill.tags,
        is_visible: skill.isVisible,
      })
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();

    return {
      id: data.id,
      name: data.name,
      category: data.category,
      tier: data.tier as ProficiencyTier,
      experienceDuration: data.experience_duration || undefined,
      note: data.note || undefined,
      tags: data.tags || [],
      isVisible: data.is_visible,
    };
  },

  async updateSkillItem(id: string, skill: Partial<Omit<SkillItem, 'id'>>): Promise<boolean> {
    const client = requireAdminClient();
    const patch: Record<string, unknown> = {};
    if (skill.name !== undefined) patch.name = skill.name;
    if (skill.category !== undefined) patch.category = skill.category;
    if (skill.tier !== undefined) patch.tier = skill.tier;
    if (skill.experienceDuration !== undefined) patch.experience_duration = skill.experienceDuration || null;
    if (skill.note !== undefined) patch.note = skill.note || null;
    if (skill.tags !== undefined) patch.tags = skill.tags;
    if (skill.isVisible !== undefined) patch.is_visible = skill.isVisible;

    const { error } = await client.from('skills').update(patch).eq('id', id);
    if (error) throw error;
    clearCachedSnapshot();
    return true;
  },

  async updateSkillItemTier(id: string, tier: ProficiencyTier): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('skills').update({ tier }).eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  async toggleSkillItemVisibility(id: string, isVisible: boolean): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('skills').update({ is_visible: isVisible }).eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  async deleteSkillItem(id: string): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('skills').delete().eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  // --- CERTIFICATES CRUD ---
  async getCertificates(): Promise<CertificateItem[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('certificates')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      throw new Error(`Failed to load certificates: ${error.message}`);
    }

    return (data ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      issuer: item.issuer,
      issueDate: item.issue_date,
      credentialUrl: item.credential_url,
      fileUrl: item.file_url,
      tags: item.tags || [],
      isVisible: item.is_visible,
    }));
  },

  async addCertificate(cert: Omit<CertificateItem, 'id'>, file?: File): Promise<CertificateItem> {
    const client = requireAdminClient();
    let fileUrl = cert.fileUrl || '';

    if (file) {
      const fileExt = file.name.split('.').pop();
      const filePath = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { error: uploadError } = await client.storage
        .from('certificates')
        .upload(filePath, file);

      if (uploadError) {
        throw new Error(`Certificate upload failed: ${uploadError.message}`);
      }

      const { data: publicData } = client.storage
        .from('certificates')
        .getPublicUrl(filePath);
      fileUrl = publicData.publicUrl;
    }

    const { data, error } = await client
      .from('certificates')
      .insert({
        title: cert.title,
        issuer: cert.issuer,
        issue_date: cert.issueDate,
        credential_url: cert.credentialUrl || null,
        file_url: fileUrl || null,
        tags: cert.tags,
        is_visible: cert.isVisible,
      })
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();

    return {
      id: data.id,
      title: data.title,
      issuer: data.issuer,
      issueDate: data.issue_date,
      credentialUrl: data.credential_url,
      fileUrl: data.file_url,
      tags: data.tags || [],
      isVisible: data.is_visible,
    };
  },

  async updateCertificate(
    id: string,
    cert: Partial<Omit<CertificateItem, 'id'>>,
    file?: File
  ): Promise<boolean> {
    const client = requireAdminClient();
    const patch: Record<string, unknown> = {};
    if (cert.title !== undefined) patch.title = cert.title;
    if (cert.issuer !== undefined) patch.issuer = cert.issuer;
    if (cert.issueDate !== undefined) patch.issue_date = cert.issueDate;
    if (cert.credentialUrl !== undefined) patch.credential_url = cert.credentialUrl || null;
    if (cert.fileUrl !== undefined) patch.file_url = cert.fileUrl || null;
    if (cert.tags !== undefined) patch.tags = cert.tags;
    if (cert.isVisible !== undefined) patch.is_visible = cert.isVisible;

    if (file) {
      const fileExt = file.name.split('.').pop();
      const filePath = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { error: uploadError } = await client.storage
        .from('certificates')
        .upload(filePath, file);

      if (uploadError) {
        throw new Error(`Certificate upload failed: ${uploadError.message}`);
      }

      const { data: publicData } = client.storage
        .from('certificates')
        .getPublicUrl(filePath);
      patch.file_url = publicData.publicUrl;
    }

    const { error } = await client.from('certificates').update(patch).eq('id', id);
    if (error) throw error;
    clearCachedSnapshot();
    return true;
  },

  async toggleCertificateVisibility(id: string, isVisible: boolean): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('certificates').update({ is_visible: isVisible }).eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  async deleteCertificate(id: string): Promise<boolean> {
    const client = requireAdminClient();

    const { data: existing } = await client
      .from('certificates')
      .select('file_url')
      .eq('id', id)
      .maybeSingle();

    const { error } = await client.from('certificates').delete().eq('id', id);
    if (error) return false;

    const fileUrl = existing?.file_url as string | null | undefined;
    if (fileUrl) {
      const marker = '/storage/v1/object/public/certificates/';
      const idx = fileUrl.indexOf(marker);
      if (idx !== -1) {
        const storagePath = decodeURIComponent(fileUrl.slice(idx + marker.length).split('?')[0]);
        if (storagePath) {
          await client.storage.from('certificates').remove([storagePath]);
        }
      }
    }

    clearCachedSnapshot();
    return true;
  },

  // --- PERSONAL DETAILS CRUD ---
  async getPersonalDetails(): Promise<PersonalDetailItem[]> {
    const client = requireSupabase();
    const { data, error } = await client
      .from('personal_details')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      throw new Error(`Failed to load personal details: ${error.message}`);
    }

    return (data ?? []).map((item) => ({
      id: item.id,
      category: item.category,
      label: item.label,
      proficiency: item.proficiency,
      linkUrl: item.link_url || undefined,
      gameRank: item.game_rank || undefined,
      gameId: item.game_id || undefined,
      description: item.description || undefined,
      isVisible: item.is_visible,
    }));
  },

  async addPersonalDetail(detail: Omit<PersonalDetailItem, 'id'>): Promise<PersonalDetailItem> {
    const client = requireAdminClient();
    const { data, error } = await client
      .from('personal_details')
      .insert({
        category: detail.category,
        label: detail.label,
        proficiency: detail.proficiency || null,
        link_url: detail.linkUrl || null,
        game_rank: detail.gameRank || null,
        game_id: detail.gameId || null,
        description: detail.description || null,
        is_visible: detail.isVisible,
      })
      .select('*')
      .single();

    if (error) throw error;
    clearCachedSnapshot();

    return {
      id: data.id,
      category: data.category,
      label: data.label,
      proficiency: data.proficiency,
      linkUrl: data.link_url || undefined,
      gameRank: data.game_rank || undefined,
      gameId: data.game_id || undefined,
      description: data.description || undefined,
      isVisible: data.is_visible,
    };
  },

  async updatePersonalDetail(id: string, detail: Partial<Omit<PersonalDetailItem, 'id'>>): Promise<boolean> {
    const client = requireAdminClient();
    const patch: Record<string, unknown> = {};
    if (detail.category !== undefined) patch.category = detail.category;
    if (detail.label !== undefined) patch.label = detail.label;
    if (detail.proficiency !== undefined) patch.proficiency = detail.proficiency || null;
    if (detail.linkUrl !== undefined) patch.link_url = detail.linkUrl || null;
    if (detail.gameRank !== undefined) patch.game_rank = detail.gameRank || null;
    if (detail.gameId !== undefined) patch.game_id = detail.gameId || null;
    if (detail.description !== undefined) patch.description = detail.description || null;
    if (detail.isVisible !== undefined) patch.is_visible = detail.isVisible;

    const { error } = await client.from('personal_details').update(patch).eq('id', id);
    if (error) throw error;
    clearCachedSnapshot();
    return true;
  },

  async togglePersonalDetailVisibility(id: string, isVisible: boolean): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('personal_details').update({ is_visible: isVisible }).eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  async deletePersonalDetail(id: string): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('personal_details').delete().eq('id', id);
    if (!error) clearCachedSnapshot();
    return !error;
  },

  // --- DOWNLOAD TELEMETRY ---
  async logDownload(entry: DownloadLogEntry): Promise<string | null> {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase.rpc('log_resume_download', {
        p_preset_name: entry.presetName,
        p_selected_item_count: entry.selectedItemCount ?? 0,
        p_consent_logged_ip: entry.consentLoggedIp,
        p_user_agent: entry.consentLoggedIp ? navigator.userAgent : null,
        p_auth_provider: 'anonymous',
      });

      if (error) {
        console.warn('Could not insert download log to Supabase:', error.message);
        return null;
      }
      return (data as string) || null;
    } catch (err) {
      console.warn('Failed to dispatch download log:', err);
      return null;
    }
  },

  async updateDownloadLead(
    logId: string,
    lead: { name?: string; contact?: string; reason?: string; consentLoggedIp?: boolean }
  ): Promise<boolean> {
    if (!supabase) return false;

    try {
      const consent = Boolean(lead.consentLoggedIp);
      const { data, error } = await supabase.rpc('update_download_lead', {
        p_log_id: logId,
        p_user_name: lead.name || null,
        p_user_email: lead.contact || null,
        p_download_reason: lead.reason || null,
        p_consent_logged_ip: consent,
        p_user_agent: consent ? navigator.userAgent : null,
      });

      return !error && Boolean(data);
    } catch {
      return false;
    }
  },

  async deleteDownloadLog(id: string): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client.from('download_logs').delete().eq('id', id);
    return !error;
  },

  async clearDownloadLogs(): Promise<boolean> {
    const client = requireAdminClient();
    const { error } = await client
      .from('download_logs')
      .delete()
      .not('id', 'is', null);
    return !error;
  },

  async getDownloadLogs(): Promise<DownloadLogEntry[]> {
    const client = requireAdminClient();
    const { data, error } = await client
      .from('download_logs')
      .select('*')
      .order('downloaded_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to load download logs: ${error.message}`);
    }

    return (data ?? []).map((item) => ({
      id: item.id,
      presetName: item.preset_name,
      selectedItemCount: item.selected_item_count ?? 0,
      userEmail: item.user_email,
      userName: item.user_name,
      downloadReason: item.download_reason,
      consentLoggedIp: item.consent_logged_ip,
      downloadedAt: item.downloaded_at,
    }));
  },
};
