import { useEffect } from 'react';
import type { HistoryItem, Language } from '@/lib/types';
import type { LocalizationService } from '@/lib/localization';
import { Hallmark, Icon } from './ui';

interface Props {
  show: boolean;
  history: HistoryItem[];
  language: Language;
  loc: LocalizationService;
  onClose: () => void;
  onOpen: (item: HistoryItem) => void;
  onDelete: (id: number) => void;
  onClear: () => void;
}

export default function HistoryModal({ show, history, language, loc, onClose, onOpen, onDelete, onClear }: Readonly<Props>) {
  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [show, onClose]);

  if (!show) return null;

  const ar = language === 'ar';
  const t = (k: string) => loc.translate(k);
  const dateFmt = new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
  const detail = (h: HistoryItem) => {
    const f = h.form;
    if (f.calcType === 'moneyToGold') return loc.formatPrice(Number(f.budget.replace(/,/g, '')));
    const piece = /pound|ingot|ounce/.test(f.productId);
    return piece ? loc.pieces(Number(f.pieces)) : `${f.pieces} × ${f.weight} ${t('g')}`;
  };
  const value = (h: HistoryItem) => h.unit === 'EGP'
    ? <><span className="num">{loc.formatAmount(h.value)}</span><span className="unit">{t('EGP')}</span></>
    : <><span className="num">{loc.formatGrams(h.value)}</span><span className="unit">{t('g')}</span></>;

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="historyModalTitle"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet">
        <div className="sheet-head">
          <h2 id="historyModalTitle" className="panel-title">{ar ? 'الحسابات المحفوظة' : 'Saved calculations'}</h2>
          <div className="sheet-tools">
            {history.length > 0 && (
              <button type="button" className="btn btn-quiet btn-sm"
                onClick={() => { if (window.confirm(ar ? 'حذف كل الحسابات المحفوظة؟' : 'Delete all saved calculations?')) onClear(); }}>
                {ar ? 'حذف الكل' : 'Clear all'}
              </button>
            )}
            <button type="button" className="icon-btn" aria-label={ar ? 'إغلاق' : 'Close'} onClick={onClose} autoFocus>
              <Icon name="close" />
            </button>
          </div>
        </div>

        <div className="sheet-body">
          {history.length === 0 ? (
            <p className="empty">{ar ? 'لا توجد حسابات محفوظة بعد. احسب ثم اضغط حفظ.' : 'Nothing saved yet. Calculate, then press Save.'}</p>
          ) : (
            <>
              <p className="sheet-hint">{ar ? 'اضغط على حساب لفتحه بأسعار اليوم.' : 'Tap one to open it at today’s prices.'}</p>
              <ul className="history-list">
                {history.map(h => (
                  <li key={h.id} className="history-item">
                    <button type="button" className="history-open" onClick={() => onOpen(h)}>
                      <span className="history-main">
                        <Hallmark karat={h.karat.replace('k', '') as '18' | '21' | '24'} />
                        <span>
                          <span className="history-product">
                            {loc.productName(h.productName)}
                            <span className="history-kind">{h.form.calcType === 'goldToMoney' ? (ar ? ' · بيع' : ' · sell value') : (ar ? ' · شراء' : ' · buys')}</span>
                          </span>
                          <span className="history-meta">
                            <bdi>{detail(h)}</bdi>
                            {' · '}
                            <time dateTime={h.timestamp}>{dateFmt.format(new Date(h.timestamp))}</time>
                          </span>
                        </span>
                      </span>
                      <bdi className="history-value">{value(h)}</bdi>
                    </button>
                    <button type="button" className="icon-btn" aria-label={ar ? 'حذف' : 'Delete'} onClick={() => onDelete(h.id)}>
                      <Icon name="close" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
