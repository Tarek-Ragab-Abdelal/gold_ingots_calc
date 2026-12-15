'use client';

import { useEffect, useRef, useState } from 'react';
import { MARKETS, MARKET_IDS, type MarketId } from '@/lib/markets';
import { href } from '@/lib/routes';
import * as storage from '@/lib/storage';
import { useApp } from './AppProvider';
import { Icon } from './icons';

const LANGUAGES = [{ id: 'ar', name: 'العربية' }, { id: 'en', name: 'English' }] as const;

// eslint-disable-next-line @next/next/no-img-element
const Flag = ({ id }: { id: MarketId }) => <img className="flag" src={`/flags/${id}.svg`} width={24} height={18} alt="" loading="lazy" />;

/** One button for language, country and currency, with a section for each inside. */
export default function RegionMenu() {
  const { t, lang, page, market, pickMarket } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const q = query.trim().toLowerCase();
  const list = MARKET_IDS.filter(id => [MARKETS[id].ar, MARKETS[id].en, MARKETS[id].currency, id].some(x => x.toLowerCase().includes(q)));
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const choose = (id: MarketId) => {
    close();
    pickMarket(id);
  };

  return (
    <div ref={root} className="region" onKeyDown={e => { if (e.key === 'Escape' && open) close(); }}>
      <button ref={button} type="button" className="region-button" aria-expanded={open}
        aria-label={t(`اللغة والدولة والعملة: العربية، ${MARKETS[market].ar}، ${MARKETS[market].currency}`, `Language, country and currency: English, ${MARKETS[market].en}, ${MARKETS[market].currency}`)}
        onClick={() => { setOpen(!open); setQuery(''); }}>
        <Flag id={market} /><span className="region-lang">{lang.toUpperCase()}</span><span className="code">{MARKETS[market].currency}</span><Icon name="chevron" size={16} />
      </button>
      {open && (
        <div className="menu">
          <section aria-labelledby="menu-language">
            <h2 id="menu-language">{t('اللغة', 'Language')}</h2>
            <div className="segmented">
              {/* Each language has its own <html>, so switching is a full page load. */}
              {LANGUAGES.map(x => (
                <a key={x.id} href={href(page ?? 'home', x.id, market)} lang={x.id} hrefLang={x.id} aria-current={x.id === lang ? 'true' : undefined}
                  onClick={e => {
                    if (x.id === lang) { e.preventDefault(); close(); } else storage.setLanguage(x.id);
                  }}>{x.name}</a>
              ))}
            </div>
          </section>
          <section aria-labelledby="menu-country">
            <h2 id="menu-country">{t('الدولة والعملة', 'Country and currency')}</h2>
            <span className="input">
              <input autoComplete="off" value={query} aria-label={t('ابحث عن دولة أو عملة', 'Search countries and currencies')} placeholder={t('ابحث بالاسم أو العملة', 'Search by name or currency')}
                onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && q && list[0]) choose(list[0]); }} />
            </span>
          </section>
          {list.length > 0 ? (
            <ul>
              {list.map(id => (
                <li key={id}>
                  <button type="button" aria-pressed={id === market} onClick={() => choose(id)}>
                    <Flag id={id} /><span className="menu-name">{MARKETS[id][lang]}</span>
                    {id === 'eg' && <span className="menu-tag">{t('سعر محلي', 'Local price')}</span>}
                    <span className="code">{MARKETS[id].currency}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="note menu-empty">{t('لا توجد دولة بهذا الاسم.', 'No country matches that.')}</p>}
        </div>
      )}
    </div>
  );
}
