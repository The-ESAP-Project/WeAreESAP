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

import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { memo, useCallback, useState } from "react";
import { useSearch } from "@/components/search";
import {
  BlurImage,
  Icon,
  LanguageSwitcher,
  LocaleLink,
  ThemeToggle,
} from "@/components/ui";
import { type Locale, locales } from "@/i18n";
import { useLocale, useT } from "@/i18n/client";
import { DEFAULT_IMAGES } from "@/lib/constants";

const localeNames: Record<string, string> = {
  "zh-CN": "中",
  en: "EN",
  ja: "日",
};

const desktopLocaleNames: Record<string, string> = {
  "zh-CN": "简体中文",
  en: "English",
  ja: "日本語",
};

const navLinks = [
  { href: "/project", key: "project" },
  { href: "/characters", key: "characters" },
  { href: "/tech", key: "tech" },
  { href: "/organizations", key: "organizations" },
  { href: "/timeline", key: "timeline" },
  { href: "/join", key: "join" },
] as const;

interface NavigationProps {
  /** Locale-prefixed path of the current page for every locale. */
  localePaths: Record<Locale, string>;
  /** Current page path without locale prefix (active-link matching). */
  pathname: string;
}

export const Navigation = memo(function Navigation({
  localePaths,
  pathname,
}: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const locale = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const tNavigation = useT("common.navigation");
  const tHeader = useT("common.header");
  const tMobileMenu = useT("common.mobileMenu");
  const tSearch = useT("search");
  const { openSearch } = useSearch();

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  // 语言切换:记录选择(404 页按 cookie 恢复语言),然后整页导航
  const switchLocale = useCallback(
    (loc: string) => {
      try {
        // biome-ignore lint/suspicious/noDocumentCookie: 404 page reads NEXT_LOCALE to restore language
        document.cookie = `NEXT_LOCALE=${loc}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
      } catch {
        // cookie 不可用时仍然导航
      }
      window.location.assign(localePaths[loc as Locale] ?? "/");
    },
    [localePaths]
  );

  // 判断链接是否激活
  const isActive = useCallback(
    (href: string) => {
      if (href === "/") {
        return pathname === "/";
      }
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname]
  );

  return (
    <>
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo 和站点名称 */}
            <LocaleLink
              href="/"
              className="relative flex items-center gap-3 group"
              onClick={closeMobileMenu}
            >
              <BlurImage
                src={DEFAULT_IMAGES.favicon}
                alt="ESAP Logo"
                width={40}
                height={40}
                priority
                className="opacity-90 group-hover:opacity-100 transition-opacity"
              />
              <div className="flex flex-col">
                <span className="text-lg font-bold text-foreground group-hover:text-esap-yellow transition-colors">
                  {tHeader("siteName")}
                </span>
                <span className="text-xs text-muted-foreground">
                  {tHeader("tagline")}
                </span>
              </div>
            </LocaleLink>

            {/* 桌面端导航链接 */}
            <div className="hidden md:flex items-center gap-3 lg:gap-6">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <div key={link.href} className="relative">
                    <LocaleLink
                      href={link.href}
                      className={`text-sm transition-colors ${
                        active
                          ? "text-foreground font-medium"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {tNavigation(link.key)}
                    </LocaleLink>
                    {/* 激活指示器 - ESAP 三色渐变 */}
                    {active && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute -bottom-[17px] left-0 right-0 h-0.5 bg-linear-to-r from-esap-yellow via-esap-pink to-esap-blue"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* 右侧按钮组 */}
            <div className="flex items-center gap-3">
              {/* 搜索按钮 */}
              <button
                onClick={openSearch}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted hover:bg-border transition-colors text-sm text-muted-foreground"
                aria-label={tSearch("button")}
              >
                <Icon name="Search" size={16} />
                <span className="hidden lg:inline">{tSearch("button")}</span>
                <kbd className="hidden lg:inline-flex px-1.5 py-0.5 text-xs bg-background rounded border border-border">
                  {tSearch("shortcut")}
                </kbd>
              </button>

              {/* 移动端搜索按钮 */}
              <button
                onClick={openSearch}
                className="md:hidden w-10 h-10 rounded-lg bg-muted hover:bg-border transition-colors flex items-center justify-center"
                aria-label={tSearch("button")}
              >
                <Icon name="Search" size={20} />
              </button>

              {/* 语言切换器 - 桌面端 */}
              <div className="hidden md:block">
                <LanguageSwitcher
                  locales={locales}
                  localeNames={desktopLocaleNames}
                  currentLocale={locale}
                  onLocaleChange={switchLocale}
                />
              </div>

              {/* 主题切换按钮 - 桌面端 */}
              <div className="hidden md:block">
                <ThemeToggle />
              </div>

              {/* 移动端汉堡菜单按钮 */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden w-10 h-10 rounded-lg bg-muted hover:bg-border transition-colors flex items-center justify-center group"
                aria-label="切换菜单"
                aria-expanded={isMobileMenuOpen}
                data-testid="mobile-menu-button"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isMobileMenuOpen ? "close" : "open"}
                    initial={{ opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-center"
                  >
                    <Icon
                      name={isMobileMenuOpen ? "X" : "Menu"}
                      size={20}
                      className="text-foreground group-hover:text-esap-pink transition-colors"
                    />
                  </motion.div>
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 移动端菜单面板 */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* 遮罩层 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobileMenu}
              className="fixed top-16 left-0 right-0 bottom-0 bg-black/3 backdrop-blur-sm z-[60] md:hidden"
              data-testid="mobile-menu-overlay"
            />

            {/* 菜单面板 */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-16 right-0 bottom-0 w-64 bg-background border-l border-border shadow-xl z-[70] md:hidden"
              role="dialog"
              aria-modal="true"
              data-testid="mobile-menu"
            >
              <div className="flex flex-col p-6 gap-4">
                {navLinks.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <LocaleLink
                      key={link.href}
                      href={link.href}
                      onClick={closeMobileMenu}
                      className={`text-lg py-2 border-b border-border/50 transition-colors ${
                        active
                          ? "text-esap-pink font-medium"
                          : "text-foreground hover:text-esap-pink"
                      }`}
                    >
                      {tNavigation(link.key)}
                    </LocaleLink>
                  );
                })}

                {/* 功能区 */}
                <div className="pt-4 mt-2 space-y-4">
                  {/* 主题切换 */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {tMobileMenu("theme")}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTheme(resolvedTheme === "dark" ? "light" : "dark")
                      }
                      className="w-10 h-10 rounded-lg bg-muted hover:bg-border transition-colors flex items-center justify-center"
                      aria-label="切换主题"
                    >
                      {resolvedTheme === "dark" ? (
                        <Icon
                          name="Sun"
                          size={18}
                          className="text-esap-yellow"
                        />
                      ) : (
                        <Icon
                          name="Moon"
                          size={18}
                          className="text-esap-blue"
                        />
                      )}
                    </button>
                  </div>

                  {/* 语言切换 */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {tMobileMenu("language")}
                    </span>
                    <div className="flex gap-1">
                      {locales.map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => {
                            switchLocale(loc);
                            closeMobileMenu();
                          }}
                          className={`px-2.5 py-1.5 text-sm rounded-md transition-colors ${
                            locale === loc
                              ? "bg-esap-blue text-white dark:bg-esap-blue/30 font-medium"
                              : "bg-muted text-muted-foreground hover:bg-border"
                          }`}
                        >
                          {localeNames[loc]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 底部装饰 */}
              <div className="absolute bottom-8 left-0 right-0 px-6">
                <div className="w-full h-1 bg-linear-to-r from-esap-yellow via-esap-pink to-esap-blue rounded-full" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});
