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

/**
 * Minimal static file server for Playwright E2E runs, serving the Astro
 * build in dist/ with the same not-found behavior as production Cloudflare
 * Workers assets (`not_found_handling: "404-page"`): unknown paths get
 * dist/404.html with a 404 status. Unlike `astro preview` this has no
 * daemon/lockfile state, so repeated local runs cannot get wedged.
 *
 * Usage: node ./scripts/e2e-server.mjs [port]
 */

import { createServer } from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const port = Number(process.argv[2] || process.env.PORT || 4321);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webp-ok": "image/webp",
};

async function readPage(filePath) {
  const body = await fs.readFile(filePath);
  return { body, type: MIME[path.extname(filePath)] ?? "application/octet-stream" };
}

async function resolve(urlPath) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(urlPath, "http://x").pathname);
  } catch {
    return null;
  }
  const safe = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const base = path.join(root, safe);
  if (!base.startsWith(root)) return null;

  try {
    const stat = await fs.stat(base);
    if (stat.isDirectory()) {
      return await readPage(path.join(base, "index.html"));
    }
    return await readPage(base);
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  try {
    const page = await resolve(req.url);
    if (page) {
      res.writeHead(200, { "Content-Type": page.type });
      res.end(page.body);
      return;
    }
    const notFound = await readPage(path.join(root, "404.html"));
    res.writeHead(404, { "Content-Type": notFound.type });
    res.end(notFound.body);
  } catch {
    res.writeHead(500);
    res.end("Internal error");
  }
});

server.listen(port, () => {
  console.log(`E2E static server serving ${root} on http://127.0.0.1:${port}`);
});
