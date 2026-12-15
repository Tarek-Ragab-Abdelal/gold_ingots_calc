'use client';

import { gramProductFor, moneyToGold } from '@/lib/calculator';
import { MARKETS } from '@/lib/markets';
import { amount, groupDigits } from '@/lib/numbers';
import { useApp } from './AppProvider';
import { Answer, Chips, Line, NumberInput, Roll, Segmented, useKaratName } from './ui';

export default function BudgetTool() {
  const { t, loc, market, currency, money, products, isBoard, inputs, update, show, typed, builtRates } = useApp();
  const karat = useKaratName();
  const text = show(inputs.budget);
  const budget = amount(text);
  // Round amounts people think in, in their own currency.
  const rate = builtRates[MARKETS[market].currency]! / builtRates.EGP!;
  const amounts = [50000, 100000, 250000, 500000].map(x => (market === 'eg' ? x : Number((x * rate).toPrecision(1))));

  const pounds = inputs.budgetBuys === 'pounds';
  const target = gramProductFor(products, isBoard && !pounds ? '24k' : '21k')!;
  const mix = isBoard && budget > 0 ? moneyToGold(target, products, budget, 'pieces', null) : null;
  const grams = products.filter(p => p.kind === 'gram');

  return (
    <>
      <div className="pane">
        <NumberInput label={t('ميزانيتك', 'Your budget')} value={text} unit={currency} onChange={v => update({ budget: typed(v) })} />
        <Chips label={t('مبالغ شائعة', 'Common amounts')} value={budget} onChange={v => update({ budget: typed(groupDigits(String(v))) })}
          options={amounts.map(a => ({ value: a, label: loc.formatBrief(a) }))} />
        {isBoard && (
          <Segmented label={t('تشتري', 'You want')} value={inputs.budgetBuys} onChange={budgetBuys => update({ budgetBuys })}
            options={[{ value: 'ingots', label: t('سبائك', 'Ingots') }, { value: 'pounds', label: t('جنيهات ذهب', 'Gold pounds') }]}
            help={t('السبائك عيار 24 والجنيه عيار 21. الأسعار شاملة المصنعية.', 'Ingots are 24K and the gold pound is 21K. Prices include workmanship.')} />
        )}
      </div>
      <div className="pane pane-result">
        <div className="plate">
          {budget <= 0 ? <p className="plate-prompt">{t('اكتب المبلغ لترى كم تشتري', 'Enter an amount to see what it buys')}</p>
            : mix?.cheapest ? (
              <>
                <p className="plate-prompt">{t('المبلغ أقل من سعر أصغر قطعة', 'This is below the price of the smallest piece')}</p>
                <p>{loc.productName(mix.cheapest.name)}{t('، ', ', ')}<span className="num">{money(mix.cheapest.ask, 0)}</span> {currency}</p>
              </>
            ) : (
              <>
                <p className="note">
                  {mix ? t(`أقصى ذهب ${karat(target.karat)} يمكنك شراؤه`, `The most ${karat(target.karat)} gold you can get`)
                    : t('ذهب عيار 21، قبل المصنعية والضريبة', '21K gold, before workmanship and tax')}
                </p>
                <Answer value={mix ? mix.grams : budget / target.ask} decimals={2} unit={t('جم', 'g')} />
              </>
            )}
        </div>
        <div className="breakdown">
          {mix && mix.items.length > 0 && (
            <dl>
              {mix.items.map(i => (
                <Line key={i.product.id} label={<><span className="num">{i.count}</span> × {loc.productName(i.product.name)}</>}>
                  <span className="num">{money(i.cost, 0)}</span>
                </Line>
              ))}
              <Line strong label={t('المدفوع', 'You pay')}><Roll value={mix.spent} decimals={0} /></Line>
              <Line label={t('الباقي معك', 'Left over')}><Roll value={mix.left} decimals={0} /></Line>
              <Line label={t('قيمته لو بعته اليوم', 'If you sell it today')}><Roll value={mix.sellBack} decimals={0} /></Line>
            </dl>
          )}
          {!isBoard && budget > 0 && (
            <dl>
              {grams.map(p => (
                <Line key={p.id} label={loc.productName(p.name)}><Roll value={budget / p.ask} decimals={2} /> {t('جم', 'g')}</Line>
              ))}
            </dl>
          )}
        </div>
      </div>
    </>
  );
}
