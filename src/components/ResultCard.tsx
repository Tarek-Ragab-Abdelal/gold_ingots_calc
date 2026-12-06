import type { CalculationResult, GoldToMoneyResult, MoneyToGoldResult } from '@/lib/types';
import type { LocalizationService } from '@/lib/localization';
import { Hallmark, Icon } from './ui';

interface Props {
  result: CalculationResult;
  language: string;
  loc: LocalizationService;
  onCopy: () => void;
}

const karatNum = (k: string) => k.replace('k', '') as '18' | '21' | '24';

/** A receipt line: label at the start, figure at the end, isolated so units never flip. */
function Line({ label, value, unit, strong, note }: Readonly<{ label: string; value: string; unit?: string; strong?: boolean; note?: string }>) {
  return (
    <div className={strong ? 'line line-total' : 'line'}>
      <dt>
        {label}
        {note && <span className="line-note">{note}</span>}
      </dt>
      <dd>
        <bdi>
          <span className="num">{value}</span>
          {unit && <span className="unit">{unit}</span>}
        </bdi>
      </dd>
    </div>
  );
}

function GoldToMoney({ r, loc, ar }: Readonly<{ r: GoldToMoneyResult; loc: LocalizationService; ar: boolean }>) {
  const t = (k: string) => loc.translate(k);
  const egp = (n: number) => ({ value: loc.formatAmount(n), unit: t('EGP') });
  const isPiece = r.product.kind === 'piece';
  const feeNote = r.fee?.source === 'live' && r.fee.basis
    ? (ar ? `تقدير من سعر ${loc.productName(r.fee.basis)}` : `estimated from the ${loc.productName(r.fee.basis)} price`)
    : r.fee?.source === 'custom' ? (ar ? 'المصنعية التي كتبتها' : 'the fee you entered')
    : r.fee?.source === 'none' ? (ar ? 'غير محسوبة' : 'not included') : undefined;
  return (
    <div className="receipt-cols">
      <div className="receipt-col">
        <h3 className="receipt-col-title">{ar ? 'لو اشتريت' : 'If you buy'}</h3>
        <dl>
          {isPiece ? (
            <>
              <Line label={ar ? 'سعر القطعة' : 'Price per piece'} {...egp(r.product.ask)} />
              {r.workmanship > 0.005 && (
                <Line label={ar ? 'منها مصنعية' : 'Of which workmanship'} {...egp(r.workmanship)} />
              )}
            </>
          ) : (
            <>
              <Line label={ar ? 'سعر الذهب' : 'Gold value'} {...egp(r.goldValue)}
                note={`${loc.formatGrams(r.totalWeight)} ${t('g')} × ${loc.formatAmount(r.product.ask)}`} />
              <Line label={ar ? 'المصنعية' : 'Workmanship'} {...egp(r.workmanship)} note={feeNote} />
            </>
          )}
          <Line label={ar ? 'تدفع' : 'You pay'} {...egp(r.buyTotal)} strong />
        </dl>
      </div>
      <div className="receipt-col">
        <h3 className="receipt-col-title">{ar ? 'لو بعت' : 'If you sell'}</h3>
        <dl>
          <Line label={isPiece ? (ar ? 'سعر بيع القطعة' : 'Sell price per piece') : (ar ? 'سعر بيع الجرام' : 'Sell price per gram')}
            {...egp(r.product.bid)} />
          <Line label={ar ? 'تحصل على' : 'You get'} {...egp(r.sellTotal)} strong
            note={isPiece ? undefined : (ar ? 'المصنعية لا تُسترد' : 'workmanship isn’t refunded')} />
        </dl>
      </div>
      <p className="receipt-foot">
        {ar ? 'الفرق بين الشراء والبيع: ' : 'Buy and sell back right away and you lose '}
        <bdi className="num">{loc.formatPrice(r.buyTotal - r.sellTotal)}</bdi>
        {r.buyTotal > 0 && <> (<bdi className="num">{loc.formatNumber(((r.buyTotal - r.sellTotal) / r.buyTotal) * 100, 1)}%</bdi>)</>}
      </p>
    </div>
  );
}

function MoneyToGold({ r, loc, ar }: Readonly<{ r: MoneyToGoldResult; loc: LocalizationService; ar: boolean }>) {
  const t = (k: string) => loc.translate(k);
  const egp = (n: number) => ({ value: loc.formatAmount(n), unit: t('EGP') });

  if (r.cheapest) {
    return (
      <p className="receipt-empty">
        {ar
          ? <>المبلغ لا يكفي لأرخص قطعة: {loc.productName(r.cheapest.name)} بسعر <bdi className="num">{loc.formatPrice(r.cheapest.ask)}</bdi>. جرّب الشراء بالجرام.</>
          : <>That’s not enough for the cheapest piece, the {loc.productName(r.cheapest.name)} at <bdi className="num">{loc.formatPrice(r.cheapest.ask)}</bdi>. Try buying by the gram.</>}
      </p>
    );
  }

  return (
    <>
      <dl className="receipt-hero">
        <Line label={ar ? 'تحصل على' : 'You get'} value={loc.formatGrams(r.grams)} unit={t('g')} strong
          note={r.mode !== 'grams' ? loc.pieces(r.pieces) : undefined} />
      </dl>

      {r.items.length > 0 && (
        <div className="breakdown">
          <h3 className="receipt-col-title">{r.mode === 'mix' ? (ar ? 'أفضل توزيع للقطع' : 'Best mix of pieces') : (ar ? 'القطع' : 'Pieces')}</h3>
          <ul className="breakdown-list">
            {r.items.map(item => (
              <li key={item.product.id} className="breakdown-item">
                <div className="breakdown-main">
                  <span className="breakdown-name">
                    {loc.productName(item.product.name)}
                    <bdi className="breakdown-qty num" dir="ltr">× {item.count}</bdi>
                  </span>
                  <bdi>
                    <span className="num">{loc.formatAmount(item.cost)}</span>
                    <span className="unit">{t('EGP')}</span>
                  </bdi>
                </div>
                <div className="breakdown-sub">
                  <bdi>{loc.formatAmount(item.product.ask)} {t('EGP')}</bdi> {ar ? 'للقطعة' : 'each'}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <dl className="receipt-summary">
        {r.mode === 'grams' ? (
          <>
            <Line label={ar ? 'سعر الذهب' : 'Gold value'} {...egp(r.grams * r.product.ask)}
              note={`${loc.formatAmount(r.product.ask)} ${t('EGP')} ${t('per gram')}`} />
            <Line label={ar ? 'المصنعية' : 'Workmanship'} {...egp(r.workmanship)}
              note={r.fee?.source === 'live' && r.fee.basis
                ? (ar ? `تقدير من سعر ${loc.productName(r.fee.basis)}` : `estimated from the ${loc.productName(r.fee.basis)} price`)
                : r.fee?.source === 'none' ? (ar ? 'غير محسوبة' : 'not included') : undefined} />
          </>
        ) : (
          <>
            <Line label={ar ? 'تدفع' : 'You pay'} {...egp(r.spent)} />
            {r.workmanship > 0.005 && <Line label={ar ? 'منها مصنعية' : 'Of which workmanship'} {...egp(r.workmanship)} />}
            <Line label={ar ? 'يتبقى معك' : 'Money left'} {...egp(r.left)} />
          </>
        )}
        <Line label={ar ? 'لو بعته فوراً تحصل على' : 'Sell it back right away for'} {...egp(r.sellBack)} />
      </dl>
    </>
  );
}

export default function ResultCard({ result, language, loc, onCopy }: Readonly<Props>) {
  const ar = language === 'ar';
  const t = (k: string) => loc.translate(k);
  const r = result;
  const meta = r.type === 'goldToMoney'
    ? (r.product.kind === 'piece'
      ? `${loc.pieces(r.pieces)} · ${loc.formatGrams(r.totalWeight)} ${t('g')}`
      : `${loc.pieces(r.pieces)} × ${loc.formatGrams(r.weightPerPiece)} ${t('g')} = ${loc.formatGrams(r.totalWeight)} ${t('g')}`)
    : `${ar ? 'ميزانية' : 'Budget'} ${loc.formatPrice(r.budget)}`;

  return (
    <section className="receipt" id="calculationResults" aria-labelledby="receipt-title" aria-live="polite">
      <header className="receipt-head">
        <div className="receipt-product">
          <Hallmark karat={karatNum(r.product.karat)} />
          <div>
            <h2 id="receipt-title" className="receipt-title">{loc.productName(r.product.name)}</h2>
            <p className="receipt-meta"><bdi>{meta}</bdi></p>
          </div>
        </div>
        <button type="button" className="btn btn-quiet btn-sm" onClick={onCopy}>
          <Icon name="copy" />
          <span>{ar ? 'نسخ' : 'Copy'}</span>
        </button>
      </header>
      {r.type === 'goldToMoney'
        ? <GoldToMoney r={r} loc={loc} ar={ar} />
        : <MoneyToGold r={r} loc={loc} ar={ar} />}
    </section>
  );
}
