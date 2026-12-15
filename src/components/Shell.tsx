'use client';

// The frame around every page. It stays mounted while pages change, so the
// bottom bar can slide and the tools keep what was typed.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { MARKETS } from '@/lib/markets';
import { MARKET_PAGES, TOOLS, href, isTool, readPath, type ToolId } from '@/lib/routes';
import { useApp } from './AppProvider';
import { toolName } from './content';
import { BrandIcon, Icon } from './icons';
import RegionMenu from './RegionMenu';

const REPO = 'https://github.com/Tarek-Ragab-Abdelal/gold_ingots_calc';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
// eslint-disable-next-line @next/next/no-img-element
const Logo = ({ size }: { size: number }) => <img src="/icons/logo-192.png" width={size} height={size} alt="" />;

export default function Shell({ children }: Readonly<{ children: React.ReactNode }>) {
  const path = usePathname();
  const { page } = readPath(path);
  // The first page appears at once; pages after it ease in.
  const first = useRef(path);
  const moved = first.current !== path;
  if (moved) first.current = '';

  useEffect(() => {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* the app works without it */ });
    }
  }, []);

  return (
    <>
      <Header />
      <main key={path} className={moved ? 'page page-enter' : 'page'}>{children}</main>
      <Footer />
      {isTool(page) && <TabBar />}
    </>
  );
}

function Header() {
  const { t, lang, toggleTheme } = useApp();
  return (
    <header className="header">
      <div className="wrap">
        <Link href={href('home', lang)} className="brand"><Logo size={34} />{t('حاسبة الذهب', 'Gold Calculator')}</Link>
        <div className="header-tools">
          <RegionMenu />
          <button type="button" className="icon-button header-theme" aria-label={t('تغيير المظهر', 'Change theme')} onClick={toggleTheme}><Icon name="moon" size={18} /></button>
        </div>
      </div>
    </header>
  );
}

function TabBar() {
  const { t, lang, page, market } = useApp();
  // The slider answers the tap at once, even if the page takes a moment to load.
  const [tapped, setTapped] = useState<ToolId | null>(null);
  useEffect(() => setTapped(null), [page]);
  const current = tapped ?? page;
  const at = TOOLS.findIndex(x => x === current);
  return (
    <>
      <div className="tabbar-fade" aria-hidden="true" />
      <nav className="tabbar" aria-label={t('الأدوات', 'Tools')}>
        <span className="tabbar-slider" style={{ transform: `translateX(${at * (lang === 'ar' ? -100 : 100)}%)` }} />
        {TOOLS.map(x => (
          <Link key={x} href={href(x, lang, market)} aria-current={x === current ? 'page' : undefined}
            onClick={e => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) setTapped(x); }}>
            <Icon name={x} /><span>{toolName(x, lang, 'short')}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}

function Footer() {
  const { t, lang, page, market, pickMarket, theme, ready, toggleTheme } = useApp();
  const dark = ready && theme === 'dark';
  return (
    <footer className={isTool(page) ? 'footer footer-over-tabs' : 'footer'}>
      <div className="wrap">
        <div className="nameplate">
          <div className="nameplate-who">
            <Logo size={60} />
            <div>
              <p className="nameplate-name">{t('صنعها طارق رجب', 'Made by Tarek Ragab')}</p>
              <p className="nameplate-role">{t('مهندس برمجيات ومطور سحابي', 'Software engineer and cloud developer')}</p>
            </div>
          </div>
          <nav className="stamps" aria-label={t('حسابات طارق', 'Tarek’s profiles')}>
            <a href="https://www.linkedin.com/in/tarek-ragab/" {...ext}><BrandIcon name="linkedin" /><span>LinkedIn</span></a>
            <a href="https://www.upwork.com/freelancers/~01f068ac7a77a08223" {...ext}><BrandIcon name="upwork" size={24} /><span>Upwork</span></a>
            <a href="https://github.com/Tarek-Ragab-Abdelal" {...ext}><BrandIcon name="github" /><span>GitHub</span></a>
            <a href="https://www.tarekragab.com/" {...ext}><Icon name="web" /><span>{t('الموقع', 'Website')}</span></a>
          </nav>
        </div>

        <div className="footer-columns">
          <div>
            <h2>{t('الأدوات', 'Tools')}</h2>
            <ul>{TOOLS.map(x => <li key={x}><Link href={href(x, lang, market)}>{toolName(x, lang)}</Link></li>)}</ul>
          </div>
          <div>
            <h2>{t('الأسواق', 'Markets')}</h2>
            <ul>
              {(['eg', ...MARKET_PAGES] as const).map(id => (
                <li key={id}><Link href={href('value', lang, id)} onClick={() => pickMarket(id)}>{MARKETS[id][lang]}</Link></li>
              ))}
            </ul>
          </div>
          <div className="footer-about">
            <h2>{t('عن الموقع', 'About')}</h2>
            <ul>
              <li><Link href={href('guide', lang)}>{t('دليل الاستخدام', 'Guide')}</Link></li>
              <li><Link href={href('about', lang)}>{t('عن المطور', 'About the developer')}</Link></li>
              <li><button type="button" onClick={toggleTheme}>{dark ? t('الوضع الفاتح', 'Light mode') : t('الوضع الداكن', 'Dark mode')}</button></li>
              <li><a href={REPO} {...ext}>{t('كود التطبيق', 'Source code')}</a></li>
            </ul>
          </div>
          <div className="footer-support">
            <h2>{t('ادعم الحاسبة', 'Support the calculator')}</h2>
            <div className="support">
              <a href="https://www.buymeacoffee.com/tarekragab" {...ext}><BrandIcon name="buymeacoffee" size={18} />Buy Me a Coffee</a>
              <a href="https://www.ko-fi.com/tarekragab" {...ext}><BrandIcon name="kofi" size={18} />Ko-fi</a>
            </div>
          </div>
        </div>

        <div className="fine-print">
          <p>{t('الأسعار للاسترشاد. أداة مستقلة غير تابعة لشركة BTC.', 'Prices are for reference. Independent tool, not affiliated with BTC.')}</p>
          <p>© 2026 {t('طارق رجب', 'Tarek Ragab')}</p>
        </div>
      </div>
    </footer>
  );
}
