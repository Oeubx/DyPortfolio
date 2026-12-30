import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const pkg = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
) as { version?: string };

const isProductionBranch = process.env.VERCEL_GIT_COMMIT_REF === 'production';
const explicitAdminFlag = process.env.VITE_ENABLE_ADMIN?.trim().toLowerCase();
const adminEnabled =
  explicitAdminFlag === 'true'
    ? true
    : explicitAdminFlag === 'false'
      ? false
      : !isProductionBranch;

const siteUrl = (
  process.env.VITE_PORTFOLIO_URL?.trim() || 'https://pacremo-portfolio.vercel.app'
).replace(/\/+$/, '');
const siteAuthor = process.env.VITE_SITE_AUTHOR?.trim() || 'Prince Amorsolo C. Remo';
const siteTitle =
  process.env.VITE_SITE_TITLE?.trim() || `${siteAuthor} | Dynamic Portfolio`;
const siteDescription =
  process.env.VITE_SITE_DESCRIPTION?.trim() ||
  'Portfolio, projects, experience, and interactive 1-page ATS resume of Prince Amorsolo C. Remo.';
const siteOgImage = `${siteUrl}/og-image.png`;

function htmlMetadataPlugin(): Plugin {
  const escapeAttr = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  return {
    name: 'portfolio-html-metadata',
    transformIndexHtml(html) {
      return html
        .replace(/__SITE_TITLE__/g, escapeAttr(siteTitle))
        .replace(/__SITE_DESCRIPTION__/g, escapeAttr(siteDescription))
        .replace(/__SITE_AUTHOR__/g, escapeAttr(siteAuthor))
        .replace(/__SITE_URL__/g, escapeAttr(siteUrl))
        .replace(/__SITE_OG_IMAGE__/g, escapeAttr(siteOgImage));
    },
  };
}

export default defineConfig({
  plugins: [react(), htmlMetadataPlugin()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version || '1.0.0'),
    __ADMIN_ENABLED__: JSON.stringify(adminEnabled),
  },
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          pdf: ['@react-pdf/renderer'],
        },
      },
    },
  },
});
