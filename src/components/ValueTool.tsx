'use client';

import { useEffect, useRef, useState } from 'react';
import { calculate, findProduct, gramProductFor, liveFee } from '@/lib/calculator';
import { amount } from '@/lib/numbers';
import { SITE, href } from '@/lib/routes';
import type { FormState, GoldKarat } from '@/lib/types';
import { useApp } from './AppProvider';
import { Icon } from './icons';
import SavedSheet from './SavedSheet';
import { Answer, Chips, Line, NumberInput, Roll, Stepper } from './ui';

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
  const estimate = isGram ? liveFee(products, product, amount(inputs.weight)) : null;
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
              {products.map(p => <option key={p.id} value={p.id}>{loc.productName(p.name)}</option>)}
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
              options={[5, 10, 20, 50].map(w => ({ value: w, label: t(`${w} جم`, `${w} g`) }))} />
            <NumberInput label={t('المصنعية للجرام', 'Workmanship per gram')} value={fee} unit={currency} onChange={v => update({ fee: typed(v) })}
              placeholder={estimate?.source === 'live' ? t(`تقدير BTC: ${money(estimate.perGram, 0)}`, `BTC estimate: ${money(estimate.perGram, 0)}`) : '0'}
              help={estimate?.source === 'live'
                ? t('ما يضيفه التاجر فوق سعر الذهب. اتركها فارغة لاستخدام تقدير BTC.', 'What the dealer adds on top of the gold price. Leave it empty to use the BTC estimate.')
                : t('ما يضيفه الصائغ فوق سعر الذهب. اسأله عنها واكتبها هنا.', 'What the jeweller adds on top of the gold price. Ask for it and type it here.')} />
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
