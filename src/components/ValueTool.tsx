'use client';

import { useEffect, useRef, useState } from 'react';
import { calculate, estimateFee, findProduct, gramProductFor } from '@/lib/calculator';
import { amount } from '@/lib/numbers';
import { SITE, href } from '@/lib/routes';
import type { FormState, GoldKarat } from '@/lib/types';
import { useApp } from './AppProvider';
import { Icon } from './icons';
import SavedSheet from './SavedSheet';
import { Answer, Chips, Line, NumberInput, Roll, Stepper } from './ui';

// The weights BTC makes ingots in, and what the rest of the gold is usually sold in.
const INGOT_WEIGHTS = [1, 2.5, 5, 10, 20, 31.1, 50, 100];
const JEWELLERY_WEIGHTS = [1, 5, 10, 20];

const karatOf = (id: string): GoldKarat => (/18/.test(id) ? '18k' : /22/.test(id) ? '22k' : /21|pound/.test(id) ? '21k' : '24k');

export default function ValueTool() {
  const { t, lang, loc, market, currency, money, products, isBoard, inputs, update, show, typed, history, save } = useApp();
  const [savedKey, setSavedKey] = useState('');
  const [shared, setShared] = useState<'' | 'copied' | 'failed'>('');
  const [listOpen, setListOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // A piece isn't priced outside Egypt, nor 22K in it: use the closest gold by the gram.
  const karat = karatOf(inputs.productId);
  const product = findProduct(products, inputs.productId) ?? gramProductFor(products, karat) ?? gramProductFor(products, '21k')!;
  const isGram = product.kind === 'gram';
  const fee = show(inputs.fee);
  const form: FormState = {
    calcType: 'goldToMoney', productId: product.id, pieces: inputs.pieces, weight: inputs.weight,
    fee: isGram ? fee : '', budget: '1', buyMode: 'pieces',
  };
  const { result } = calculate(form, products);
  const r = result?.type === 'goldToMoney' ? result : null;
  const estimate = isGram ? estimateFee(products, product, amount(inputs.weight)) : null;
  const known = estimate !== null && estimate.source !== 'none';
  const weights = product.karat === '24k' ? INGOT_WEIGHTS : JEWELLERY_WEIGHTS;
  const key = JSON.stringify([form, market]);

  const onSave = () => {
    if (!r || savedKey === key) return;
    save({
      form, market, basis: 'buy', unit: currencyCode, value: r.buyTotal, productName: product.name, karat: product.karat,
      detail: `${loc.formatGrams(r.pieces)} × ${loc.formatGrams(r.weightPerPiece)} g`,
    });
    setSavedKey(key);
  };
  const currencyCode = market === 'eg' ? 'EGP' : currency;

  const onShare = async () => {
    if (!r) return;
    const url = SITE + href('value', lang, market);
    const what = `${loc.productName(product.name)}${t('، ', ', ')}${loc.formatGrams(r.totalWeight)} ${t('جم', 'g')}`;
    const text = `${what}: ${money(r.buyTotal)} ${currency}${isBoard ? t('، ولو بعته اليوم ', ', sells today for ') + `${money(r.sellTotal)} ${currency}` : ''}`;
    if (navigator.share) {
      navigator.share({ text, url }).catch(() => { /* closed without sharing */ });
      return;
    }
    const ok = await navigator.clipboard.writeText(`${text}\n${url}`).then(() => true, () => false);
    setShared(ok ? 'copied' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShared(''), 1600);
  };

  return (
    <>
      <div className="pane">
        <label className="field">
          <span>{t('المنتج', 'Product')}</span>
          <span className="input">
            {/* A typed workmanship belongs to one product; start fresh on another. */}
            <select value={product.id} onChange={e => update({ productId: e.target.value, fee: typed('') })}>
              {products.filter(p => p.kind === 'gram' || p.karat === '21k').map(p => <option key={p.id} value={p.id}>{loc.productName(p.name)}</option>)}
            </select>
            <span className="input-unit"><Icon name="chevron" size={16} /></span>
          </span>
        </label>
        <div className="pair">
          <Stepper label={t('عدد القطع', 'Pieces')} value={inputs.pieces} whole onChange={pieces => update({ pieces })} />
          {isGram && <NumberInput label={t('وزن القطعة', 'Weight each')} value={inputs.weight} unit={t('جم', 'g')} onChange={weight => update({ weight })} />}
        </div>
        {isGram && (
          <>
            <Chips label={t('أوزان شائعة', 'Common weights')} value={amount(inputs.weight)} onChange={w => update({ weight: String(w) })}
              options={weights.map(w => ({ value: w, label: t(`${w} جم`, `${w} g`) }))} />
            <NumberInput label={t('المصنعية للجرام', 'Workmanship per gram')} value={fee} unit={currency} onChange={v => update({ fee: typed(v) })}
              placeholder="0" auto={known ? money(estimate.perGram) : undefined}
              help={!known
                ? t('ما يضيفه الصائغ فوق سعر الذهب. اسأله عنها واكتبها هنا.', 'What the jeweller adds on top of the gold price. Ask for it and type it here.')
                : product.karat === '18k'
                  ? t('ما يضيفه التاجر فوق سعر الذهب. لا تنشر BTC سعراً لعيار 18، فنقدّرها بـ 2% من سعر الجرام. اكتب رقم التاجر إن عرفته.', 'What the dealer adds on top of the gold price. BTC has no 18K price, so we estimate 2% of the gram price. Type the dealer’s figure if you have it.')
                  : <FeeHelp rates={INGOT_WEIGHTS.map(w => [w, estimateFee(products, product, w).perGram])}
                      source={estimate.source === 'usual'
                        ? t('لوحة BTC غير متاحة الآن، فهذه الأرقام المعتادة في مصر.', 'BTC’s board isn’t available now, so these are the usual figures in Egypt.')
                        : product.karat === '24k'
                          ? t('محسوبة من أسعار سبائك BTC. وزن 1 و2.5 جم تقديري لأنه ليس على لوحتها.', 'Worked out from BTC’s ingot prices. 1 and 2.5 g are estimates, as its board doesn’t list them.')
                          : t('مقدّرة من سعر جنيه BTC، وتقل مع الوزن كما في السبائك.', 'Estimated from BTC’s gold pound, falling with weight as ingots do.')} />} />
          </>
        )}
      </div>
      <div className="pane pane-result">
        <div className="plate">
          {r ? (
            <>
              <p className="note">{isBoard ? t('لو اشتريته اليوم', 'If you buy it today') : t('القيمة قبل الضريبة', 'Value before tax')}</p>
              <Answer value={r.buyTotal} unit={currency} />
            </>
          ) : <p className="plate-prompt">{t('اكتب العدد والوزن لترى القيمة', 'Enter the pieces and weight to see the value')}</p>}
        </div>
        <div className="breakdown">
          {r && (
            <dl>
              <Line label={t('قيمة الذهب', 'Gold value')}><Roll value={r.goldValue} /></Line>
              <Line label={t('المصنعية', 'Workmanship')}><Roll value={r.workmanship} /></Line>
              {isBoard && <Line strong label={t('لو بعته اليوم', 'If you sell it today')}><Roll value={r.sellTotal} /></Line>}
              {isBoard && <Line label={t('الفرق', 'Difference')}><Roll value={r.buyTotal - r.sellTotal} /></Line>}
            </dl>
          )}
          <div className="actions">
            <button type="button" className="action" disabled={!r} onClick={onSave}><Icon name="save" size={17} />{savedKey === key ? t('محفوظ', 'Saved') : t('حفظ', 'Save')}</button>
            <button type="button" className="action" disabled={!r} onClick={onShare}>
              <Icon name="share" size={17} />
              {shared === 'copied' ? t('نُسخ', 'Copied') : shared === 'failed' ? t('تعذّر النسخ', 'Couldn’t copy') : t('مشاركة', 'Share')}
            </button>
            {history.length > 0 && (
              <button type="button" className="action action-list" aria-label={t(`الحسابات المحفوظة، ${history.length}`, `Saved calculations, ${history.length}`)} onClick={() => setListOpen(true)}>
                <Icon name="history" size={17} /><span className="num">{history.length}</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <SavedSheet open={listOpen} onClose={() => setListOpen(false)} />
    </>
  );
}

/** Why workmanship changes with the weight, with the figures. */
function FeeHelp({ rates, source }: Readonly<{ rates: [grams: number, perGram: number][]; source: string }>) {
  const { t, money } = useApp();
  // BTC's neighbouring sizes can be pennies apart the other way; don't let rounding show that as a rise.
  const falling = rates.map(([w], i) => [w, Math.min(...rates.slice(0, i + 1).map(r => r[1]))] as const);
  return (
    <>
      {t('ما يضيفه التاجر فوق سعر الذهب. كلما زاد وزن القطعة قلّت للجرام:', 'What the dealer adds on top of the gold price. The heavier the piece, the less per gram:')}
      <span className="rates">
        {falling.map(([w, f]) => <span key={w}><span>{t(`${w} جم`, `${w} g`)}</span><strong className="num">{money(f, 0)}</strong></span>)}
      </span>
      {source} {t('اكتب رقم التاجر لتستخدمه بدلاً منها.', 'Type the dealer’s figure to use it instead.')}
    </>
  );
}
