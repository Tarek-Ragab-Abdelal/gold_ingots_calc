'use client';

import { useEffect, useRef } from 'react';
import { useGoldCalculator } from '@/hooks/useGoldCalculator';
import AppHeader from './AppHeader';
import CalculatorSection from './CalculatorSection';
import ResultCard from './ResultCard';
import PriceCards from './PriceCards';
import HistoryModal from './HistoryModal';
import AppFooter from './AppFooter';

export default function GoldCalculatorApp() {
  const s = useGoldCalculator();
  const ar = s.language === 'ar';

  // After a calculation, bring the receipt into view if it landed below the fold
  // (on a phone it always does). Skip a result that was already there on mount.
  const seenResult = useRef(s.result);
  useEffect(() => {
    if (!s.result || s.result === seenResult.current) return;
    seenResult.current = s.result;
    const el = document.getElementById('calculationResults');
    if (!el) return;
    const { top } = el.getBoundingClientRect();
    if (top < window.innerHeight * 0.6) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, [s.result]);

  return (
    <div className="app">
      <AppHeader
        language={s.language}
        theme={s.theme}
        onToggleLanguage={s.toggleLanguage}
        onToggleTheme={s.toggleTheme}
      />

      <main className="page">
        <div className="page-intro">
          <h1 className="page-title">
            {ar ? 'احسب قيمة ذهبك بأسعار اليوم' : 'Price your gold at today’s rate'}
          </h1>
          <p className="page-lede">
            {ar
              ? 'سعر الشراء والبيع والمصنعية للسبائك والجنيهات وعيارات 18 و21 و24 في مصر.'
              : 'Buy and sell value, with workmanship fees, for ingots, gold pounds and 18K, 21K and 24K gold in Egypt.'}
          </p>
        </div>

        <div className="workspace">
          <div className="workspace-prices">
            {s.shouldShowFullScreenLoader ? (
              <div className="board board-loading" role="status">
                <span className="spinner" aria-hidden="true" />
                <span>{s.loadingMsg || (ar ? 'جاري تحميل الأسعار…' : 'Loading prices…')}</span>
              </div>
            ) : (
              <PriceCards
                language={s.language}
                goldPrices={s.goldPrices}
                exchangeRate={s.exchangeRate}
                showApiWarning={s.showApiWarning}
                isFetchingFresh={s.isFetchingFresh}
                loading={s.loading}
                loc={s.loc}
                onRefresh={() => s.fetchPrices(true)}
                onRefreshExchangeRate={s.refreshExchangeRate}
              />
            )}
          </div>

          <div className="workspace-main">
            <CalculatorSection
              language={s.language}
              goldPrices={s.goldPrices}
              loc={s.loc}
              calcType={s.calcType}
              selectedProduct={s.selectedProduct}
              quantity={s.quantity}
              weightPerPiece={s.weightPerPiece}
              moneyAmount={s.moneyAmount}
              preference={s.preference}
              custom18kFee={s.custom18kFee}
              autoFeeLabel={s.autoFeeLabel}
              onCalcTypeChange={s.setCalcType}
              onSelectedProductChange={s.setSelectedProduct}
              onQuantityChange={s.setQuantity}
              onWeightPerPieceChange={s.setWeightPerPiece}
              onMoneyAmountChange={s.setMoneyAmount}
              onPreferenceChange={s.setPreference}
              onCustom18kFeeChange={s.setCustom18kFee}
              onCalculate={s.calculate}
              onSave={s.saveResult}
              onShowHistory={s.openHistory}
              onShare={s.share}
            />

            {s.result && (
              <ResultCard
                result={s.result}
                language={s.language}
                loc={s.loc}
                onCopy={s.copyResult}
              />
            )}
          </div>
        </div>
      </main>

      <AppFooter language={s.language} />

      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {s.toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>{t.message}</div>
        ))}
      </div>

      <HistoryModal
        show={s.showHistory}
        history={s.history}
        language={s.language}
        loc={s.loc}
        onClose={() => s.setShowHistory(false)}
      />
    </div>
  );
}
