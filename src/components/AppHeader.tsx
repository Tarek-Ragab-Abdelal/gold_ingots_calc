import type { Language, Theme } from '@/lib/types';
import { Icon } from './ui';

interface Props {
  language: Language;
  theme: Theme;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  /** Which nav link is the current page, if any. */
  current?: 'guide' | 'about';
}

export default function AppHeader({
  language,
  theme,
  onToggleLanguage,
  onToggleTheme,
  current,
}: Readonly<Props>) {
  const ar = language === 'ar';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a href="/" className="brand" aria-label={ar ? 'حاسبة الذهب BTC، الرئيسية' : 'BTC Gold Calculator, home'}>
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">{ar ? 'حاسبة الذهب' : 'BTC Gold'}</span>
        </a>

        <nav className="topbar-nav" aria-label={ar ? 'روابط التنقل' : 'Main'}>
          <a href="/guide" className="nav-link" aria-current={current === 'guide' ? 'page' : undefined}>
            {ar ? 'الدليل' : 'Guide'}
          </a>
          <a href="/about" className="nav-link" aria-current={current === 'about' ? 'page' : undefined}>
            {ar ? 'عن المطور' : 'About'}
          </a>
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="icon-btn lang-btn"
            onClick={onToggleLanguage}
            aria-label={ar ? 'Switch to English' : 'التبديل إلى العربية'}
            title={ar ? 'English' : 'العربية'}
          >
            <span lang={ar ? 'en' : 'ar'}>{ar ? 'EN' : 'ع'}</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={ar ? 'تغيير المظهر' : 'Toggle theme'}
            title={ar ? 'تغيير المظهر' : 'Toggle theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </div>
    </header>
  );
}
