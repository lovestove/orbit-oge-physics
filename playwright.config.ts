import { defineConfig } from '@playwright/test'
const external = process.env.ORBIT_E2E_BASE_URL
const baseURL = external || 'http://localhost:4173'
export default defineConfig({
  testDir:'./e2e', workers:2, use:{baseURL,screenshot:'only-on-failure'},
  webServer:external ? undefined : {command:'npm run preview',url:baseURL,reuseExistingServer:true}
})
