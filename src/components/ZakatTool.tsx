'use client';

import { zakatOn } from '@/lib/calculator';
import { amount } from '@/lib/numbers';
import type { GoldKarat, ToolInputs } from '@/lib/types';
import { useApp } from './AppProvider';
import { Answer, Help, Line, NumberInput, Roll, Segmented, useKaratName } from './ui';

export default function ZakatTool() {
  const { t, loc, currency, money, products, isBoard, inputs, update } = useApp();
  const karatName = useKaratName();
  const { zakat } = inputs;
  const set = (patch: Partial<ToolInputs['zakat']>) => update({ zakat: { ...zakat, ...patch } });

  const karats = products.filter(p => p.kind === 'gram').map(p => p.karat);
  const grams = Object.fromEntries(karats.map(k => [k, amount(zakat.grams[k])])) as Partial<Record<GoldKarat, number>>;
  const r = zakatOn(products, grams, zakat.nisab);
  const digits = isBoard ? 0 : undefined;
  const scale = r ? Math.max(r.total, r.nisab * 1.25) : 1;
  const at = (n: number) => `${(n / scale) * 100}%`;

  return (
    <>
      <div className="pane">
        <div className="label-row pane-title">
          <span>{t('ذهب مدّخر مر عليه عام هجري', 'Gold saved for a full lunar year')}</span>
          <Help>{t('ترى دار الإفتاء المصرية أن الحلي الملبوسة للزينة لا زكاة فيها، فلا تكتبها هنا.', 'Egypt’s Dar al-Ifta rules that jewellery worn for adornment owes no zakat, so leave it out.')}</Help>
        </div>
        <div className="karat-grid">
          {karats.map(k => (
            <NumberInput key={k} label={karatName(k)} value={zakat.grams[k]} placeholder="0" unit={t('جم', 'g')}
              onChange={v => set({ grams: { ...zakat.grams, [k]: v } })} />
          ))}
        </div>
        <Segmented label={t('النصاب', 'Nisab (threshold)')} value={zakat.nisab} onChange={nisab => set({ nisab })}
          options={[{ value: '21k', label: t('85 جم عيار 21', '85 g of 21K') }, { value: '24k', label: t('85 جم عيار 24', '85 g of 24K') }]}
          help={t('أقل مقدار تجب فيه الزكاة. دار الإفتاء المصرية تعتمد 85 جراماً من عيار 21، ويعتمد آخرون عيار 24.', 'The smallest amount that owes zakat. Egypt’s Dar al-Ifta uses 85 g of 21K, others use 24K.')} />
      </div>
      <div className="pane pane-result">
        <div className="plate">
          {!r || r.total <= 0 ? <p className="plate-prompt">{t('اكتب وزن ذهبك لترى زكاته', 'Enter your gold’s weight to see what is due')}</p>
            : r.due ? (
              <>
                <p className="note">{t('زكاة ذهبك', 'Zakat due')}</p>
                <Answer value={r.zakat} unit={currency} />
                <p>{t('أو ذهباً:', 'Or in gold:')} {r.inGold.map(g => t(`${loc.formatGrams(g.grams)} جم ${karatName(g.karat)}`, `${loc.formatGrams(g.grams)} g of ${karatName(g.karat)}`)).join(t(' و', ' and '))}</p>
              </>
            ) : (
              <>
                <p className="note">{t('زكاة ذهبك', 'Zakat due')}</p>
                <p className="plate-none">{t('لم يبلغ النصاب', 'Below the nisab')}</p>
                <p>{t('ينقصه', 'Short by')} <span className="num">{money(r.nisab - r.total, digits)}</span> {currency}</p>
              </>
            )}
        </div>
        <div className="breakdown">
          {r && (
            <>
              <div>
                <div className="gauge"><span className="gauge-fill" style={{ width: at(r.total) }} /><span className="gauge-mark" style={{ insetInlineStart: at(r.nisab) }} /></div>
                <p className="note" style={{ paddingInlineStart: at(r.nisab) }}>{t('النصاب', 'Nisab')}</p>
              </div>
              <dl>
                <Line strong label={t('قيمة ذهبك', 'Your gold is worth')}><Roll value={r.total} decimals={digits} /></Line>
                <Line label={t('قيمة النصاب اليوم', 'Nisab today')}><Roll value={r.nisab} decimals={digits} /></Line>
                <Line label={t('نسبة الزكاة', 'Rate')}><span className="num">2.5%</span></Line>
              </dl>
            </>
          )}
        </div>
      </div>
    </>
  );
}
