// Typed numbers: Arabic digits, thousands separators and amounts that follow a
// change of currency.
import { MARKETS, type MarketId } from './markets';

/** Keep digits and one decimal point. Arabic and Persian digits become Western ones. */
export function cleanNumber(s: string): string {
  const x = s
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/٫/g, '.')
    .replace(/[^0-9.]/g, '');
  const i = x.indexOf('.');
  return i < 0 ? x : `${x.slice(0, i)}.${x.slice(i + 1).replace(/\./g, '')}`;
}

/** "1234567.5" → "1,234,567.5" */
export function groupDigits(s: string): string {
  const [whole, ...rest] = cleanNumber(s).split('.');
  const grouped = whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return rest.length ? `${grouped}.${rest[0]}` : grouped;
}

/** Where the cursor belongs after commas moved: past the same digits as before. */
export function caretAfter(typed: string, caret: number, grouped: string): number {
  let left = cleanNumber(typed.slice(0, caret)).length;
  let i = 0;
  while (i < grouped.length && left > 0) {
    if (grouped[i] !== ',') left--;
    i++;
  }
  return i;
}

/** The number typed, or 0 for anything empty or unusable. */
export function amount(s: string): number {
  const n = Number(cleanNumber(s));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** A typed amount and the country whose currency it was typed in. */
export interface Money { value: string; market: MarketId }

/**
 * A typed amount in another country's currency, to three figures. The original
 * is kept, so switching back shows exactly what was typed.
 */
export function moneyIn(money: Money, market: MarketId, rates: Record<string, number>): string {
  const n = amount(money.value);
  if (money.market === market || !n) return money.value;
  const from = rates[MARKETS[money.market].currency];
  const to = rates[MARKETS[market].currency];
  if (!from || !to) return '';
  return groupDigits(String(Number(((n * to) / from).toPrecision(3))));
}
