// Pure pricing logic. Every figure comes from the dealer's live prices:
// - Pieces (pound, ingots, ounce) cost their quoted price, workmanship included,
//   and sell back at their quoted buy-back price.
// - Gold by the gram costs the gram price plus workmanship, which falls as the
//   piece gets heavier. It is read off the dealer's own piece prices (piece price
//   per gram minus the gram price). It is not refunded when you sell: you get the
//   gram buy-back price.
import type {
  CalculationResult, FeeInfo, FieldErrors, FormState, GoldProduct,
  GoldToMoneyResult, MixItem, MoneyToGoldResult,
} from './types';

const EPS = 1e-9;

export function parseNumber(s: string): number | null {
  const t = s.trim().replace(/,/g, '');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : Number.NaN;
}

export function findProduct(products: GoldProduct[], id: string): GoldProduct | undefined {
  return products.find(p => p.id === id);
}

export function gramProductFor(products: GoldProduct[], karat: GoldProduct['karat']): GoldProduct | undefined {
  return products.find(p => p.kind === 'gram' && p.karat === karat);
}

/** Pieces of a karat, lightest first. */
export function piecesOf(products: GoldProduct[], karat: GoldProduct['karat']): GoldProduct[] {
  return products.filter(p => p.kind === 'piece' && p.karat === karat).sort((a, b) => a.weight - b.weight);
}

/** Workmanship per gram baked into a piece's price, against the same karat by the gram. */
export function impliedFee(piece: GoldProduct, gram: GoldProduct | undefined): number | null {
  if (!gram || piece.kind !== 'piece') return null;
  const fee = piece.ask / piece.weight - gram.ask;
  return fee > 0 ? fee : 0;
}

// Usual workmanship per gram in Egypt, in EGP. Small pieces cost more to make per
// gram, so it falls as the weight goes up. Where BTC lists a piece, its live price
// wins; these figures give the sizes it doesn't list (by ratio) and stand in for
// all of them when its board can't be reached.
const USUAL_24K: [grams: number, perGram: number][] = [[1, 185], [2.5, 110], [5, 85], [10, 82], [20, 80], [31.1034768, 79], [50, 77], [100, 71]];
const USUAL_21K: [grams: number, perGram: number][] = [[2, 85], [4, 80], [8, 75]];
const USUAL_18K_SHARE = 0.02;

type Curve = [grams: number, perGram: number][];

/** The workmanship at a weight, sliding between the known weights around it. */
function readCurve(curve: Curve, grams: number): number {
  const i = curve.findIndex(([w]) => w >= grams - EPS);
  if (i === 0) return curve[0]![1];
  if (i < 0) return curve[curve.length - 1]![1];
  const [w0, f0] = curve[i - 1]!;
  const [w1, f1] = curve[i]!;
  return f0 + (f1 - f0) * Math.min(1, Math.log(grams / w0) / Math.log(w1 / w0));
}

/** 24K: BTC's ingots, plus the lighter sizes it doesn't list. */
function curve24(products: GoldProduct[]): Curve {
  const gram = gramProductFor(products, '24k');
  const live = piecesOf(products, '24k').map((p): Curve[number] => [p.weight, impliedFee(p, gram) ?? 0]);
  if (live.length === 0) return USUAL_24K;
  const [lightest, fee] = live[0]!;
  const scale = fee / readCurve(USUAL_24K, lightest);
  return [...USUAL_24K.filter(([w]) => w < lightest - EPS).map(([w, f]): Curve[number] => [w, f * scale]), ...live];
}

/** 21K: BTC's gold pound (8 g), falling with weight the way ingots do. */
function curve21(products: GoldProduct[]): Curve {
  const ingots = curve24(products);
  const pound = piecesOf(products, '21k')[0];
  const coins = pound ? USUAL_21K.map(([w, f]): Curve[number] => [w, (f / 75) * (impliedFee(pound, gramProductFor(products, '21k')) ?? 0)]) : USUAL_21K;
  const like = ([w, f]: Curve[number], [w2]: Curve[number]): Curve[number] => {
    const base = readCurve(ingots, w);
    return [w2, base > 0 ? (f * readCurve(ingots, w2)) / base : f];
  };
  const first = coins[0]!;
  const last = coins[coins.length - 1]!;
  return [
    ...ingots.filter(([w]) => w < first[0]).map(x => like(first, x)),
    ...coins,
    ...ingots.filter(([w]) => w > last[0]).map(x => like(last, x)),
  ];
}

/**
 * Estimated workmanship per gram for gold bought by the gram, from the weight of
 * each piece. Unknown outside Egypt.
 */
export function estimateFee(products: GoldProduct[], gram: GoldProduct, gramsPerPiece: number): FeeInfo {
  const live = products.some(p => p.kind === 'piece');
  if (!live && !gram.usualFees) return { perGram: 0, source: 'none' };
  const source = live ? 'live' : 'usual';
  if (gram.karat === '18k') return { perGram: gram.ask * USUAL_18K_SHARE, source: 'usual' };
  return { perGram: readCurve(gram.karat === '24k' ? curve24(products) : curve21(products), gramsPerPiece), source };
}

function feeFor(products: GoldProduct[], gram: GoldProduct, gramsPerPiece: number, typed: number | null): FeeInfo {
  if (typed !== null && typed >= 0) return { perGram: typed, source: 'custom' };
  return estimateFee(products, gram, gramsPerPiece);
}

// ── validation ───────────────────────────────────────────────
export function validate(form: FormState, products: GoldProduct[]): FieldErrors {
  const errors: FieldErrors = {};
  const product = findProduct(products, form.productId);
  if (!product) errors.product = 'Choose a product';

  const fee = parseNumber(form.fee);
  if (fee !== null && !(fee >= 0)) errors.fee = 'Enter 0 or more';

  if (form.calcType === 'goldToMoney') {
    const pieces = parseNumber(form.pieces);
    if (pieces === null) errors.pieces = 'Enter how many';
    else if (!(pieces > 0)) errors.pieces = 'Enter a number above 0';
    else if (product?.kind === 'piece' && !Number.isInteger(pieces)) errors.pieces = 'Enter a whole number';

    if (product?.kind === 'gram') {
      const w = parseNumber(form.weight);
      if (w === null) errors.weight = 'Enter the weight';
      else if (!(w > 0)) errors.weight = 'Enter a number above 0';
    }
  } else {
    const budget = parseNumber(form.budget);
    if (budget === null) errors.budget = 'Enter an amount';
    else if (!(budget > 0)) errors.budget = 'Enter a number above 0';
  }
  return errors;
}

// ── gold to cash ─────────────────────────────────────────────
export function goldToMoney(product: GoldProduct, products: GoldProduct[], pieces: number, weightPerPiece: number, typedFee: number | null): GoldToMoneyResult {
  if (product.kind === 'piece') {
    const totalWeight = pieces * product.weight;
    const buyTotal = pieces * product.ask;
    const gram = gramProductFor(products, product.karat);
    const goldValue = gram ? Math.min(buyTotal, totalWeight * gram.ask) : buyTotal;
    return {
      type: 'goldToMoney', product, pieces, weightPerPiece: product.weight, totalWeight,
      goldValue, workmanship: buyTotal - goldValue, buyTotal, sellTotal: pieces * product.bid,
    };
  }
  const totalWeight = pieces * weightPerPiece;
  const fee = feeFor(products, product, weightPerPiece, typedFee);
  const goldValue = totalWeight * product.ask;
  const workmanship = totalWeight * fee.perGram;
  return {
    type: 'goldToMoney', product, pieces, weightPerPiece, totalWeight,
    goldValue, workmanship, buyTotal: goldValue + workmanship,
    sellTotal: totalWeight * product.bid, fee,
  };
}

// ── cash to gold ─────────────────────────────────────────────
/**
 * The mix of pieces that gets the most gold for the budget (ties: the one that
 * spends less). Tries every count from the most affordable down a few steps for
 * each size, which is exhaustive enough for a handful of sizes.
 */
export function bestMix(budget: number, pieces: GoldProduct[]): MixItem[] {
  const list = [...pieces].sort((a, b) => b.weight - a.weight);
  let best = { grams: 0, spent: 0, counts: [] as number[] };
  const walk = (i: number, left: number, grams: number, spent: number, counts: number[]) => {
    if (i === list.length) {
      if (grams > best.grams + EPS || (Math.abs(grams - best.grams) < EPS && spent < best.spent)) {
        best = { grams, spent, counts };
      }
      return;
    }
    const p = list[i]!;
    const max = Math.floor(left / p.ask + EPS);
    for (let c = max; c >= Math.max(0, max - 3); c--) {
      walk(i + 1, left - c * p.ask, grams + c * p.weight, spent + c * p.ask, [...counts, c]);
    }
    if (max > 3) walk(i + 1, left, grams, spent, [...counts, 0]);
  };
  walk(0, budget, 0, 0, []);
  return list
    .map((product, i) => ({ product, count: best.counts[i] ?? 0, cost: (best.counts[i] ?? 0) * product.ask }))
    .filter(item => item.count > 0);
}

export function moneyToGold(product: GoldProduct, products: GoldProduct[], budget: number, buyMode: 'pieces' | 'grams', typedFee: number | null): MoneyToGoldResult {
  const base = { type: 'moneyToGold' as const, product, budget };

  if (product.kind === 'piece') {
    const count = Math.floor(budget / product.ask + EPS);
    const spent = count * product.ask;
    const gram = gramProductFor(products, product.karat);
    const fee = impliedFee(product, gram) ?? 0;
    return {
      ...base, mode: 'single',
      items: count > 0 ? [{ product, count, cost: spent }] : [],
      grams: count * product.weight, pieces: count, spent, left: budget - spent,
      workmanship: count * product.weight * fee, sellBack: count * product.bid,
      cheapest: count === 0 ? product : undefined,
    };
  }

  const pieces = piecesOf(products, product.karat);
  if (buyMode === 'pieces' && pieces.length > 0) {
    const items = bestMix(budget, pieces);
    const spent = items.reduce((s, i) => s + i.cost, 0);
    const grams = items.reduce((s, i) => s + i.count * i.product.weight, 0);
    const workmanship = items.reduce((s, i) => s + i.count * i.product.weight * (impliedFee(i.product, product) ?? 0), 0);
    const cheapest = [...pieces].sort((a, b) => a.ask - b.ask)[0];
    return {
      ...base, mode: 'mix', items, grams,
      pieces: items.reduce((s, i) => s + i.count, 0),
      spent, left: budget - spent, workmanship,
      sellBack: items.reduce((s, i) => s + i.count * i.product.bid, 0),
      cheapest: items.length === 0 ? cheapest : undefined,
    };
  }

  // By the gram. The workmanship tier depends on the amount bought, which
  // depends on the workmanship, so settle it in a couple of passes.
  let fee = feeFor(products, product, budget / product.ask, typedFee);
  let grams = budget / (product.ask + fee.perGram);
  for (let i = 0; i < 8 && fee.source !== 'custom' && fee.source !== 'none'; i++) {
    const next = feeFor(products, product, grams, typedFee);
    if (Math.abs(next.perGram - fee.perGram) < 0.005) break;
    fee = next;
    grams = budget / (product.ask + fee.perGram);
  }
  return {
    ...base, mode: 'grams', items: [], grams, pieces: 0, spent: budget, left: 0,
    workmanship: grams * fee.perGram, fee, sellBack: grams * product.bid,
  };
}

/** Validate the form and, when it is complete, price it. */
export function calculate(form: FormState, products: GoldProduct[]): { errors: FieldErrors; result: CalculationResult | null } {
  const errors = validate(form, products);
  const product = findProduct(products, form.productId);
  if (Object.keys(errors).length > 0 || !product) return { errors, result: null };
  const typedFee = parseNumber(form.fee);
  const result = form.calcType === 'goldToMoney'
    ? goldToMoney(product, products, parseNumber(form.pieces)!, parseNumber(form.weight) ?? 1, typedFee)
    : moneyToGold(product, products, parseNumber(form.budget)!, form.buyMode, typedFee);
  return { errors, result };
}

// ── is the shop's price fair? ────────────────────────────────
export interface ShopCheck {
  /** Raw gold value at today's gram price. */
  goldValue: number;
  /** What the shop asks on top of the gold. Negative: below the gold value. */
  over: number;
  overPerGram: number;
  /** `over` as a percentage of the gold value. */
  overPercent: number;
  sellValue: number;
  /** How far gold must rise before selling gets the money back. */
  breakEvenPercent: number;
}

export function checkShopPrice(gram: GoldProduct, grams: number, price: number): ShopCheck | null {
  if (!(grams > 0) || !(price > 0)) return null;
  const goldValue = grams * gram.ask;
  const over = price - goldValue;
  const sellValue = grams * gram.bid;
  return {
    goldValue, over, overPerGram: over / grams, overPercent: (over / goldValue) * 100,
    sellValue, breakEvenPercent: Math.max(0, (price / sellValue - 1) * 100),
  };
}

// ── zakat ────────────────────────────────────────────────────
export const NISAB_GRAMS = 85;
export const ZAKAT_RATE = 0.025;

export interface ZakatResult {
  /** What a dealer would pay for the gold today. */
  total: number;
  nisab: number;
  due: boolean;
  zakat: number;
  /** The same zakat paid in gold, per karat held. */
  inGold: { karat: GoldProduct['karat']; grams: number }[];
}

/** Zakat on saved gold at today's sell prices: 2.5% once it is worth 85 g of the nisab karat. */
export function zakatOn(products: GoldProduct[], grams: Partial<Record<GoldProduct['karat'], number>>, nisabKarat: '21k' | '24k'): ZakatResult | null {
  const nisabGram = gramProductFor(products, nisabKarat);
  if (!nisabGram) return null;
  const held = products
    .filter(p => p.kind === 'gram' && (grams[p.karat] ?? 0) > 0)
    .map(p => ({ product: p, grams: grams[p.karat]! }));
  const total = held.reduce((sum, h) => sum + h.grams * h.product.bid, 0);
  const nisab = NISAB_GRAMS * nisabGram.bid;
  const due = total > 0 && total >= nisab - EPS;
  return {
    total, nisab, due,
    zakat: due ? total * ZAKAT_RATE : 0,
    inGold: due ? held.map(h => ({ karat: h.product.karat, grams: h.grams * ZAKAT_RATE })) : [],
  };
}
