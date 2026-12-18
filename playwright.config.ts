import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./e2e',workers:2,use:{baseURL:'http://localhost:4173',screenshot:'only-on-failure'},webServer:{command:'npm run preview',url:'http://localhost:4173',reuseExistingServer:true}})
