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

import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Fully static output: every page (all locales × routes × detail ids) is
// pre-rendered at build time and served as plain assets by Cloudflare
// Workers (see wrangler.jsonc).
export default defineConfig({
  site: "https://weare.esaps.net",
  output: "static",
  integrations: [
    react(),
    sitemap({
      // hreflang alternates for the three locales; zh-CN is the default
      // and stays unprefixed, matching the localePrefix: "as-needed" routing.
      i18n: {
        defaultLocale: "zh-CN",
        locales: {
          "zh-CN": "zh-CN",
          en: "en",
          ja: "ja",
        },
      },
      // Keep parity with the previous next-sitemap config: explicit
      // changefreq/priority per route group and a build-time lastmod.
      serialize(item) {
        const path = new URL(item.url).pathname;
        const normalized = path.replace(/\/$/, "") || "/";
        const segments = normalized.split("/").filter(Boolean);

        let changefreq = "monthly";
        let priority = 0.7;

        if (segments.length === 0) {
          changefreq = "weekly";
          priority = 1.0;
        } else if (segments.length === 1) {
          if (segments[0] === "characters") {
            changefreq = "weekly";
            priority = 0.9;
          } else if (
            segments[0] === "project" ||
            segments[0] === "tech" ||
            segments[0] === "organizations"
          ) {
            changefreq = "monthly";
            priority = 0.8;
          }
        } else if (segments[0] === "characters") {
          changefreq = "weekly";
          priority = 0.8;
        }

        return {
          ...item,
          changefreq,
          priority,
          lastmod: new Date(),
        };
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
