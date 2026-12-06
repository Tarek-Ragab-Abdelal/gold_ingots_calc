// Shared types for the gold calculator.

export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark';
export type CalculationType = 'goldToMoney' | 'moneyToGold';
export type BuyMode = 'pieces' | 'grams';
export type ToastType = 'info' | 'success' | 'warning' | 'error';
export type GoldKarat = '18k' | '21k' | '24k';

/**
 * A priced product.
 * - 'gram' products (21K, 24K, 18K) are priced per gram, before workmanship.
 * - 'piece' products (gold pound, ingots, ounce) are priced per piece, workmanship included.
 */
export interface GoldProduct {
  id: string;
  /** English name, also the translation key. */
  name: string;
  karat: GoldKarat;
  kind: 'gram' | 'piece';
  /** Grams per unit: 1 for gram products, the piece weight otherwise. */
  weight: number;
  /** What you pay per unit. */
  ask: number;
  /** What the dealer pays you per unit. */
  bid: number;
  /** Worked out by the app, not quoted by the dealer. */
  estimated?: boolean;
}

/** One set of prices and where they came from. */
export interface PriceSnapshot {
  products: GoldProduct[];
  /** 'btc' is the dealer's live board; 'spot' is an estimate from the world gold price. */
  source: 'btc' | 'spot';
  /** When this app fetched them (ms since epoch). */
  fetchedAt: number;
}

/** What the person typed. Kept as strings, like the inputs. */
export interface FormState {
  calcType: CalculationType;
  productId: string;
  pieces: string;
  weight: string;
  /** Workmanship per gram the person typed; empty means use the live estimate. */
  fee: string;
  budget: string;
  buyMode: BuyMode;
}

export type FieldName = 'product' | 'pieces' | 'weight' | 'fee' | 'budget';
/** Field name to a translation key for the problem. */
export type FieldErrors = Partial<Record<FieldName, string>>;

/** How the workmanship per gram was chosen. */
export interface FeeInfo {
  perGram: number;
  /** 'live': implied by a dealer piece price; 'custom': typed in; 'none': unknown. */
  source: 'live' | 'custom' | 'none';
  /** The piece the live figure was read from, e.g. "Gold Pound". */
  basis?: string;
}

export interface GoldToMoneyResult {
  type: 'goldToMoney';
  product: GoldProduct;
  pieces: number;
  weightPerPiece: number;
  totalWeight: number;
  /** Raw gold value at the dealer's buy price. */
  goldValue: number;
  workmanship: number;
  buyTotal: number;
  sellTotal: number;
  fee?: FeeInfo;
}

export interface MixItem {
  product: GoldProduct;
  count: number;
  cost: number;
}

export interface MoneyToGoldResult {
  type: 'moneyToGold';
  product: GoldProduct;
  budget: number;
  /** 'single': whole pieces of the chosen piece product; 'mix': best mix of pieces; 'grams': fractional grams. */
  mode: 'single' | 'mix' | 'grams';
  items: MixItem[];
  grams: number;
  pieces: number;
  spent: number;
  left: number;
  workmanship: number;
  fee?: FeeInfo;
  /** What the dealer would pay back for it right away. */
  sellBack: number;
  /** Set when the budget can't buy even the cheapest piece. */
  cheapest?: GoldProduct;
}

export type CalculationResult = GoldToMoneyResult | MoneyToGoldResult;

export interface HistoryItem {
  id: number;
  timestamp: string;
  form: FormState;
  productName: string;
  karat: GoldKarat;
  /** The headline figure and its unit, as shown when it was saved. */
  value: number;
  unit: 'EGP' | 'g' | 'pieces';
  /** Short description of the input, e.g. "1 × 8 g" or "100,000 EGP". */
  detail: string;
}

export class ApiError extends Error {
  constructor(message: string, public source: string, public statusCode?: number) {
    super(message);
    this.name = 'ApiError';
  }
}
