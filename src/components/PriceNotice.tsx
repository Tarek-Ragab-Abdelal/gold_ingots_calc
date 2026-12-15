'use client';

import { useApp } from './AppProvider';

/** Says so when the prices on screen are old or an estimate. Silent otherwise. */
export default function PriceNotice() {
  const { t, loc, market, isBoard, failed, ready, refreshing, refresh, now, snapshot } = useApp();
  if (!ready || !failed) return null;
  const ago = loc.ago(now - snapshot.fetchedAt);
  return (
    <div className="notice" role="status">
      <p>
        {market === 'eg' && !isBoard
          ? t('تعذّر الوصول إلى لوحة BTC. هذه أسعار تقديرية من السعر العالمي، والسعر المحلي أعلى قليلاً.', 'BTC’s board can’t be reached. These are estimates from the world price, and local prices run a little higher.')
          : t(`تعذّر تحديث الأسعار. هذه آخر أسعار محفوظة، ${ago}.`, `Prices couldn’t be updated. These are the last saved ones, from ${ago}.`)}
      </p>
      <button type="button" className="quiet-button" disabled={refreshing} onClick={refresh}>
        {refreshing ? t('جارٍ التحديث', 'Updating') : t('حاول مجدداً', 'Try again')}
      </button>
    </div>
  );
}
