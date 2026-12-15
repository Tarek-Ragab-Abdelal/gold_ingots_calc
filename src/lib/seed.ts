// The prices the pages were built with (see scripts/fetch-prices.mjs). They put
// real figures in the HTML and cover the moment before live prices arrive.
// Server code only: RootShell hands them to the app as page data, so a price
// refresh doesn't change the scripts people already have.
import saved from '@/data/prices.json';
import { productsFromBtc } from './goldApi';
import type { PriceSnapshot, WorldPrices } from './types';

const board: PriceSnapshot = { products: productsFromBtc(saved.board.rows), source: 'btc', fetchedAt: saved.board.at };
const world: WorldPrices = { xau: saved.world.xau, rates: saved.world.rates, fetchedAt: saved.world.at };

export interface BuiltPrices { board: PriceSnapshot; world: WorldPrices }
export const BUILT_PRICES: BuiltPrices = { board, world };
