import { createClient, SupabaseClient } from '@supabase/supabase-js';
import starterData from '../../public/data/starterData.json';
import { CertificateItem, DownloadLogEntry, ExperienceItem, LanguageItem, MAX_PINNED_EXPERIENCES, PersonalDetailItem, ProficiencyTier, ProjectItem, ProjectOrigin, SkillItem } from '../types';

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

// In-memory local state cache for offline template mode
let localExperiences: ExperienceItem[] = [...(starterData.experiences as ExperienceItem[])];
let localLanguages: LanguageItem[] = [...(starterData.languages as LanguageItem[])];
let localSkillItems: SkillItem[] = [...(starterData.skillItems as SkillItem[])];
let localCertificates: CertificateItem[] = [...starterData.certificates];
let localPersonalDetails: PersonalDetailItem[] = [...(starterData.personalDetails as PersonalDetailItem[])];
const localDownloadLogs: DownloadLogEntry[] = [
  {
    id: 'sample-log-1',
    presetName: 'Software Developer',
    userName: 'Alex Rivera (Demo Lead)',
    userEmail: 'alex.recruiter@example.com',
    downloadReason: 'Hiring / Fullstack Role',
    consentLoggedIp: true,
    downloadedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'sample-log-2',
    presetName: 'Systems & Architecture',
    userName: 'Jordan Lee (Tech Lead)',
    userEmail: 'jordan@devopscloud.io',
    downloadReason: 'Freelance Project',
    consentLoggedIp: false,
    downloadedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
];

function assertAdminEnabled(): void {
  if (!__ADMIN_ENABLED__) {
    throw new Error('Admin operations are disabled in read-only production builds.');
  }
}

export const dataService = {
  async getResumeItems(): Promise<{ experiences: ExperienceItem[]; projects: ProjectItem[] }> {
    if (!supabase) {
      const sorted = [...localExperiences].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
      return {
        experiences: sorted,
        projects: starterData.projects as ProjectItem[],
      };
    }

    try {
      const { data, error } = await supabase
        .from('resume_items')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error || !data) {
        const sorted = [...localExperiences].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
        return {
          experiences: sorted,
          projects: starterData.projects as ProjectItem[],
        };
      }

      const experiences = data
        .filter((item) => item.category === 'experience')
        .map((item) => ({
          id: item.id,
          title: item.title,
          company: item.subtitle || '',
          location: item.location || '',
          startDate: item.start_date || '',
          endDate: item.end_date || '',
          isCurrent: item.is_current,
          isPinned: Boolean(item.is_pinned),
          bullets: item.description || [],
          tags: item.tags || [],
          isActive: item.is_active,
        }))
        .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

      const projects = data
        .filter((item) => item.category === 'project')
        .map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.subtitle || '',
          origin: (item.project_origin as ProjectOrigin) || 'personal',
          clientOrContext: item.client_context || undefined,
          techStack: Array.isArray(item.tech_stack) && item.tech_stack.length > 0
            ? item.tech_stack
            : item.tags || [],
          bullets: item.description || [],
          githubUrl: item.github_url || undefined,
          liveUrl: item.live_url || undefined,
          demoVideoUrl: item.demo_video_url || undefined,
          tags: item.tags || [],
          isActive: item.is_active,
        }));

      return { experiences, projects };
    } catch {
      const sorted = [...localExperiences].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
      return {
        experiences: sorted,
        projects: starterData.projects as ProjectItem[],
      };
    }
  },

  async toggleExperiencePin(id: string, nextPinned: boolean): Promise<{ ok: boolean; reason?: string }> {
    if (!__ADMIN_ENABLED__) {
      return { ok: false, reason: 'Admin operations are disabled in production.' };
    }
    if (!supabase) {
      const target = localExperiences.find((e) => e.id === id);
      if (!target) {
        return { ok: false, reason: 'Experience item not found.' };
      }
      if (nextPinned && !target.isPinned) {
        const pinnedCount = localExperiences.filter((e) => e.isPinned).length;
        if (pinnedCount >= MAX_PINNED_EXPERIENCES) {
          return {
            ok: false,
            reason: `Maximum of ${MAX_PINNED_EXPERIENCES} pinned experiences reached. Unpin an item first.`,
          };
        }
      }
      localExperiences = localExperiences.map((e) =>
        e.id === id ? { ...e, isPinned: nextPinned } : e
      );
      return { ok: true };
    }

    try {
      if (nextPinned) {
        const { count, error: countError } = await supabase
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

      const { error } = await supabase
        .from('resume_items')
        .update({ is_pinned: nextPinned })
        .eq('id', id);

      if (error) {
        return { ok: false, reason: error.message };
      }
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        reason: err instanceof Error ? err.message : 'Failed to update pinned experience.',
      };
    }
  },

  async getLanguages(): Promise<LanguageItem[]> {
    if (!supabase) {
      return [...localLanguages];
    }

    try {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data) {
        return [...localLanguages];
      }

      return data.map((item) => ({
        id: item.id,
        track: item.track,
        name: item.name,
        tier: item.tier as ProficiencyTier,
        note: item.note || undefined,
        tags: item.tags || [],
        isVisible: item.is_visible,
      }));
    } catch {
      return [...localLanguages];
    }
  },

  async addLanguage(lang: Omit<LanguageItem, 'id'>): Promise<LanguageItem> {
    assertAdminEnabled();
    if (!supabase) {
      const newLang: LanguageItem = {
        ...lang,
        id: `lang-${Date.now()}`,
      };
      localLanguages = [...localLanguages, newLang];
      return newLang;
    }

    const { data, error } = await supabase
      .from('languages')
      .insert({
        track: lang.track,
        name: lang.name,
        tier: lang.tier,
        note: lang.note || null,
        tags: lang.tags,
        is_visible: lang.isVisible,
      })
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return {
      id: data.id,
      track: data.track,
      name: data.name,
      tier: data.tier as ProficiencyTier,
      note: data.note || undefined,
      tags: data.tags || [],
      isVisible: data.is_visible,
    };
  },

  async updateLanguageTier(id: string, tier: ProficiencyTier): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localLanguages = localLanguages.map((l) =>
        l.id === id ? { ...l, tier } : l
      );
      return true;
    }

    const { error } = await supabase
      .from('languages')
      .update({ tier })
      .eq('id', id);

    return !error;
  },

  async toggleLanguageVisibility(id: string, isVisible: boolean): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localLanguages = localLanguages.map((l) =>
        l.id === id ? { ...l, isVisible } : l
      );
      return true;
    }

    const { error } = await supabase
      .from('languages')
      .update({ is_visible: isVisible })
      .eq('id', id);

    return !error;
  },

  async deleteLanguage(id: string): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localLanguages = localLanguages.filter((l) => l.id !== id);
      return true;
    }

    const { error } = await supabase
      .from('languages')
      .delete()
      .eq('id', id);

    return !error;
  },

  async getSkillItems(): Promise<SkillItem[]> {
    if (!supabase) {
      return [...localSkillItems];
    }

    try {
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data) {
        return [...localSkillItems];
      }

      return data.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        tier: item.tier as ProficiencyTier,
        note: item.note || undefined,
        tags: item.tags || [],
        isVisible: item.is_visible,
      }));
    } catch {
      return [...localSkillItems];
    }
  },

  async addSkillItem(skill: Omit<SkillItem, 'id'>): Promise<SkillItem> {
    assertAdminEnabled();
    if (!supabase) {
      const newSkill: SkillItem = {
        ...skill,
        id: `skill-${Date.now()}`,
      };
      localSkillItems = [...localSkillItems, newSkill];
      return newSkill;
    }

    const { data, error } = await supabase
      .from('skills')
      .insert({
        name: skill.name,
        category: skill.category,
        tier: skill.tier,
        note: skill.note || null,
        tags: skill.tags,
        is_visible: skill.isVisible,
      })
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return {
      id: data.id,
      name: data.name,
      category: data.category,
      tier: data.tier as ProficiencyTier,
      note: data.note || undefined,
      tags: data.tags || [],
      isVisible: data.is_visible,
    };
  },

  async updateSkillItemTier(id: string, tier: ProficiencyTier): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localSkillItems = localSkillItems.map((s) =>
        s.id === id ? { ...s, tier } : s
      );
      return true;
    }

    const { error } = await supabase
      .from('skills')
      .update({ tier })
      .eq('id', id);

    return !error;
  },

  async toggleSkillItemVisibility(id: string, isVisible: boolean): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localSkillItems = localSkillItems.map((s) =>
        s.id === id ? { ...s, isVisible } : s
      );
      return true;
    }

    const { error } = await supabase
      .from('skills')
      .update({ is_visible: isVisible })
      .eq('id', id);

    return !error;
  },

  async deleteSkillItem(id: string): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localSkillItems = localSkillItems.filter((s) => s.id !== id);
      return true;
    }

    const { error } = await supabase
      .from('skills')
      .delete()
      .eq('id', id);

    return !error;
  },

  async getCertificates(): Promise<CertificateItem[]> {
    if (!supabase) {
      return localCertificates;
    }

    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data) {
        return localCertificates;
      }

      return data.map((item) => ({
        id: item.id,
        title: item.title,
        issuer: item.issuer,
        issueDate: item.issue_date,
        credentialUrl: item.credential_url,
        fileUrl: item.file_url,
        tags: item.tags || [],
        isVisible: item.is_visible,
      }));
    } catch {
      return localCertificates;
    }
  },

  async addCertificate(cert: Omit<CertificateItem, 'id'>, file?: File): Promise<CertificateItem> {
    assertAdminEnabled();
    let fileUrl = cert.fileUrl || '';

    if (supabase && file) {
      const fileExt = file.name.split('.').pop();
      const filePath = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('certificates')
        .upload(filePath, file);

      if (uploadError) {
        throw new Error(`Certificate upload failed: ${uploadError.message}`);
      }

      const { data: publicData } = supabase.storage
        .from('certificates')
        .getPublicUrl(filePath);
      fileUrl = publicData.publicUrl;
    }

    if (!supabase) {
      const newCert: CertificateItem = {
        ...cert,
        id: `cert-${Date.now()}`,
        fileUrl,
      };
      localCertificates = [newCert, ...localCertificates];
      return newCert;
    }

    const { data, error } = await supabase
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

    if (error) {
      throw error;
    }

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

  async toggleCertificateVisibility(id: string, isVisible: boolean): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localCertificates = localCertificates.map((c) =>
        c.id === id ? { ...c, isVisible } : c
      );
      return true;
    }

    const { error } = await supabase
      .from('certificates')
      .update({ is_visible: isVisible })
      .eq('id', id);

    return !error;
  },

  async deleteCertificate(id: string): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localCertificates = localCertificates.filter((c) => c.id !== id);
      return true;
    }

    const { data: existing } = await supabase
      .from('certificates')
      .select('file_url')
      .eq('id', id)
      .maybeSingle();

    const { error } = await supabase
      .from('certificates')
      .delete()
      .eq('id', id);

    if (error) {
      return false;
    }

    const fileUrl = existing?.file_url as string | null | undefined;
    if (fileUrl) {
      const marker = '/storage/v1/object/public/certificates/';
      const idx = fileUrl.indexOf(marker);
      if (idx !== -1) {
        const storagePath = decodeURIComponent(fileUrl.slice(idx + marker.length).split('?')[0]);
        if (storagePath) {
          await supabase.storage.from('certificates').remove([storagePath]);
        }
      }
    }

    return true;
  },

  async getPersonalDetails(): Promise<PersonalDetailItem[]> {
    if (!supabase) {
      return localPersonalDetails;
    }

    try {
      const { data, error } = await supabase
        .from('personal_details')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data) {
        return localPersonalDetails;
      }

      return data.map((item) => ({
        id: item.id,
        category: item.category,
        label: item.label,
        proficiency: item.proficiency,
        isVisible: item.is_visible,
      }));
    } catch {
      return localPersonalDetails;
    }
  },

  async addPersonalDetail(detail: Omit<PersonalDetailItem, 'id'>): Promise<PersonalDetailItem> {
    assertAdminEnabled();
    if (!supabase) {
      const newDetail: PersonalDetailItem = {
        ...detail,
        id: `detail-${Date.now()}`,
      };
      localPersonalDetails = [...localPersonalDetails, newDetail];
      return newDetail;
    }

    const { data, error } = await supabase
      .from('personal_details')
      .insert({
        category: detail.category,
        label: detail.label,
        proficiency: detail.proficiency || null,
        is_visible: detail.isVisible,
      })
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return {
      id: data.id,
      category: data.category,
      label: data.label,
      proficiency: data.proficiency,
      isVisible: data.is_visible,
    };
  },

  async togglePersonalDetailVisibility(id: string, isVisible: boolean): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localPersonalDetails = localPersonalDetails.map((d) =>
        d.id === id ? { ...d, isVisible } : d
      );
      return true;
    }

    const { error } = await supabase
      .from('personal_details')
      .update({ is_visible: isVisible })
      .eq('id', id);

    return !error;
  },

  async deletePersonalDetail(id: string): Promise<boolean> {
    assertAdminEnabled();
    if (!supabase) {
      localPersonalDetails = localPersonalDetails.filter((d) => d.id !== id);
      return true;
    }

    const { error } = await supabase
      .from('personal_details')
      .delete()
      .eq('id', id);

    return !error;
  },

  async logDownload(entry: DownloadLogEntry): Promise<string | null> {
    const timestamp = new Date().toISOString();

    if (!supabase) {
      const newLog: DownloadLogEntry = {
        ...entry,
        id: `offline-log-${Date.now()}`,
        downloadedAt: timestamp,
      };
      localDownloadLogs.unshift(newLog);
      return newLog.id || 'offline-log-id';
    }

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
    if (!supabase || logId.startsWith('offline-log-')) {
      const target = localDownloadLogs.find((l) => l.id === logId);
      if (target) {
        target.userName = lead.name;
        target.userEmail = lead.contact;
        target.downloadReason = lead.reason;
        if (typeof lead.consentLoggedIp === 'boolean') {
          target.consentLoggedIp = lead.consentLoggedIp;
        }
      }
      return true;
    }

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
    assertAdminEnabled();
    if (!supabase || id.startsWith('offline-log-') || id.startsWith('sample-log-')) {
      const idx = localDownloadLogs.findIndex((l) => l.id === id);
      if (idx !== -1) {
        localDownloadLogs.splice(idx, 1);
      }
      return true;
    }

    const { error } = await supabase
      .from('download_logs')
      .delete()
      .eq('id', id);

    return !error;
  },

  async getDownloadLogs(): Promise<DownloadLogEntry[]> {
    if (!__ADMIN_ENABLED__) {
      return [];
    }
    if (!supabase) {
      return [...localDownloadLogs];
    }

    try {
      const { data, error } = await supabase
        .from('download_logs')
        .select('*')
        .order('downloaded_at', { ascending: false });

      if (error || !data) {
        return [...localDownloadLogs];
      }

      return data.map((item) => ({
        id: item.id,
        presetName: item.preset_name,
        selectedItemCount: item.selected_item_count ?? 0,
        userEmail: item.user_email,
        userName: item.user_name,
        downloadReason: item.download_reason,
        consentLoggedIp: item.consent_logged_ip,
        downloadedAt: item.downloaded_at,
      }));
    } catch {
      return [...localDownloadLogs];
    }
  },
};
