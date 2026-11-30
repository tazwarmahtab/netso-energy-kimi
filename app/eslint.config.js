import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    // WhatsAppIcon exports a URL helper alongside the component. That is a
    // deliberate public API used by the footers and pages, not a Fast Refresh
    // violation. The other vendored shadcn exceptions were removed together
    // with the unused primitives on 2026-11-26.
    files: ['src/components/ui/WhatsAppIcon.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
