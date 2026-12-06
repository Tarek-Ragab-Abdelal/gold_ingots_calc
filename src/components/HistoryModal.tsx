import { useEffect } from 'react';
import type { HistoryItem, Language } from '@/lib/types';
import type { LocalizationService } from '@/lib/localization';
import { Hallmark, Icon, karatOf } from './ui';

interface Props {
  show: boolean;
  history: HistoryItem[];
  language: Language;
  loc: LocalizationService;
  onClose: () => void;
}

export default function HistoryModal({
  show,
  history,
  language,
  loc,
  onClose,
}: Readonly<Props>) {
  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show, onClose]);

  if (!show) return null;

  const ar = language === 'ar';
  const t = (k: string) => loc.translate(k);
  const dateFmt = new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="historyModalTitle"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet">
        <div className="sheet-head">
          <h2 id="historyModalTitle" className="panel-title">
            {ar ? 'الحسابات المحفوظة' : 'Saved calculations'}
          </h2>
          <button type="button" className="icon-btn" aria-label={ar ? 'إغلاق' : 'Close'} onClick={onClose} autoFocus>
            <Icon name="close" />
          </button>
        </div>

        <div className="sheet-body">
          {history.length === 0 ? (
            <p className="empty">{ar ? 'لا توجد حسابات محفوظة بعد. احسب ثم اضغط حفظ.' : 'Nothing saved yet. Calculate, then press Save.'}</p>
          ) : (
            <ul className="history-list">
              {history.map(h => {
                const karat = karatOf(h.product);
                return (
                  <li key={h.id} className="history-item">
                    <div className="history-main">
                      {karat && <Hallmark karat={karat} />}
                      <div>
                        <div className="history-product">{t(h.product)}</div>
                        <div className="history-meta">
                          {h.type === 'goldToMoney'
                            ? <bdi>{loc.formatNumber(h.quantity ?? 0, (h.quantity ?? 0) % 1 ? 2 : 0)} {t('pieces')}</bdi>
                            : <bdi>{loc.formatPrice(h.moneyAmount ?? 0)}</bdi>}
                          {' · '}
                          <time dateTime={new Date(h.timestamp).toISOString()}>{dateFmt.format(new Date(h.timestamp))}</time>
                        </div>
                      </div>
                    </div>
                    <bdi className="history-value">
                      {h.type === 'goldToMoney' ? (
                        <><span className="num">{loc.formatAmount(h.finalBuyValue ?? h.totalBuyValue ?? 0)}</span><span className="unit">{t('EGP')}</span></>
                      ) : h.buyWholePieces ? (
                        <><span className="num">{loc.formatNumber(h.buyWholePieces, 0)}</span><span className="unit">{t('pieces')}</span></>
                      ) : (
                        <><span className="num">{loc.formatNumber(h.buyGramsObtained ?? 0, 3)}</span><span className="unit">{t('g')}</span></>
                      )}
                    </bdi>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
