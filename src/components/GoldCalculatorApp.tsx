'use client';

import { useEffect } from 'react';
import { useGoldCalculator } from '@/hooks/useGoldCalculator';
import AppHeader from './AppHeader';
import CalculatorSection from './CalculatorSection';
import ResultCard from './ResultCard';
import PriceCards from './PriceCards';
import HistoryModal from './HistoryModal';
import AppFooter from './AppFooter';

/** Bring the receipt into view if it sits below the fold (on a phone it does). */
function revealResult() {
  setTimeout(() => {
    const el = document.getElementById('calculationResults');
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.6) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, 60);
}

export default function GoldCalculatorApp() {
  const s = useGoldCalculator();
  const ar = s.language === 'ar';

  // Installable and usable offline: the service worker caches the app shell.
  useEffect(() => {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  return (
    <div className="app">
      <AppHeader language={s.language} theme={s.theme} onToggleLanguage={s.toggleLanguage} onToggleTheme={s.toggleTheme} />

      <main className="page">
        <div className="page-intro">
          <h1 className="page-title">{ar ? 'احسب قيمة ذهبك بأسعار اليوم' : 'Price your gold at today’s rate'}</h1>
          <p className="page-lede">
            {ar
              ? 'سعر الشراء والبيع والمصنعية للسبائك والجنيهات وعيارات 18 و21 و24 في مصر، من لوحة أسعار BTC.'
              : 'Buy and sell value, with workmanship, for ingots, gold pounds and 18K, 21K and 24K gold in Egypt, from BTC’s live board.'}
          </p>
        </div>

        <div className="workspace">
          <div className="workspace-prices">
            <PriceCards language={s.language} snapshot={s.snapshot} usdEgp={s.usdEgp} status={s.status}
              now={s.now} loc={s.loc} onRefresh={() => s.refresh(true)} />
          </div>

          <div className="workspace-main">
            <CalculatorSection
              language={s.language} loc={s.loc} products={s.products} form={s.form}
              product={s.product} hasPiecesForKarat={s.hasPiecesForKarat} errors={s.errors}
              onChange={s.updateForm}
              onCalculate={() => { if (s.submit()) revealResult(); }}
              onSave={s.save} onShowHistory={s.openHistory} onShare={s.share}
            />
            {s.result && <ResultCard result={s.result} language={s.language} loc={s.loc} onCopy={s.copyResult} />}
          </div>
        </div>
      </main>

      <AppFooter language={s.language} />

      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {s.toasts.map(t => <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>)}
      </div>

      <HistoryModal
        show={s.showHistory} history={s.history} language={s.language} loc={s.loc}
        onClose={() => s.setShowHistory(false)}
        onOpen={item => { s.restoreHistory(item); revealResult(); }}
        onDelete={s.deleteHistory} onClear={s.clearAllHistory}
      />
    </div>
  );
}
