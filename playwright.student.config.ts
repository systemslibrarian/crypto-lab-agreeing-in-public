import { defineConfig } from '@playwright/test'
import base from './playwright.config'

export default defineConfig({
  ...base,
  globalSetup: undefined,
  globalTeardown: undefined,
  testMatch: 'student-observer.spec.ts',
})
