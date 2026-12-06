import type { GoldProduct, Language } from '@/lib/types';
import type { LocalizationService } from '@/lib/localization';
import { Icon } from './ui';

// ── helpers ───────────────────────────────────────────────────
function detectKarat(productId: string) {
  if (productId.includes('18k')) return '18k' as const;
  if (productId.includes('24k')) return '24k' as const;
  if (productId.includes('21k')) return '21k' as const;
  return null;
}

// ── sub-components ────────────────────────────────────────────
interface GoldToMoneyInputsProps {
  ar: boolean;
  quantity: string;
  weightPerPiece: string;
  onQuantityChange: (v: string) => void;
  onWeightPerPieceChange: (v: string) => void;
}

function GoldToMoneyInputs({
  ar, quantity, weightPerPiece, onQuantityChange, onWeightPerPieceChange,
}: Readonly<GoldToMoneyInputsProps>) {
  return (
    <div className="field-row field-row-pair">
      <div className="field">
        <label htmlFor="quantity">{ar ? 'عدد القطع' : 'Pieces'}</label>
        <input
          type="number" id="quantity" min="1"
          value={quantity} onChange={e => onQuantityChange(e.target.value)}
          placeholder="1" inputMode="numeric"
        />
      </div>
      <div className="field">
        <label htmlFor="weightPerPiece">{ar ? 'وزن القطعة بالجرام' : 'Weight per piece, g'}</label>
        <input
          type="number" id="weightPerPiece" min="0" step="0.01"
          value={weightPerPiece} onChange={e => onWeightPerPieceChange(e.target.value)}
          placeholder={ar ? 'تلقائي للسبائك' : 'Auto for ingots'} inputMode="decimal"
        />
      </div>
    </div>
  );
}

interface MoneyToGoldInputsProps {
  ar: boolean;
  moneyAmount: string;
  preference: 'pieces' | 'grams';
  onMoneyAmountChange: (v: string) => void;
  onPreferenceChange: (v: 'pieces' | 'grams') => void;
}

function MoneyToGoldInputs({
  ar, moneyAmount, preference, onMoneyAmountChange, onPreferenceChange,
}: Readonly<MoneyToGoldInputsProps>) {
  return (
    <>
      <div className="field">
        <label htmlFor="moneyAmount">{ar ? 'المبلغ بالجنيه' : 'Budget, EGP'}</label>
        <input
          type="number" id="moneyAmount" min="0" step="0.01"
          value={moneyAmount} onChange={e => onMoneyAmountChange(e.target.value)}
          placeholder="0.00" inputMode="decimal"
        />
      </div>
      <fieldset className="field">
        <legend className="field-legend">{ar ? 'طريقة الشراء' : 'Buy as'}</legend>
        <div className="segmented segmented-sm">
          <label className="segment">
            <input
              type="radio" name="preference" value="pieces"
              checked={preference === 'pieces'}
              onChange={() => onPreferenceChange('pieces')}
            />
            <span>{ar ? 'قطع كاملة' : 'Whole pieces'}</span>
          </label>
          <label className="segment">
            <input
              type="radio" name="preference" value="grams"
              checked={preference === 'grams'}
              onChange={() => onPreferenceChange('grams')}
            />
            <span>{ar ? 'بالجرام' : 'By the gram'}</span>
          </label>
        </div>
      </fieldset>
    </>
  );
}

interface Karat18kFeeProps {
  ar: boolean;
  custom18kFee: string;
  onCustom18kFeeChange: (v: string) => void;
}

function Karat18kFee({ ar, custom18kFee, onCustom18kFeeChange }: Readonly<Karat18kFeeProps>) {
  return (
    <div className="field" id="custom18kFeeRow">
      <label htmlFor="custom18kFee">
        {ar ? 'مصنعية عيار 18، ج.م للجرام' : '18K workmanship, EGP per gram'}
      </label>
      <input
        type="number" id="custom18kFee" min="0" step="0.01"
        value={custom18kFee} onChange={e => onCustom18kFeeChange(e.target.value)}
        placeholder={ar ? 'اختياري' : 'Optional'} inputMode="decimal"
        aria-describedby="custom18kFeeNote"
      />
      <small className="field-note" id="custom18kFeeNote">
        {ar ? 'اتركه فارغاً لاستخدام 2% من القيمة' : 'Leave empty to use 2% of the value'}
      </small>
    </div>
  );
}

// ── main component ────────────────────────────────────────────
interface Props {
  language: Language;
  goldPrices: GoldProduct[];
  loc: LocalizationService;
  calcType: 'goldToMoney' | 'moneyToGold';
  selectedProduct: string;
  quantity: string;
  weightPerPiece: string;
  moneyAmount: string;
  preference: 'pieces' | 'grams';
  custom18kFee: string;
  autoFeeLabel: string;
  onCalcTypeChange: (v: 'goldToMoney' | 'moneyToGold') => void;
  onSelectedProductChange: (v: string) => void;
  onQuantityChange: (v: string) => void;
  onWeightPerPieceChange: (v: string) => void;
  onMoneyAmountChange: (v: string) => void;
  onPreferenceChange: (v: 'pieces' | 'grams') => void;
  onCustom18kFeeChange: (v: string) => void;
  onCalculate: () => void;
  onSave: () => void;
  onShowHistory: () => void;
  onShare: () => void;
}

export default function CalculatorSection({
  language, goldPrices, loc,
  calcType, selectedProduct, quantity, weightPerPiece,
  moneyAmount, preference, custom18kFee, autoFeeLabel,
  onCalcTypeChange, onSelectedProductChange, onQuantityChange,
  onWeightPerPieceChange, onMoneyAmountChange, onPreferenceChange,
  onCustom18kFeeChange, onCalculate, onSave, onShowHistory, onShare,
}: Readonly<Props>) {
  const ar    = language === 'ar';
  const karat = detectKarat(selectedProduct);
  const feeHelp = ar
    ? 'مصنعية التاجر لكل جرام، وتتغير حسب العيار والكمية. يمكنك إدخال مصنعية عيار 18 يدوياً.'
    : 'The dealer’s workmanship fee per gram. It depends on the karat and the quantity. You can enter the 18K fee yourself.';

  return (
    <section className="panel calculator" id="calculator" aria-labelledby="calc-title">
      <div className="panel-head">
        <h2 id="calc-title" className="panel-title">{ar ? 'احسب' : 'Calculate'}</h2>
        <div className="panel-tools">
          <button type="button" className="btn btn-quiet btn-sm" onClick={onShowHistory}>
            <Icon name="history" />
            <span>{ar ? 'السجل' : 'History'}</span>
          </button>
          <button type="button" className="btn btn-quiet btn-sm" onClick={onShare}>
            <Icon name="share" />
            <span>{ar ? 'مشاركة' : 'Share'}</span>
          </button>
        </div>
      </div>

      <form
        className="form"
        onSubmit={e => { e.preventDefault(); onCalculate(); }}
        noValidate
      >
        <fieldset className="segmented">
          <legend className="sr-only">{ar ? 'نوع العملية' : 'Calculation type'}</legend>
          <label className="segment">
            <input
              type="radio" name="calcType" value="goldToMoney"
              checked={calcType === 'goldToMoney'}
              onChange={() => onCalcTypeChange('goldToMoney')}
            />
            <span>{ar ? 'ذهب إلى نقود' : 'Gold to cash'}</span>
          </label>
          <label className="segment">
            <input
              type="radio" name="calcType" value="moneyToGold"
              checked={calcType === 'moneyToGold'}
              onChange={() => onCalcTypeChange('moneyToGold')}
            />
            <span>{ar ? 'نقود إلى ذهب' : 'Cash to gold'}</span>
          </label>
        </fieldset>

        <div className="field">
          <label htmlFor="selectedProduct">{ar ? 'المنتج' : 'Product'}</label>
          <select
            id="selectedProduct" value={selectedProduct}
            onChange={e => onSelectedProductChange(e.target.value)}
          >
            <option value="">{ar ? 'اختر منتجاً' : 'Choose a product'}</option>
            {goldPrices.map(p => (
              <option key={p.id} value={String(p.id)}>
                {loc.translate(p.formatted_name)} · {loc.formatPrice(p.ask)}
              </option>
            ))}
          </select>
        </div>

        {calcType === 'goldToMoney' && (
          <GoldToMoneyInputs
            ar={ar} quantity={quantity} weightPerPiece={weightPerPiece}
            onQuantityChange={onQuantityChange}
            onWeightPerPieceChange={onWeightPerPieceChange}
          />
        )}
        {calcType === 'moneyToGold' && (
          <MoneyToGoldInputs
            ar={ar} moneyAmount={moneyAmount} preference={preference}
            onMoneyAmountChange={onMoneyAmountChange}
            onPreferenceChange={onPreferenceChange}
          />
        )}
        {karat === '18k' && (
          <Karat18kFee
            ar={ar} custom18kFee={custom18kFee}
            onCustom18kFeeChange={onCustom18kFeeChange}
          />
        )}

        <div className="fee-row" aria-live="polite">
          <span className="fee-label">
            {ar ? 'المصنعية' : 'Workmanship fee'}
            <span className="help" tabIndex={0} role="note" aria-label={feeHelp} title={feeHelp}>
              <Icon name="info" size={14} />
            </span>
          </span>
          <bdi className="fee-value">{autoFeeLabel}</bdi>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {ar ? 'احسب' : 'Calculate'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onSave}>
            <Icon name="bookmark" />
            <span>{ar ? 'حفظ' : 'Save'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
