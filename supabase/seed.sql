-- DyPortfolio Initial Seed Data (Idempotent)
-- Populates starter experiences, projects, languages, skills, certificates, and hobbies
-- using valid UUIDs so Supabase mode starts cleanly without non-UUID fallback collisions.

-- ============================================================================
-- 1. RESUME ITEMS (EXPERIENCES & PROJECTS)
-- ============================================================================
insert into public.resume_items (
  id, category, title, subtitle, location, start_date, end_date,
  is_current, is_pinned, project_origin, client_context,
  github_url, live_url, demo_video_url, tech_stack,
  description, tags, is_active, display_order
) values
  (
    '11111111-1111-4111-8111-000000000001',
    'experience',
    'Lead Software Engineer',
    'Tech Innovations Studio',
    'Remote',
    '2023',
    'Present',
    true,
    true,
    'personal',
    null,
    null,
    null,
    null,
    '{}',
    array[
      'Architected scalable microservices and fullstack web applications using React, TypeScript, and Supabase.',
      'Engineered real-time data pipelines and CI/CD automated deployment workflows on GitHub Actions.',
      'Optimized frontend bundle sizes and achieved sub-second initial load times across all devices.'
    ],
    array['developer', 'frontend', 'backend', 'fullstack', 'architecture'],
    true,
    1
  ),
  (
    '11111111-1111-4111-8111-000000000002',
    'experience',
    'Fullstack Developer',
    'Apex Digital Labs',
    'Metro Manila, PH',
    '2021',
    '2023',
    false,
    false,
    'personal',
    null,
    null,
    null,
    null,
    '{}',
    array[
      'Developed resilient REST APIs and PostgreSQL database schemas with Row Level Security.',
      'Collaborated with cross-functional teams to deliver accessible, responsive UI/UX experiences in React and Tailwind CSS.'
    ],
    array['developer', 'frontend', 'backend', 'database'],
    true,
    2
  ),
  (
    '22222222-2222-4222-8222-000000000001',
    'project',
    'DyPortfolio',
    'Dynamic Portfolio & Single-Page ATS Resume Builder',
    null,
    null,
    null,
    false,
    false,
    'personal',
    'Personal Open-Source Project',
    'https://github.com/your-username/DyPortfolio',
    'https://your-portfolio.vercel.app',
    null,
    array['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Vercel'],
    array[
      'Instant role-based resume generation with dynamic checklist customization.',
      'Audited download telemetry and dynamic cloud certificate management without repository commits.'
    ],
    array['web', 'developer', 'fullstack'],
    true,
    1
  ),
  (
    '22222222-2222-4222-8222-000000000002',
    'project',
    'Cloud Sentinel',
    'Real-time Telemetry & Inactivity Escalation Service',
    null,
    null,
    null,
    false,
    false,
    'commissioned',
    'Commissioned Client Engagement',
    'https://github.com',
    'https://github.com',
    null,
    array['TypeScript', 'Node.js', 'Redis Pub/Sub', 'PostgreSQL'],
    array[
      'Real-time event broadcasting and system anomaly alerts.',
      'Automated health checks and high-availability database pooling.'
    ],
    array['systems', 'backend', 'database'],
    true,
    2
  )
on conflict (id) do nothing;

-- ============================================================================
-- 2. LANGUAGES (SPOKEN & WRITTEN + TECH-STACK)
-- ============================================================================
insert into public.languages (
  id, track, name, tier, note, tags, is_visible, display_order
) values
  ('33333333-3333-4333-8333-000000000001', 'spoken', 'Tagalog / Filipino', 'proficient', 'Native', array['spoken', 'communication'], true, 1),
  ('33333333-3333-4333-8333-000000000002', 'spoken', 'English', 'proficient', 'Fluent / Professional', array['spoken', 'communication'], true, 2),
  ('33333333-3333-4333-8333-000000000003', 'tech', 'TypeScript', 'proficient', 'Typed fullstack web apps', array['developer', 'frontend', 'backend', 'fullstack'], true, 3),
  ('33333333-3333-4333-8333-000000000004', 'tech', 'JavaScript', 'proficient', 'Modern ES2022+ & async patterns', array['developer', 'frontend', 'backend', 'fullstack'], true, 4),
  ('33333333-3333-4333-8333-000000000005', 'tech', 'HTML/CSS', 'proficient', 'Semantic markup & responsive layouts', array['developer', 'frontend'], true, 5),
  ('33333333-3333-4333-8333-000000000006', 'tech', 'SQL', 'sufficient', 'PostgreSQL schemas, RLS & queries', array['backend', 'database', 'systems'], true, 6),
  ('33333333-3333-4333-8333-000000000007', 'tech', 'Python', 'introductory', 'Scripting & automation', array['developer', 'backend'], true, 7)
on conflict (id) do nothing;

-- ============================================================================
-- 3. SKILLS (TECHNICAL & OPERATIONAL)
-- ============================================================================
insert into public.skills (
  id, name, category, tier, note, tags, is_visible, display_order
) values
  ('44444444-4444-4444-8444-000000000001', 'Encoding', 'Operations & Productivity', 'sufficient', 'Fast & accurate data and document encoding', array['operations', 'productivity'], true, 1),
  ('44444444-4444-4444-8444-000000000002', 'Technical Documentation', 'Operations & Productivity', 'sufficient', 'Structured Markdown guides & system docs', array['operations', 'productivity', 'systems'], true, 2),
  ('44444444-4444-4444-8444-000000000003', 'React', 'Frontend', 'proficient', 'Hooks, state & modular component UIs', array['developer', 'frontend', 'fullstack'], true, 3),
  ('44444444-4444-4444-8444-000000000004', 'Tailwind CSS', 'Frontend', 'proficient', 'Responsive utility-first styling & theming', array['developer', 'frontend'], true, 4),
  ('44444444-4444-4444-8444-000000000005', 'Vite', 'Frontend', 'sufficient', 'Fast dev tooling & production bundling', array['developer', 'frontend'], true, 5),
  ('44444444-4444-4444-8444-000000000006', 'Next.js', 'Frontend', 'sufficient', 'Fullstack React routing & SSR patterns', array['developer', 'frontend', 'fullstack'], true, 6),
  ('44444444-4444-4444-8444-000000000007', 'Supabase', 'Backend & DB', 'proficient', 'Auth, Postgres, RLS & Storage', array['developer', 'backend', 'database', 'fullstack'], true, 7),
  ('44444444-4444-4444-8444-000000000008', 'REST APIs', 'Backend & DB', 'proficient', 'API design, validation & integration', array['developer', 'backend', 'fullstack'], true, 8),
  ('44444444-4444-4444-8444-000000000009', 'Node.js', 'Backend & DB', 'sufficient', 'Backend services & build scripting', array['developer', 'backend'], true, 9),
  ('44444444-4444-4444-8444-000000000010', 'PostgreSQL', 'Backend & DB', 'sufficient', 'Relational modeling & Row Level Security', array['backend', 'database', 'systems'], true, 10),
  ('44444444-4444-4444-8444-000000000011', 'Redis', 'Backend & DB', 'introductory', 'Caching & pub/sub basics', array['backend', 'systems'], true, 11),
  ('44444444-4444-4444-8444-000000000012', 'Git & GitHub Actions', 'DevOps & Tools', 'proficient', 'Branch governance & CI pipelines', array['systems', 'devops'], true, 12),
  ('44444444-4444-4444-8444-000000000013', 'Docker', 'DevOps & Tools', 'introductory', 'Containerizing local dev environments', array['systems', 'devops'], true, 13),
  ('44444444-4444-4444-8444-000000000014', 'Linux', 'DevOps & Tools', 'introductory', 'CLI navigation & basic server setup', array['systems', 'devops'], true, 14)
on conflict (id) do nothing;

-- ============================================================================
-- 4. CERTIFICATES
-- ============================================================================
insert into public.certificates (
  id, title, issuer, issue_date, credential_url, file_url, tags, is_visible, display_order
) values
  ('55555555-5555-4555-8555-000000000001', 'AWS Certified Cloud Practitioner', 'Amazon Web Services', '2024-05', 'https://aws.amazon.com', null, array['cloud', 'systems'], true, 1),
  ('55555555-5555-4555-8555-000000000002', 'Meta Frontend Professional Certificate', 'Meta', '2023-11', 'https://coursera.org', null, array['frontend', 'developer'], true, 2)
on conflict (id) do nothing;

-- ============================================================================
-- 5. PERSONAL DETAILS (HOBBIES & HIGHLIGHTS)
-- ============================================================================
insert into public.personal_details (
  id, category, label, proficiency, is_visible, display_order
) values
  ('66666666-6666-4666-8666-000000000001', 'hobby', 'Sound & Audio Engineering', 'Audio mixing & synthesizer design', true, 1),
  ('66666666-6666-4666-8666-000000000002', 'hobby', 'Competitive Chess', 'Rapid / Blitz', true, 2)
on conflict (id) do nothing;
