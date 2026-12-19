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

import { OrganizationsHero } from "@/components/organizations/OrganizationsHero";
import { OrgContent } from "@/components/organizations/OrgContent";
import type { Locale } from "@/i18n";
import { I18nProvider, useT } from "@/i18n/client";
import type { Organization } from "@/types/organization";

interface OrganizationsIslandProps {
  locale: Locale;
  /** Full message tree for the current locale. */
  messages: Record<string, unknown>;
  organizations: Organization[];
  characterNames: Record<string, string>;
  /** Organization preselected via /organizations/[id]. */
  initialOrgId?: string;
}

export function OrganizationsIsland({
  locale,
  messages,
  organizations,
  characterNames,
  initialOrgId,
}: OrganizationsIslandProps) {
  return (
    <I18nProvider locale={locale} messages={messages}>
      <OrganizationsContent
        organizations={organizations}
        characterNames={characterNames}
        initialOrgId={initialOrgId}
      />
    </I18nProvider>
  );
}

function OrganizationsContent({
  organizations,
  characterNames,
  initialOrgId,
}: Omit<OrganizationsIslandProps, "locale" | "messages">) {
  const t = useT("organizations");

  return (
    <main className="relative min-h-screen bg-background">
      <OrganizationsHero />

      {organizations.length > 0 ? (
        <OrgContent
          organizations={organizations}
          characterNames={characterNames}
          initialOrgId={initialOrgId}
        />
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <p className="text-muted-foreground">{t("empty")}</p>
        </div>
      )}
    </main>
  );
}
