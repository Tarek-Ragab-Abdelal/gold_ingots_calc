'use client';

import type { HistoryItem } from '@/lib/types';
import { useApp } from './AppProvider';
import { Icon } from './icons';
import { Hallmark, Sheet } from './ui';

export default function SavedSheet({ open, onClose }: Readonly<{ open: boolean; onClose: () => void }>) {
  const { t, lang, loc, history, openSaved, deleteSaved, clearSaved } = useApp();
  const date = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  const what = (h: HistoryItem) => {
    if (h.form.calcType === 'moneyToGold') return t('ذهب بميزانية', 'Gold on a budget');
    const n = `${h.form.pieces} × `;
    return /pound|ingot|ounce/.test(h.form.productId) ? n + loc.productName(h.productName) : `${n}${h.form.weight} ${t('جم', 'g')} ${loc.productName(h.productName)}`;
  };
  const kind = (h: HistoryItem) => (h.form.calcType === 'moneyToGold' ? t('تشتري', 'Buys') : h.basis === 'buy' ? t('شراء', 'To buy') : t('بيع', 'To sell'));

  return (
    <Sheet open={open} onClose={onClose} title={t('الحسابات المحفوظة', 'Saved calculations')}>
      {history.length === 0 ? <p className="note">{t('لا توجد حسابات محفوظة.', 'Nothing saved.')}</p> : (
        <>
          <p className="note">{t('اضغط على حساب لفتحه بأسعار اليوم.', 'Tap one to open it at today’s prices.')}</p>
          <ul className="saved-list">
            {history.map(h => (
              <li key={h.id}>
                <button type="button" className="saved-open" onClick={() => { openSaved(h); onClose(); }}>
                  <Hallmark karat={h.karat} />
                  <span className="saved-what"><bdi>{what(h)}</bdi><time className="note" dateTime={h.timestamp}>{date.format(new Date(h.timestamp))}</time></span>
                  <span className="saved-value">
                    {h.unit === 'pieces'
                      ? <span>{loc.pieces(h.value)}</span> /* saved before budgets were answered in grams */
                      : <span><span className="num">{h.unit === 'g' ? loc.formatGrams(h.value) : loc.formatAmount(h.value)}</span> {loc.translate(h.unit)}</span>}
                    <span className="note">{kind(h)}</span>
                  </span>
                </button>
                <button type="button" className="icon-button" aria-label={t('حذف', 'Delete')} onClick={() => deleteSaved(h.id)}><Icon name="close" size={16} /></button>
              </li>
            ))}
          </ul>
          <button type="button" className="quiet-button" onClick={() => { if (window.confirm(t('حذف كل الحسابات المحفوظة؟', 'Delete all saved calculations?'))) clearSaved(); }}>
            {t('حذف الكل', 'Delete all')}
          </button>
        </>
      )}
    </Sheet>
  );
}
