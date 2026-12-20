// Countries, typed numbers, the shop check, zakat, carried-over data and addresses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkShopPrice, gramProductFor, zakatOn } from '../src/lib/calculator';
import { productsFromBtc, snapshotFor, worldSnapshot } from '../src/lib/goldApi';
import { marketFromTimeZone } from '../src/lib/markets';
import { caretAfter, cleanNumber, groupDigits, moneyIn } from '../src/lib/numbers';
import { allPages, href, readPath } from '../src/lib/routes';
import { DEFAULT_INPUTS, applyForm, sanitizeInputs } from '../src/lib/storage';
import type { PriceSnapshot } from '../src/lib/types';

const close = (a: number, b: number, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);
const board: PriceSnapshot = {
  products: productsFromBtc([
    { formatted_name: '21K Gold', ask: '5878.2', bid: '5807.2' },
    { formatted_name: '24K/ Gold', ask: '6717.1', bid: '6635.96' },
    { formatted_name: 'Gold Pound', ask: '47413', bid: '46613' },
  ]),
  source: 'btc', fetchedAt: 1_000_000,
};
const world = { xau: 3110.34768, rates: { USD: 1, EGP: 50, SAR: 3.75 }, fetchedAt: 2_000_000 };

test('typed numbers: Arabic digits, commas and a steady cursor', () => {
  assert.equal(cleanNumber('٧٦٬٥٠٠٫٢٥'), '76500.25');
  assert.equal(groupDigits('1234567.50'), '1,234,567.50');
  assert.equal(groupDigits('1.2.3'), '1.23');
  assert.equal(groupDigits('-5'), '5');
  assert.equal(caretAfter('12345', 5, '12,345'), 6);
  assert.equal(caretAfter('1234,567', 1, '1,234,567'), 1);
});

test('amounts convert with the currency and come back exactly as typed', () => {
  const typed = { value: '76,549', market: 'eg' as const };
  assert.equal(moneyIn(typed, 'sa', world.rates), '5,740');
  assert.equal(moneyIn(typed, 'eg', world.rates), '76,549');
  assert.equal(moneyIn({ value: '', market: 'eg' }, 'sa', world.rates), '');
});

test('world prices: US price times the rate, 22K outside Egypt only', () => {
  const sa = worldSnapshot(world, 'sa').products;
  assert.deepEqual(sa.map(p => p.karat), ['24k', '22k', '21k', '18k']);
  close(sa[0]!.ask, 100 * 3.75);
  close(gramProductFor(sa, '21k')!.ask, 100 * 3.75 * 0.875);
  assert.deepEqual(worldSnapshot(world, 'eg').products.map(p => p.karat), ['24k', '21k', '18k']);
});

test('Egypt shows BTC unless BTC is down and its last board is over an hour old', () => {
  const hour = 3_600_000;
  assert.equal(snapshotFor('eg', board, world, false, board.fetchedAt + 9 * hour).source, 'btc');
  assert.equal(snapshotFor('eg', board, world, true, board.fetchedAt + hour / 2).source, 'btc');
  assert.equal(snapshotFor('eg', board, world, true, board.fetchedAt + 2 * hour).source, 'spot');
  assert.equal(snapshotFor('eg', board, { ...world, fetchedAt: 1 }, true, board.fetchedAt + 2 * hour).source, 'btc');
  assert.equal(snapshotFor('sa', board, world, false, 0).source, 'spot');
});

test('shop price: what is above the gold, and what selling gets back', () => {
  const g21 = gramProductFor(board.products, '21k')!;
  const r = checkShopPrice(g21, 12.5, 76500)!;
  close(r.goldValue, 73477.5);
  close(r.over, 3022.5);
  close(r.overPerGram, 241.8);
  close(r.overPercent, 4.11);
  close(r.sellValue, 72590);
  close(r.breakEvenPercent, 5.39);
  assert.ok(checkShopPrice(g21, 12.5, 70000)!.over < 0);
  assert.equal(checkShopPrice(g21, 0, 76500), null);
});

test('zakat: 2.5% of the sell value from 85 g of the nisab karat', () => {
  const r = zakatOn(board.products, { '24k': 60, '21k': 40 }, '21k')!;
  close(r.total, 60 * 6635.96 + 40 * 5807.2);
  close(r.zakat, r.total * 0.025);
  assert.deepEqual(r.inGold.map(g => [g.karat, g.grams]), [['24k', 1.5], ['21k', 1]]);
  assert.equal(zakatOn(board.products, { '21k': 85 }, '21k')!.due, true);
  assert.equal(zakatOn(board.products, { '21k': 84.9 }, '21k')!.due, false);
  assert.equal(zakatOn(board.products, { '21k': 85 }, '24k')!.due, false);
  assert.equal(zakatOn(board.products, {}, '21k')!.due, false);
});

test('country guess from the time zone; US time keeps Egypt for crawlers', () => {
  assert.equal(marketFromTimeZone('Asia/Riyadh'), 'sa');
  assert.equal(marketFromTimeZone('America/Los_Angeles'), null);
  assert.equal(marketFromTimeZone(undefined), null);
});

test('saved inputs survive bad data, and old calculations open in the right tool', () => {
  assert.deepEqual(sanitizeInputs(null), DEFAULT_INPUTS);
  assert.deepEqual(sanitizeInputs({ shop: 'x', zakat: { grams: 4 }, fee: { value: 3 } }), DEFAULT_INPUTS);
  const old = { calcType: 'moneyToGold', productId: 'gold_pound', pieces: '1', weight: '1', fee: '', budget: '90000', buyMode: 'pieces' } as const;
  const next = applyForm(DEFAULT_INPUTS, old, 'eg');
  assert.deepEqual([next.budget.value, next.budgetBuys, next.weight], ['90000', 'pounds', '10']);
  // Ingots are no longer products: they open as 24K gold of the same weight.
  const ingot = applyForm(DEFAULT_INPUTS, { ...old, calcType: 'goldToMoney', productId: 'ingot_20' }, 'eg');
  assert.deepEqual([ingot.productId, ingot.weight], ['24k_gold', '20']);
  assert.equal(sanitizeInputs({ productId: 'gold_ounce' }).weight, '31.1035');
});

test('addresses: build and read back, and every one is available offline', () => {
  assert.equal(href('value', 'ar'), '/calculator/');
  assert.equal(href('value', 'en', 'sa'), '/en/calculator/sa/');
  assert.equal(href('value', 'en', 'jo'), '/en/calculator/');
  assert.equal(href('home', 'en'), '/en/');
  const sw = readFileSync('public/sw.js', 'utf8');
  for (const { page, market } of allPages()) {
    for (const lang of ['ar', 'en'] as const) {
      const url = href(page, lang, market);
      assert.deepEqual(readPath(url), { page, market: market ?? null }, url);
      assert.deepEqual(readPath(url.slice(0, -1) || '/'), { page, market: market ?? null }, url);
      assert.ok(sw.includes(`'${url}'`), `${url} missing from public/sw.js`);
    }
  }
  assert.equal(readPath('/nope/').page, null);
});

test('both homepages name the site the same way for search results', async () => {
  const { appJsonLd } = await import('../src/lib/seo');
  for (const lang of ['ar', 'en'] as const) {
    const graph = JSON.parse(appJsonLd(lang))['@graph'];
    const site = graph.find((n: { '@type': string }) => n['@type'] === 'WebSite');
    assert.equal(site.name, 'Gold Calculator');
    assert.equal(site.url, 'https://gold.tarekragab.com/');
    assert.ok(site.alternateName.includes('حاسبة الذهب'));
    assert.ok(graph.some((n: { '@type': string }) => n['@type'] === 'WebApplication'));
  }
});
