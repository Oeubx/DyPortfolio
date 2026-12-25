import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const gitBranch = (process.env.VERCEL_GIT_COMMIT_REF || '').toLowerCase();
  const vercelEnv = (process.env.VERCEL_ENV || '').toLowerCase();
  const explicitFlag = (process.env.VITE_ENABLE_ADMIN ?? env.VITE_ENABLE_ADMIN ?? '').toLowerCase();

  // Hard lock: the 'production' branch NEVER ships the Admin UI or Shield icon.
  const isProductionBranch = gitBranch === 'production';

  let isAdminEnabled: boolean;
  if (isProductionBranch) {
    isAdminEnabled = false;
  } else if (explicitFlag === 'true') {
    isAdminEnabled = true;
  } else if (explicitFlag === 'false') {
    isAdminEnabled = false;
  } else if (vercelEnv === 'production') {
    isAdminEnabled = false;
  } else {
    isAdminEnabled = true;
  }

  return {
    plugins: [react()],
    base: '/',
    define: {
      __ADMIN_ENABLED__: JSON.stringify(isAdminEnabled),
    },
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
  };
});
