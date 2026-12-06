/// <reference types="vitest" />
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import mkcert from 'vite-plugin-mkcert';
import tsconfigPaths from 'vite-tsconfig-paths';
import { configDefaults } from 'vitest/config';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // TODO: remove the excluded on src-deprecated

  return {
    plugins: [react(), tsconfigPaths(), mkcert()],
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.jsx', '.json', '.mjs', '.mts']
    },
    define: {
      __APP_ENV__: JSON.stringify(env.APP_ENV)
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: [path.join(__dirname, './src/core/test/vitest.setup.mts')],
      include: ['**/*.test.{ts,tsx}'],
      exclude: [...configDefaults.exclude, 'src-deprecated/'],
      testTimeout: 30000,
      clearMocks: true,
      reporters: ['default', 'junit'],
      outputFile: {
        junit: './test-results/vitest.xml'
      },
      coverage: {
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['**/*.d.ts', '**/*.{test,spec,pom}.{ts,tsx}', 'src/core/test/**', 'src/core/e2e/**'],
        provider: 'v8',
        reporter: ['text-summary', 'cobertura', 'clover', 'lcov'],
        reportsDirectory: './coverage'
      },
      maxWorkers: 6
    }
  };
});
