import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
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

export default defineConfig({
  plugins: [react()],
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
