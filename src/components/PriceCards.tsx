import type { Language, PriceSnapshot } from '@/lib/types';
import type { LocalizationService } from '@/lib/localization';
import type { PriceStatus } from '@/hooks/useGoldCalculator';
import { Hallmark, Icon } from './ui';

interface Props {
  language: Language;
  snapshot: PriceSnapshot | null;
  usdEgp: number | null;
  status: PriceStatus;
  now: number;
  loc: LocalizationService;
  onRefresh: () => void;
}

const STALE_MS = 30 * 60 * 1000;

/** The live price board: buy and sell for each karat per gram, and for each coin and ingot. */
export default function PriceCards({ language, snapshot, usdEgp, status, now, loc, onRefresh }: Readonly<Props>) {
  const ar = language === 'ar';
  const busy = status === 'loading';
  const products = snapshot?.products ?? [];
  const grams = products.filter(p => p.kind === 'gram');
  const pieces = products.filter(p => p.kind === 'piece');
  const age = snapshot ? now - snapshot.fetchedAt : 0;
  const stale = snapshot && age > STALE_MS;

  let sub: string;
  if (!snapshot) sub = busy ? (ar ? 'جاري تحميل الأسعار…' : 'Loading prices…') : (ar ? 'تعذّر تحميل الأسعار' : 'Couldn’t load prices');
  else if (busy && stale) sub = ar ? 'جاري التحديث…' : 'Updating…';
  else sub = `${snapshot.source === 'btc' ? 'BTC' : (ar ? 'تقدير' : 'Estimate')} · ${ar ? 'آخر تحديث' : 'updated'} ${loc.ago(age)}`;

  const refreshBtn = (
    <button type="button" className="btn btn-quiet btn-sm" onClick={onRefresh} disabled={busy}
      aria-label={ar ? 'تحديث الأسعار' : 'Refresh prices'}>
      <Icon name="refresh" className={busy ? 'spin' : undefined} />
      <span>{ar ? 'تحديث' : 'Refresh'}</span>
    </button>
  );

  return (
    <section className="board" aria-labelledby="board-title" aria-busy={busy}>
      <div className="board-head">
        <div>
          <h2 id="board-title" className="board-title">{ar ? 'أسعار الذهب اليوم' : 'Gold prices today'}</h2>
          <p className={stale ? 'board-sub board-sub-stale' : 'board-sub'} aria-live="polite">{sub}</p>
        </div>
        {refreshBtn}
      </div>

      {!snapshot && !busy && (
        <p className="board-note" role="alert">
          <Icon name="alert" />
          <span>{ar ? 'تحقق من الاتصال بالإنترنت ثم اضغط تحديث.' : 'Check your connection, then press Refresh.'}</span>
        </p>
      )}

      {!snapshot && busy && (
        <div className="board-loading" role="status"><span className="spinner" aria-hidden="true" /></div>
      )}

      {grams.length > 0 && (
        <table className="board-table">
          <caption className="sr-only">{ar ? 'سعر الجرام بالجنيه' : 'Price per gram in EGP'}</caption>
          <thead>
            <tr>
              <th scope="col">{ar ? 'للجرام، ج.م' : 'Per gram, EGP'}</th>
              <th scope="col">{ar ? 'شراء' : 'Buy'}</th>
              <th scope="col">{ar ? 'بيع' : 'Sell'}</th>
            </tr>
          </thead>
          <tbody>
            {grams.map(p => (
              <tr key={p.id}>
                <th scope="row">
                  <span className="board-karat">
                    <Hallmark karat={p.karat.replace('k', '') as '18' | '21' | '24'} />
                    <span className="board-karat-name">
                      {ar ? `عيار ${p.karat.replace('k', '')}` : `${p.karat.replace('k', '')} karat`}
                      {p.estimated && <span className="board-est">{ar ? 'تقديري' : 'est.'}</span>}
                    </span>
                  </span>
                </th>
                <td className="num board-buy">{loc.formatAmount(p.ask)}</td>
                <td className="num board-sell">{loc.formatAmount(p.bid)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pieces.length > 0 && (
        <details className="board-more">
          <summary>
            <span>{ar ? 'الجنيهات والسبائك' : 'Coins and ingots'}</span>
            <span className="board-more-count">{pieces.length}</span>
          </summary>
          <table className="board-table board-table-pieces">
            <caption className="sr-only">{ar ? 'سعر القطعة بالجنيه' : 'Price per piece in EGP'}</caption>
            <thead>
              <tr>
                <th scope="col">{ar ? 'للقطعة، ج.م' : 'Per piece, EGP'}</th>
                <th scope="col">{ar ? 'شراء' : 'Buy'}</th>
                <th scope="col">{ar ? 'بيع' : 'Sell'}</th>
              </tr>
            </thead>
            <tbody>
              {pieces.map(p => (
                <tr key={p.id}>
                  <th scope="row" className="board-piece-name">{loc.productName(p.name)}</th>
                  <td className="num">{loc.formatAmount(p.ask)}</td>
                  <td className="num board-sell">{loc.formatAmount(p.bid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}

      {snapshot?.source === 'spot' && (
        <p className="board-note" role="status">
          <Icon name="alert" />
          <span>{ar
            ? 'أسعار BTC غير متاحة الآن. هذه تقديرات من السعر العالمي وسعر الدولار، والأسعار المحلية عادة أعلى قليلاً.'
            : 'BTC prices aren’t available right now. These are estimates from the world gold price and the dollar rate; local prices usually run a little higher.'}</span>
        </p>
      )}

      {usdEgp !== null && (
        <div className="board-foot">
          <span className="board-rate">
            <span>{ar ? 'سعر الدولار' : 'USD/EGP'}</span>
            <bdi className="num">{loc.formatAmount(usdEgp)}</bdi>
          </span>
        </div>
      )}
    </section>
  );
}
