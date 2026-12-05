'use client';

import { useEffect, useState } from 'react';
import type { Language, Theme } from '@/lib/types';
import AppHeader from './AppHeader';
import AppFooter from './AppFooter';
import { Icon } from './ui';

interface Props {
  children: (lang: Language) => React.ReactNode;
  titleEn: string;
  titleAr: string;
  current: 'guide' | 'about';
}

export default function InfoPageLayout({ children, titleEn, titleAr, current }: Readonly<Props>) {
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Read saved language preference
    const savedLang = localStorage.getItem('language') as Language | null;
    if (savedLang === 'ar' || savedLang === 'en') {
      setLanguage(savedLang);
    } else {
      const browserLangs = navigator.languages?.length
        ? Array.from(navigator.languages)
        : [navigator.language || ''];
      const isArabic = browserLangs.some(l => l?.toLowerCase().startsWith('ar'));
      if (isArabic) setLanguage('ar');
    }

    // Read saved theme preference
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme === 'dark' || savedTheme === 'light') {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }

    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute('lang', language);
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
  }, [language, mounted]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme, mounted]);

  function toggleLanguage() {
    const next: Language = language === 'en' ? 'ar' : 'en';
    setLanguage(next);
    localStorage.setItem('language', next);
  }

  function toggleTheme() {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('theme', next);
  }

  const ar = language === 'ar';

  if (!mounted) return null;

  return (
    <div className="app">
      <AppHeader
        language={language}
        theme={theme}
        onToggleLanguage={toggleLanguage}
        onToggleTheme={toggleTheme}
        current={current}
      />

      <main className="page page-narrow info-page">
        <div className="page-intro">
          <a href="/" className="back-link">
            <Icon name="arrowBack" size={14} directional />
            <span>{ar ? 'الحاسبة' : 'Calculator'}</span>
          </a>
          <h1 className="page-title">{ar ? titleAr : titleEn}</h1>
        </div>
        {children(language)}
      </main>

      <AppFooter language={language} compact />
    </div>
  );
}
