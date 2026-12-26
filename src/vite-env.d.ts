/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_ADMIN_EMAIL?: string;
  readonly VITE_TURNSTILE_SITE_KEY?: string;
  readonly VITE_PORTFOLIO_URL?: string;
  readonly VITE_EMAIL_PROFESSIONAL?: string;
  readonly VITE_EMAIL_PERSONAL?: string;
  readonly VITE_PHONE_PRIMARY?: string;
  readonly VITE_PHONE_SECONDARY?: string;
  readonly VITE_SOCIAL_LINKEDIN?: string;
  readonly VITE_SOCIAL_GITHUB?: string;
  readonly VITE_SOCIAL_X?: string;
  readonly VITE_SOCIAL_FACEBOOK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
