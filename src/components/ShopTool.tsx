'use client';

import { useState } from 'react';
import { checkShopPrice, findProduct, gramProductFor, impliedFee } from '@/lib/calculator';
import { amount } from '@/lib/numbers';
import type { ToolInputs } from '@/lib/types';
import { useApp } from './AppProvider';
import { Icon } from './icons';
import { Answer, Line, NumberInput, Roll, Segmented } from './ui';

export default function ShopTool() {
  const { t, loc, currency, money, products, isBoard, inputs, update, show, typed } = useApp();
  const { shop } = inputs;
  const set = (patch: Partial<ToolInputs['shop']>) => update({ shop: { ...shop, ...patch } });

  const gram = gramProductFor(products, shop.karat) ?? gramProductFor(products, '21k')!;
  const weight = amount(shop.weight);
  const quoted = amount(show(shop.quotedFee)) * weight;
  const target = amount(show(shop.targetFee));
  const [more, setMore] = useState(false);
  const open = more || quoted > 0 || target > 0;

  const r = checkShopPrice(gram, weight, amount(show(shop.price)));
  const fair = r && r.over >= 0 ? r : null;
  const digits = isBoard ? 0 : undefined;

  // BTC's own workmanship, as a yardstick for the shop's.
  const bars = isBoard && fair ? [
    ...(['gold_pound', 'ingot_5'] as const).flatMap(id => {
      const p = findProduct(products, id);
      const fee = p && impliedFee(p, gramProductFor(products, p.karat));
      return p && fee != null ? [{ name: loc.productName(p.name), fee, shop: false }] : [];
    }),
    { name: t('هذا المحل', 'This shop'), fee: fair.overPerGram, shop: true },
  ] : [];
  const widest = Math.max(100, ...bars.map(b => b.fee));

  return (
    <>
      <div className="pane">
        <Segmented label={t('العيار', 'Karat')} value={gram.karat} onChange={karat => set({ karat })}
          options={products.filter(p => p.kind === 'gram').map(p => ({ value: p.karat, label: p.karat.replace('k', '') }))} />
        <div className="pair">
          <NumberInput label={t('الوزن', 'Weight')} value={shop.weight} placeholder="0" unit={t('جم', 'g')} onChange={v => set({ weight: v })} />
          <NumberInput label={t('سعر المحل', 'Shop’s price')} value={show(shop.price)} placeholder="0" unit={currency} onChange={v => set({ price: typed(v) })} />
        </div>
        <button type="button" className="disclose" aria-expanded={open} onClick={() => {
          // Closing also clears the two fields, so nothing hidden changes the answer.
          if (open) set({ quotedFee: typed(''), targetFee: typed('') });
          setMore(!open);
        }}>
          {t('أضف المصنعية وفاصل في السعر', 'Add workmanship and negotiate')}<Icon name="chevron" size={16} />
        </button>
        {open && (
          <div className="disclosed">
            <NumberInput label={t('مصنعية الجرام كما ذكرها المحل', 'Workmanship per gram, as quoted')} value={show(shop.quotedFee)} unit={currency} onChange={v => set({ quotedFee: typed(v) })}
              help={t('اختياري. اسأل المحل عن المصنعية لنعرض لك ما يتبقى: الضريبة والدمغة وربح المحل.', 'Optional. Ask the shop for its workmanship and we show what is left: tax, stamp and margin.')} />
            <NumberInput label={t('مصنعية الجرام التي تريدها', 'Workmanship per gram you want')} value={show(shop.targetFee)} unit={currency} onChange={v => set({ targetFee: typed(v) })} />
            {target > 0 && weight > 0 && (
              <p>
                {t('اعرض على المحل', 'Offer the shop')} <strong className="num">{money(weight * (gram.ask + target), digits)}</strong> {currency}
                {t('، قبل الضريبة والدمغة', ', before tax and stamp')}
              </p>
            )}
          </div>
        )}
      </div>
      <div className="pane pane-result">
        <div className="plate">
          {!r && <p className="plate-prompt">{t('اكتب الوزن والسعر لترى الفرق', 'Enter the weight and price to see the gap')}</p>}
          {fair && (
            <>
              <p className="note">{t('تدفع فوق قيمة الذهب', 'You pay above the gold value')}</p>
              <Answer value={fair.over} decimals={digits} unit={currency} />
              <p>
                <Roll value={fair.overPerGram} decimals={digits} /> {t('للجرام، أي', 'per gram, or')} <span className="num">{fair.overPercent.toFixed(1)}%</span> {t('من قيمة الذهب', 'of the gold value')}
              </p>
            </>
          )}
          {r && !fair && (
            <>
              <p className="plate-warning">{t('السعر أقل من قيمة الذهب', 'This is below the gold value')}</p>
              <p>{t('راجع الوزن والدمغة المختومة على القطعة قبل الشراء.', 'Check the weight and the karat stamp on the piece before you buy.')}</p>
            </>
          )}
        </div>
        <div className="breakdown">
          {r && (
            <dl>
              <Line label={t('قيمة الذهب بسعر اليوم', 'Gold value at today’s price')}><Roll value={r.goldValue} decimals={digits} /></Line>
              {fair && quoted > 0 && <Line label={t('المصنعية المذكورة', 'Workmanship as quoted')}><Roll value={quoted} decimals={digits} /></Line>}
              {fair && quoted > 0 && quoted <= fair.over && (
                <Line strong label={t('ضريبة ودمغة وربح المحل', 'Tax, stamp and shop margin')}><Roll value={fair.over - quoted} decimals={digits} /></Line>
              )}
              {isBoard && <Line label={t('لو بعتها اليوم', 'If you sell it today')}><Roll value={r.sellValue} decimals={0} /></Line>}
              {isBoard && <Line label={t('يرتفع الذهب ليعود مالك', 'Gold must rise to break even')}><span className="num">{r.breakEvenPercent.toFixed(1)}%</span></Line>}
            </dl>
          )}
          {bars.length > 0 && (
            <div>
              <p className="note">{t('فوق سعر الذهب، للجرام', 'Above the gold price, per gram')}</p>
              <ul className="bars">
                {bars.map(b => (
                  <li key={b.name}>
                    <span>{b.name}</span>
                    <span className="bar-track"><span className={b.shop ? 'bar bar-shop' : 'bar'} style={{ width: `${(b.fee / widest) * 100}%` }} /></span>
                    <span className="num">{money(b.fee, 0)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
