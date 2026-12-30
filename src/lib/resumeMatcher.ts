import {
  CertificateItem,
  ExperienceItem,
  PersonalDetailItem,
  ProjectItem,
  SkillCategory,
} from '../types';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'in', 'into',
  'is', 'it', 'of', 'on', 'or', 'role', 'position', 'job', 'seeking', 'looking',
  'the', 'to', 'with', 'work', 'experience', 'related', 'details', 'focus',
]);

const DOMAIN_SYNONYMS: Record<string, string[]> = {
  fullstack: [
    'fullstack', 'full', 'stack', 'frontend', 'backend', 'web', 'react', 'typescript',
    'javascript', 'node', 'supabase', 'postgresql', 'sql', 'api', 'rest', 'tailwind',
    'next', 'vite', 'developer', 'engineer', 'software', 'architecture',
  ],
  frontend: [
    'frontend', 'ui', 'ux', 'react', 'next', 'tailwind', 'css', 'html', 'typescript',
    'javascript', 'vite', 'responsive', 'web', 'design', 'accessibility', 'client',
  ],
  backend: [
    'backend', 'api', 'rest', 'node', 'postgresql', 'postgres', 'sql', 'supabase',
    'redis', 'database', 'microservices', 'server', 'rls', 'security', 'auth', 'python',
  ],
  systems: [
    'systems', 'architecture', 'database', 'devops', 'cloud', 'docker', 'linux',
    'ci', 'cd', 'github', 'actions', 'infrastructure', 'telemetry', 'reliability', 'aws',
  ],
  cloud: [
    'cloud', 'aws', 'vercel', 'supabase', 'docker', 'linux', 'devops', 'ci', 'cd',
    'deployment', 'serverless', 'infrastructure',
  ],
  devops: [
    'devops', 'docker', 'linux', 'git', 'github', 'actions', 'ci', 'cd', 'pipeline',
    'automation', 'cloud', 'systems', 'infrastructure',
  ],
  operations: [
    'operations', 'encoding', 'documentation', 'productivity', 'admin', 'communication',
    'data', 'markdown', 'support', 'management',
  ],
  lead: [
    'lead', 'senior', 'architect', 'architecture', 'leadership', 'mentor', 'scalable',
    'fullstack', 'systems',
  ],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/[\s/,-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function expandQueryTokens(rawQuery: string): Set<string> {
  const lower = rawQuery.toLowerCase();
  const baseTokens = tokenize(rawQuery);
  const expanded = new Set<string>(baseTokens);

  if (lower.includes('full stack') || lower.includes('full-stack') || lower.includes('fullstack')) {
    DOMAIN_SYNONYMS.fullstack.forEach((s) => expanded.add(s));
  }
  if (lower.includes('front end') || lower.includes('front-end') || lower.includes('frontend')) {
    DOMAIN_SYNONYMS.frontend.forEach((s) => expanded.add(s));
  }
  if (lower.includes('back end') || lower.includes('back-end') || lower.includes('backend')) {
    DOMAIN_SYNONYMS.backend.forEach((s) => expanded.add(s));
  }

  for (const token of baseTokens) {
    const synonyms = DOMAIN_SYNONYMS[token];
    if (synonyms) {
      synonyms.forEach((s) => expanded.add(s));
    }
    if (token.startsWith('dev') && token !== 'devops') {
      expanded.add('developer');
      expanded.add('software');
    }
    if (token.startsWith('eng')) {
      expanded.add('engineer');
      expanded.add('developer');
    }
  }

  return expanded;
}

function scoreFields(
  queryTokens: Set<string>,
  rawTokens: string[],
  fields: { primary: string[]; secondary: string[]; tags: string[] }
): number {
  let score = 0;

  const tagTokens = new Set(fields.tags.flatMap((t) => tokenize(t)));
  const primaryText = fields.primary.join(' ').toLowerCase();
  const secondaryText = fields.secondary.join(' ').toLowerCase();

  for (const qt of queryTokens) {
    const isDirectUserToken = rawTokens.includes(qt);
    const weightBoost = isDirectUserToken ? 1.5 : 1;

    if (tagTokens.has(qt)) {
      score += 3 * weightBoost;
    }
    if (primaryText.includes(qt)) {
      score += 2 * weightBoost;
    }
    if (secondaryText.includes(qt)) {
      score += 1 * weightBoost;
    }
  }

  return score;
}

export interface RoleMatchResult {
  expIds: Set<string>;
  projectIds: Set<string>;
  skillCategories: Set<string>;
  certIds: Set<string>;
  detailIds: Set<string>;
  totalMatched: number;
  expandedKeywords: string[];
}

export function matchResumeToRoleQuery(
  query: string,
  items: {
    experiences: ExperienceItem[];
    projects: ProjectItem[];
    skills: SkillCategory[];
    certificates: CertificateItem[];
    personalDetails: PersonalDetailItem[];
  }
): RoleMatchResult {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      expIds: new Set(items.experiences.map((e) => e.id)),
      projectIds: new Set(items.projects.map((p) => p.id)),
      skillCategories: new Set(items.skills.map((s) => s.category)),
      certIds: new Set(items.certificates.map((c) => c.id)),
      detailIds: new Set(items.personalDetails.map((d) => d.id)),
      totalMatched:
        items.experiences.length +
        items.projects.length +
        items.skills.length +
        items.certificates.length +
        items.personalDetails.length,
      expandedKeywords: [],
    };
  }

  const rawTokens = tokenize(trimmed);
  const queryTokens = expandQueryTokens(trimmed);
  const minThreshold = 2;

  const expIds = new Set(
    items.experiences
      .filter(
        (e) =>
          scoreFields(queryTokens, rawTokens, {
            primary: [e.title, e.company],
            secondary: e.bullets,
            tags: e.tags,
          }) >= minThreshold
      )
      .map((e) => e.id)
  );

  const projectIds = new Set(
    items.projects
      .filter(
        (p) =>
          scoreFields(queryTokens, rawTokens, {
            primary: [p.title, p.subtitle, p.description || ''],
            secondary: p.bullets,
            tags: [...p.tags, ...p.techStack],
          }) >= minThreshold
      )
      .map((p) => p.id)
  );

  const skillCategories = new Set(
    items.skills
      .filter(
        (s) =>
          scoreFields(queryTokens, rawTokens, {
            primary: [s.category],
            secondary: s.items,
            tags: [...s.tags, ...s.items],
          }) >= minThreshold
      )
      .map((s) => s.category)
  );

  const certIds = new Set(
    items.certificates
      .filter(
        (c) =>
          scoreFields(queryTokens, rawTokens, {
            primary: [c.title, c.issuer],
            secondary: [],
            tags: c.tags,
          }) >= minThreshold
      )
      .map((c) => c.id)
  );

  // Spoken languages remain relevant across all roles; filter non-language extras by score
  const detailIds = new Set(
    items.personalDetails
      .filter(
        (d) =>
          d.category === 'language' ||
          scoreFields(queryTokens, rawTokens, {
            primary: [d.label, d.proficiency || ''],
            secondary: [],
            tags: [d.category],
          }) >= minThreshold
      )
      .map((d) => d.id)
  );

  return {
    expIds,
    projectIds,
    skillCategories,
    certIds,
    detailIds,
    totalMatched:
      expIds.size +
      projectIds.size +
      skillCategories.size +
      certIds.size +
      detailIds.size,
    expandedKeywords: Array.from(queryTokens).slice(0, 10),
  };
}
