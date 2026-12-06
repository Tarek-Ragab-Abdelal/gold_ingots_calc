import { useId, useState } from 'react';
import type { FieldErrors, FormState, GoldProduct, Language } from '@/lib/types';
import type { LocalizationService } from '@/lib/localization';
import { liveFee, parseNumber } from '@/lib/calculator';
import { Icon } from './ui';

interface Props {
  language: Language;
  loc: LocalizationService;
  products: GoldProduct[];
  form: FormState;
  product?: GoldProduct;
  hasPiecesForKarat: boolean;
  errors: FieldErrors;
  onChange: (patch: Partial<FormState>) => void;
  onCalculate: () => void;
  onSave: () => void;
  onShowHistory: () => void;
  onShare: () => void;
}

function Field({ id, label, error, note, children }: Readonly<{ id: string; label: string; error?: string; note?: React.ReactNode; children: React.ReactNode }>) {
  return (
    <div className={error ? 'field field-invalid' : 'field'}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <small className="field-error" id={`${id}-msg`}>{error}</small>
        : note ? <small className="field-note" id={`${id}-msg`}>{note}</small> : null}
    </div>
  );
}

export default function CalculatorSection({
  language, loc, products, form, product, hasPiecesForKarat, errors,
  onChange, onCalculate, onSave, onShowHistory, onShare,
}: Readonly<Props>) {
  const ar = language === 'ar';
  const t = (k: string) => loc.translate(k);
  const err = (k: keyof FieldErrors) => (errors[k] ? t(errors[k]!) : undefined);
  const [showFeeHelp, setShowFeeHelp] = useState(false);
  const helpId = useId();

  const isPiece = product?.kind === 'piece';
  const isGram = product?.kind === 'gram';
  const g2m = form.calcType === 'goldToMoney';
  const byGram = isGram && (!g2m ? (form.buyMode === 'grams' || !hasPiecesForKarat) : true);

  // The workmanship the app would use, for the placeholder and the fee row.
  const gramsPerPiece = g2m ? (parseNumber(form.weight) || 1)
    : product ? (parseNumber(form.budget) || 0) / product.ask : 1;
  const autoFee = isGram && product ? liveFee(products, product, gramsPerPiece) : null;
  const perGram = (n: number) => `${loc.formatAmount(n)} ${t('EGP')} ${t('per gram')}`;

  const gramProducts = products.filter(p => p.kind === 'gram');
  const pieceProducts = products.filter(p => p.kind === 'piece');
  const option = (p: GoldProduct) => (
    <option key={p.id} value={p.id}>
      {loc.productName(p.name)} · {loc.formatPrice(p.ask)}{p.kind === 'gram' ? ` / ${t('g')}` : ''}
    </option>
  );

  const feeHelp = ar
    ? 'المصنعية هي ما يضيفه التاجر فوق سعر الذهب. للسبائك والجنيهات هي داخلة في سعر القطعة. للذهب بالجرام نقدّرها من أسعار قطع BTC الحالية، ويمكنك كتابة مصنعية الصائغ بنفسك. عند البيع لا تُسترد المصنعية: تحصل على سعر البيع فقط.'
    : 'Workmanship is what the dealer adds on top of the gold price. For ingots and pounds it is already in the piece price. For gold by the gram it is estimated from BTC’s current piece prices, or you can type your jeweler’s fee. When you sell, workmanship isn’t refunded: you get the sell price.';

  let feeText: string;
  if (isPiece) feeText = ar ? 'داخلة في سعر القطعة' : 'Included in the piece price';
  else if (!product) feeText = '--';
  else if (parseNumber(form.fee) !== null && parseNumber(form.fee)! >= 0) feeText = perGram(parseNumber(form.fee)!);
  else if (!g2m && !byGram) feeText = ar ? 'داخلة في سعر القطع' : 'Included in the piece prices';
  else if (autoFee && autoFee.source === 'live') feeText = `≈ ${perGram(autoFee.perGram)}`;
  else feeText = ar ? 'غير محسوبة، اكتبها بالأسفل' : 'Not included, add it below';

  const showFeeInput = isGram && (g2m || byGram);

  return (
    <section className="panel calculator" id="calculator" aria-labelledby="calc-title">
      <div className="panel-head">
        <h2 id="calc-title" className="panel-title">{ar ? 'احسب' : 'Calculate'}</h2>
        <div className="panel-tools">
          <button type="button" className="btn btn-quiet btn-sm" onClick={onShowHistory}>
            <Icon name="history" />
            <span>{ar ? 'المحفوظات' : 'Saved'}</span>
          </button>
          <button type="button" className="btn btn-quiet btn-sm" onClick={onShare}>
            <Icon name="share" />
            <span>{ar ? 'مشاركة' : 'Share'}</span>
          </button>
        </div>
      </div>

      <form className="form" onSubmit={e => { e.preventDefault(); onCalculate(); }} noValidate>
        <fieldset className="segmented">
          <legend className="sr-only">{ar ? 'نوع العملية' : 'Calculation type'}</legend>
          <label className="segment">
            <input type="radio" name="calcType" value="goldToMoney" checked={g2m}
              onChange={() => onChange({ calcType: 'goldToMoney' })} />
            <span>{ar ? 'ذهب إلى نقود' : 'Gold to cash'}</span>
          </label>
          <label className="segment">
            <input type="radio" name="calcType" value="moneyToGold" checked={!g2m}
              onChange={() => onChange({ calcType: 'moneyToGold' })} />
            <span>{ar ? 'نقود إلى ذهب' : 'Cash to gold'}</span>
          </label>
        </fieldset>

        <Field id="selectedProduct" label={ar ? 'المنتج' : 'Product'} error={err('product')}
          note={product?.estimated ? (ar ? 'سعر تقديري: 75% من سعر عيار 24' : 'Estimated: 75% of the 24K price') : undefined}>
          <select id="selectedProduct" value={form.productId}
            onChange={e => onChange({ productId: e.target.value })}
            aria-invalid={!!errors.product} aria-describedby="selectedProduct-msg">
            {!product && <option value="">{ar ? 'اختر منتجاً' : 'Choose a product'}</option>}
            {gramProducts.length > 0 && (
              <optgroup label={ar ? 'بالجرام' : 'By the gram'}>{gramProducts.map(option)}</optgroup>
            )}
            {pieceProducts.length > 0 && (
              <optgroup label={ar ? 'جنيهات وسبائك' : 'Coins and ingots'}>{pieceProducts.map(option)}</optgroup>
            )}
          </select>
        </Field>

        {g2m ? (
          <div className="field-row field-row-pair">
            <Field id="quantity" label={ar ? 'عدد القطع' : 'Pieces'} error={err('pieces')}>
              <input type="text" id="quantity" value={form.pieces}
                onChange={e => onChange({ pieces: e.target.value })}
                inputMode={isPiece ? 'numeric' : 'decimal'} autoComplete="off"
                aria-invalid={!!errors.pieces} aria-describedby="quantity-msg" />
            </Field>
            {isPiece ? (
              <div className="field">
                <span className="field-label">{ar ? 'وزن القطعة' : 'Weight each'}</span>
                <span className="field-static"><bdi>{loc.formatGrams(product!.weight)} {t('g')}</bdi></span>
              </div>
            ) : (
              <Field id="weightPerPiece" label={ar ? 'وزن القطعة، جم' : 'Weight each, g'} error={err('weight')}>
                <input type="text" id="weightPerPiece" value={form.weight}
                  onChange={e => onChange({ weight: e.target.value })}
                  inputMode="decimal" autoComplete="off"
                  aria-invalid={!!errors.weight} aria-describedby="weightPerPiece-msg" />
              </Field>
            )}
          </div>
        ) : (
          <>
            <Field id="moneyAmount" label={ar ? 'المبلغ بالجنيه' : 'Budget, EGP'} error={err('budget')}>
              <input type="text" id="moneyAmount" value={form.budget}
                onChange={e => onChange({ budget: e.target.value })}
                inputMode="decimal" autoComplete="off"
                aria-invalid={!!errors.budget} aria-describedby="moneyAmount-msg" />
            </Field>
            {isGram && hasPiecesForKarat && (
              <fieldset className="field">
                <legend className="field-legend">{ar ? 'طريقة الشراء' : 'Buy as'}</legend>
                <div className="segmented segmented-sm">
                  <label className="segment">
                    <input type="radio" name="buyMode" value="pieces" checked={form.buyMode === 'pieces'}
                      onChange={() => onChange({ buyMode: 'pieces' })} />
                    <span>{product!.karat === '21k' ? (ar ? 'جنيهات ذهب' : 'Gold pounds') : (ar ? 'سبائك' : 'Ingots')}</span>
                  </label>
                  <label className="segment">
                    <input type="radio" name="buyMode" value="grams" checked={form.buyMode === 'grams'}
                      onChange={() => onChange({ buyMode: 'grams' })} />
                    <span>{ar ? 'بالجرام' : 'By the gram'}</span>
                  </label>
                </div>
              </fieldset>
            )}
          </>
        )}

        {showFeeInput && (
          <Field id="customFee" label={ar ? 'المصنعية، ج.م للجرام' : 'Workmanship, EGP per gram'} error={err('fee')}
            note={autoFee?.source === 'live'
              ? (ar ? 'اتركه فارغاً لاستخدام تقدير BTC' : 'Leave empty to use the BTC estimate')
              : (ar ? 'اكتب مصنعية الصائغ لهذا العيار' : 'Type your jeweler’s fee for this karat')}>
            <input type="text" id="customFee" value={form.fee}
              onChange={e => onChange({ fee: e.target.value })}
              inputMode="decimal" autoComplete="off"
              placeholder={autoFee?.source === 'live' ? loc.formatNumber(autoFee.perGram, 0) : '0'}
              aria-invalid={!!errors.fee} aria-describedby="customFee-msg" />
          </Field>
        )}

        <div className="fee-row" aria-live="polite">
          <span className="fee-label">
            {ar ? 'المصنعية' : 'Workmanship'}
            <button type="button" className="help" aria-expanded={showFeeHelp} aria-controls={helpId}
              aria-label={ar ? 'ما هي المصنعية؟' : 'What is workmanship?'}
              onClick={() => setShowFeeHelp(v => !v)}>
              <Icon name="info" size={16} />
            </button>
          </span>
          <bdi className="fee-value">{feeText}</bdi>
        </div>
        {showFeeHelp && <p className="fee-help" id={helpId}>{feeHelp}</p>}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">{ar ? 'احسب' : 'Calculate'}</button>
          <button type="button" className="btn btn-secondary" onClick={onSave}>
            <Icon name="bookmark" />
            <span>{ar ? 'حفظ' : 'Save'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
