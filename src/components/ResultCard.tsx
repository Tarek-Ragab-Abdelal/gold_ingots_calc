import type { CalculationResult } from '@/lib/types';
import type { LocalizationService } from '@/lib/localization';
import { Hallmark, Icon, karatOf } from './ui';

interface Props {
  result: CalculationResult;
  language: string;
  loc: LocalizationService;
  onCopy: () => void;
}

/** A receipt line: label at the start, figure at the end, isolated so units never flip. */
function Line({ label, value, unit, strong }: Readonly<{ label: string; value: string; unit?: string; strong?: boolean }>) {
  return (
    <div className={strong ? 'line line-total' : 'line'}>
      <dt>{label}</dt>
      <dd>
        <bdi>
          <span className="num">{value}</span>
          {unit && <span className="unit">{unit}</span>}
        </bdi>
      </dd>
    </div>
  );
}

export default function ResultCard({ result, language, loc, onCopy }: Readonly<Props>) {
  const ar = language === 'ar';
  const t = (k: string) => loc.translate(k);
  const money = (n: number) => ({ value: loc.formatAmount(n), unit: t('EGP') });
  const grams = (n: number, d = 2) => ({ value: loc.formatNumber(n, d), unit: t('g') });
  const pieces = (n: number) => ({ value: loc.formatNumber(n, 0), unit: t('pieces') });
  const asText = (p: { value: string; unit: string }) => `${p.value} ${p.unit}`;
  const itemName = (name: string) => {
    const bar = /^(\d+(?:\.\d+)?)g Gold Bar$/.exec(name);
    if (!bar) return t(name);
    return ar ? `سبيكة ${bar[1]} جم` : `${bar[1]} g bar`;
  };
  const karat = karatOf(result.product);
  const fee = result.feePercent > 0
    ? `${t('Fee')} (${loc.formatNumber(result.feePercent, result.feePercent % 1 ? 2 : 0)}%)`
    : t('Fee');

  return (
    <section className="receipt" id="calculationResults" aria-labelledby="receipt-title" aria-live="polite">
      <header className="receipt-head">
        <div className="receipt-product">
          {karat && <Hallmark karat={karat} />}
          <div>
            <h2 id="receipt-title" className="receipt-title">{t(result.product)}</h2>
            <p className="receipt-meta">
              {result.type === 'goldToMoney' ? (
                <>
                  <bdi>{loc.formatNumber(result.quantity, result.quantity % 1 ? 2 : 0)} {t('pieces')}</bdi>
                  {' · '}
                  <bdi>{asText(grams(result.totalWeightG))}</bdi>
                </>
              ) : (
                <>
                  {ar ? 'ميزانية ' : 'Budget '}
                  <bdi>{loc.formatPrice(result.moneyAmount)}</bdi>
                </>
              )}
            </p>
          </div>
        </div>
        <button type="button" className="btn btn-quiet btn-sm" onClick={onCopy}>
          <Icon name="copy" />
          <span>{ar ? 'نسخ' : 'Copy'}</span>
        </button>
      </header>

      {result.type === 'goldToMoney' ? (
        <div className="receipt-cols">
          <div className="receipt-col">
            <h3 className="receipt-col-title">{t('Buy (You pay)')}</h3>
            <dl>
              <Line label={t('Unit Price')} {...money(result.buyPrice)} />
              <Line label={t('Total Value')} {...money(result.totalBuyValue)} />
              <Line label={fee} {...money(result.buyFeeAmount)} />
              <Line label={t('Final Cost')} {...money(result.finalBuyValue)} strong />
            </dl>
          </div>
          <div className="receipt-col">
            <h3 className="receipt-col-title">{t('Sell (You get)')}</h3>
            <dl>
              <Line label={t('Unit Price')} {...money(result.sellPrice)} />
              <Line label={t('Total Value')} {...money(result.totalSellValue)} />
              <Line label={fee} {...money(result.sellFeeAmount)} />
              <Line label={t('Final Amount')} {...money(result.finalSellValue)} strong />
            </dl>
          </div>
        </div>
      ) : (
        <>
          <div className="receipt-cols">
            <div className="receipt-col">
              <h3 className="receipt-col-title">{t('Buy (You pay)')}</h3>
              <dl>
                <Line label={t('Unit Price')} {...money(result.buyPrice)} />
                <Line label={fee} {...money(result.buyFeeAmount)} />
                {result.buyWholePieces > 0 && (
                  <Line label={t('Weight total')} {...grams(result.buyGramsObtained)} />
                )}
                {result.buyRemainder > 0.005 && (
                  <Line label={t('Remaining Amount')} {...money(result.buyRemainder)} />
                )}
                <Line
                  label={t('You Can Get')}
                  {...(result.buyWholePieces > 0 ? pieces(result.buyWholePieces) : grams(result.buyGramsObtained, 3))}
                  strong
                />
              </dl>
            </div>
            <div className="receipt-col">
              <h3 className="receipt-col-title">{t('Sell (You get)')}</h3>
              <dl>
                <Line label={t('Unit Price')} {...money(result.sellPrice)} />
                {result.sellWholePieces > 0 && (
                  <Line label={t('Weight total')} {...grams(result.sellGramsObtained)} />
                )}
                {result.sellRemainder > 0.005 && (
                  <Line label={t('Remaining Amount')} {...money(result.sellRemainder)} />
                )}
                <Line
                  label={t('Gold Equivalent')}
                  {...(result.sellWholePieces > 0 ? pieces(result.sellWholePieces) : grams(result.sellGramsObtained, 3))}
                  strong
                />
              </dl>
            </div>
          </div>

          {result.breakdown && result.breakdown.length > 0 && (
            <div className="breakdown">
              <h3 className="receipt-col-title">{t('Optimal Purchase')}</h3>
              <ul className="breakdown-list">
                {result.breakdown.map((item, i) => (
                  <li key={i} className="breakdown-item">
                    <div className="breakdown-main">
                      <span className="breakdown-name">
                        {itemName(item.productName)}
                        <bdi className="breakdown-qty num" dir="ltr">× {loc.formatNumber(item.quantity, 0)}</bdi>
                      </span>
                      <bdi>
                        <span className="num">{loc.formatAmount(item.total_cost)}</span>
                        <span className="unit">{t('EGP')}</span>
                      </bdi>
                    </div>
                    <div className="breakdown-sub">
                      <bdi>{loc.formatNumber(item.weight_grams, 2)} {t('g')}</bdi>
                      {' · '}
                      {t('Fee')} <bdi>{loc.formatAmount(item.fee_per_gram)} {t('EGP')} {t('per gram')}</bdi>
                    </div>
                  </li>
                ))}
              </ul>
              <dl>
                <Line
                  label={t('Remaining Money')}
                  {...money(result.breakdown[result.breakdown.length - 1]!.remaining_money)}
                />
              </dl>
            </div>
          )}
        </>
      )}
    </section>
  );
}
