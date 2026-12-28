export type TagContext = 'project' | 'experience' | 'skill' | 'language' | 'certificate';

interface RuleEntry {
  tag: string;
  keywords: string[];
}

const NLP_TAG_RULES: RuleEntry[] = [
  // Project / App Deliverables
  { tag: 'Web App', keywords: ['web app', 'webapp', 'react', 'next', 'vue', 'angular', 'vite', 'spa', 'saas', 'dashboard', 'portal'] },
  { tag: 'Mobile App', keywords: ['mobile', 'flutter', 'flutterflow', 'react native', 'android', 'ios', 'apk', 'dart', 'swift', 'kotlin'] },
  { tag: 'Desktop App', keywords: ['desktop', 'electron', 'tauri', 'wpf', 'winforms', 'pyqt', 'tkinter', 'javafx', 'c#', 'exe'] },
  { tag: 'Website', keywords: ['website', 'landing page', 'portfolio', 'static site', 'blog', 'html', 'css', 'wordpress'] },
  { tag: 'Agent Skills', keywords: ['agent', 'skill', 'llm', 'prompt', 'ai', 'mcp', 'workflow', 'automation', 'copilot', 'gemini', 'openai'] },
  { tag: 'API / Backend', keywords: ['api', 'rest', 'graphql', 'backend', 'node', 'express', 'fastapi', 'django', 'laravel', 'php', 'microservice', 'server'] },
  { tag: 'CLI / Tool', keywords: ['cli', 'command line', 'terminal', 'script', 'utility', 'tool', 'tooling', 'bash', 'powershell'] },

  // Engineering & Stack Domains
  { tag: 'frontend', keywords: ['frontend', 'front-end', 'ui', 'ux', 'react', 'tailwind', 'css', 'html', 'vue', 'angular', 'vite', 'responsive', 'figma'] },
  { tag: 'backend', keywords: ['backend', 'back-end', 'node', 'express', 'nest', 'python', 'java', 'go', 'rust', 'api', 'server', 'rls', 'auth'] },
  { tag: 'fullstack', keywords: ['fullstack', 'full-stack', 'full stack', 'end-to-end', 'supabase', 'firebase', 'mern', 'next'] },
  { tag: 'database', keywords: ['database', 'sql', 'postgres', 'postgresql', 'mysql', 'mongodb', 'redis', 'supabase', 'prisma', 'schema'] },
  { tag: 'cloud', keywords: ['cloud', 'aws', 'azure', 'gcp', 'vercel', 'netlify', 'serverless', 's3', 'lambda', 'storage'] },
  { tag: 'devops', keywords: ['devops', 'docker', 'kubernetes', 'ci/cd', 'ci', 'cd', 'github actions', 'linux', 'nginx', 'deploy', 'pipeline'] },
  { tag: 'flutterflow', keywords: ['flutterflow', 'flutter flow'] },
  { tag: 'no-code', keywords: ['flutterflow', 'no-code', 'low-code', 'webflow', 'bubble', 'zapier'] },
  { tag: 'typescript', keywords: ['typescript', 'ts', 'tsx'] },
  { tag: 'javascript', keywords: ['javascript', 'js', 'jsx', 'node'] },
  { tag: 'python', keywords: ['python', 'pandas', 'fastapi', 'django', 'flask'] },
  { tag: 'security', keywords: ['security', 'auth', 'oauth', 'jwt', 'rls', 'encryption', 'cybersecurity', 'audit'] },
  { tag: 'architecture', keywords: ['architect', 'architecture', 'system design', 'scalable', 'distributed', 'telemetry'] },
  { tag: 'developer', keywords: ['developer', 'engineer', 'engineering', 'software', 'coding', 'programming', 'development'] },

  // Operations, Admin, Government & Non-Tech
  { tag: 'operations', keywords: ['operations', 'productivity', 'workflow', 'coordination', 'logistics', 'office'] },
  { tag: 'encoding', keywords: ['encoder', 'encoding', 'data entry', 'typing', 'spreadsheet', 'excel', 'records'] },
  { tag: 'admin', keywords: ['admin', 'administrative', 'clerical', 'mayor', 'office', 'documentation', 'filing', 'support'] },
  { tag: 'government', keywords: ['mayor', 'city', 'municipal', 'government', 'public sector', 'lgu', 'barangay'] },
  { tag: 'leadership', keywords: ['lead', 'leader', 'manager', 'head', 'president', 'mentor', 'supervisor', 'coordinator'] },
  { tag: 'communication', keywords: ['english', 'filipino', 'tagalog', 'spanish', 'japanese', 'spoken', 'written', 'presentation', 'customer'] },
  { tag: 'verified', keywords: ['certified', 'certificate', 'certification', 'credential', 'coursera', 'udemy', 'aws', 'google', 'microsoft', 'cisco'] },
];

export function suggestTagsFromText(params: {
  text: string;
  context?: TagContext;
  existingTags?: string[];
  maxTags?: number;
}): string[] {
  const { text, context, existingTags = [], maxTags = 6 } = params;
  const normalizedInput = text.toLowerCase().trim();
  if (!normalizedInput) return [];

  const existingLower = new Set(existingTags.map((t) => t.trim().toLowerCase()));
  const scored: Array<{ tag: string; score: number }> = [];

  for (const rule of NLP_TAG_RULES) {
    // Only suggest Title-Case deliverable tags for projects
    const isProjectDeliverable = /^[A-Z]/.test(rule.tag);
    if (isProjectDeliverable && context !== 'project') continue;

    let score = 0;
    for (const kw of rule.keywords) {
      if (kw.includes(' ') || kw.includes('-') || kw.includes('/')) {
        if (normalizedInput.includes(kw)) {
          score += 3;
        }
      } else {
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const wordRegex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
        if (wordRegex.test(normalizedInput)) {
          score += 2;
        } else if (kw.length >= 5 && normalizedInput.includes(kw)) {
          score += 1;
        }
      }
    }

    if (score > 0 && !existingLower.has(rule.tag.toLowerCase())) {
      scored.push({ tag: rule.tag, score });
    }
  }

  // Context-aware fallback tags if nothing matched strongly
  if (scored.length === 0) {
    if (context === 'certificate' && !existingLower.has('verified')) {
      scored.push({ tag: 'verified', score: 1 });
    } else if (context === 'language' && !existingLower.has('communication')) {
      scored.push({ tag: 'communication', score: 1 });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxTags)
    .map((entry) => entry.tag);
}
