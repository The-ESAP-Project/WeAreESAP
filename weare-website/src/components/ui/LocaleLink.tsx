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

"use client";

import type { AnchorHTMLAttributes, ReactNode, Ref } from "react";
import { localePath, useLocale } from "@/i18n/client";

interface LocaleLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /** Site path without locale prefix, e.g. "/characters". */
  href: string;
  children: ReactNode;
  /** React 19: ref is a regular prop for function components. */
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * Locale-aware anchor. Renders a plain <a> whose href carries the current
 * island's locale prefix; navigation is a regular document navigation with
 * CSS view transitions (the old SPA transition overlay was removed with
 * the client-side router).
 */
export function LocaleLink({ href, children, ...props }: LocaleLinkProps) {
  const locale = useLocale();
  return (
    <a href={localePath(locale, href)} {...props}>
      {children}
    </a>
  );
}
