import type { GoldProduct, Language } from '@/lib/types';
import type { LocalizationService } from '@/lib/localization';
import { Hallmark, Icon, type Karat } from './ui';

interface Props {
  language: Language;
  goldPrices: GoldProduct[];
  exchangeRate: number | null;
  showApiWarning: boolean;
  isFetchingFresh: boolean;
  loading: boolean;
  loc: LocalizationService;
  onRefresh: () => void;
  onRefreshExchangeRate: () => void;
}

/** The live price board: buy and sell per gram for each karat, like a dealer's counter board. */
export default function PriceCards({
  language,
  goldPrices,
  exchangeRate,
  showApiWarning,
  isFetchingFresh,
  loading,
  loc,
  onRefresh,
  onRefreshExchangeRate,
}: Readonly<Props>) {
  const ar = language === 'ar';
  const busy = isFetchingFresh || loading;

  const rows: { karat: Karat; product?: GoldProduct }[] = [
    { karat: '24', product: goldPrices.find(p => p.name.toLowerCase().includes('24k')) },
    { karat: '21', product: goldPrices.find(p => p.name.toLowerCase().includes('21k')) },
  ];

  return (
    <section className="board" aria-labelledby="board-title">
      <div className="board-head">
        <div>
          <h2 id="board-title" className="board-title">{ar ? 'سعر الجرام اليوم' : 'Gold price per gram'}</h2>
          <p className="board-sub" aria-live="polite">
            {busy
              ? (ar ? 'جاري التحديث…' : 'Updating…')
              : (ar ? 'بالجنيه المصري، يتحدث كل 5 دقائق' : 'In EGP, refreshed every 5 minutes')}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          onClick={onRefresh}
          disabled={busy}
          aria-label={ar ? 'تحديث أسعار الذهب' : 'Refresh gold prices'}
        >
          <Icon name="refresh" className={busy ? 'spin' : undefined} />
          <span>{ar ? 'تحديث' : 'Refresh'}</span>
        </button>
      </div>

      <table className="board-table">
        <thead>
          <tr>
            <th scope="col"><span className="sr-only">{ar ? 'العيار' : 'Karat'}</span></th>
            <th scope="col">{ar ? 'شراء' : 'Buy'}</th>
            <th scope="col">{ar ? 'بيع' : 'Sell'}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ karat, product }) => (
            <tr key={karat}>
              <th scope="row">
                <span className="board-karat">
                  <Hallmark karat={karat} />
                  <span className="board-karat-name">{ar ? `عيار ${karat}` : `${karat} karat`}</span>
                </span>
              </th>
              <td className="num board-buy">{product ? loc.formatAmount(product.ask) : '--'}</td>
              <td className="num board-sell">{product ? loc.formatAmount(product.bid) : '--'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {showApiWarning && (
        <p className="board-note" role="status">
          <Icon name="alert" />
          <span>{loc.translate('Fallback API Warning')}</span>
        </p>
      )}

      {exchangeRate !== null && (
        <div className="board-foot">
          <span className="board-rate">
            <span>{ar ? 'سعر الدولار' : 'USD/EGP'}</span>
            <bdi className="num">{loc.formatAmount(exchangeRate)}</bdi>
          </span>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={onRefreshExchangeRate}
            disabled={loading}
            aria-label={ar ? 'تحديث سعر الدولار' : 'Refresh exchange rate'}
            title={ar ? 'تحديث سعر الدولار' : 'Refresh exchange rate'}
          >
            <Icon name="refresh" size={14} />
          </button>
        </div>
      )}
    </section>
  );
}
