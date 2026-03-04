import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 900000, // 15 นาที (5 ปุ่ม × 3 รอบ × รอ AI สูงสุด 60 วิ/รอบ)
  expect: {
    timeout: 10000
  },
  fullyParallel: true,
  retries: 0,
  workers: 1,
  reporter: 'html',
  use: {
    actionTimeout: 0,
    trace: 'on-first-retry',
  },
});
