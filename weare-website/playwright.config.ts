// Copyright 2021-2026 The ESAP Project
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // CI pins 3 workers; locally 25% keeps ~30 firefox workers from starving
  // the single-process `astro preview` server (networkidle flakiness).
  workers: process.env.CI ? 3 : "25%",
  reporter: "html",
  use: {
    baseURL: "http://127.0.0.1:4573",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    // 设置浏览器语言为中文
    locale: "zh-CN",
    // 强制无头模式，防止在无图形界面服务器上运行失败
    headless: true,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    // {
    //   name: "webkit",
    //   use: { ...devices["Desktop Safari"] },
    // },
    // 移动端设备测试
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
    // {
    //   name: "Mobile Safari",
    //   use: { ...devices["iPhone 12"] },
    // },
  ],

  webServer: {
    // Serve the Astro build with a dependency-free static server that
    // mirrors Workers assets' 404-page handling; unlike `astro preview`
    // it has no daemon state to get wedged between local runs. The
    // dedicated port keeps coincidental localhost:4321 dev servers out.
    command: "node ./scripts/e2e-server.mjs 4573",
    url: "http://127.0.0.1:4573",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
