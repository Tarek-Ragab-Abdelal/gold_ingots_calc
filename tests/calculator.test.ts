// Pricing tests against a real BTC board (6 Dec 2026). Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapBtcRow } from '../src/lib/goldApi';
import { bestMix, calculate, estimateFee, validate } from '../src/lib/calculator';
import type { FormState, GoldProduct } from '../src/lib/types';

const rows = [
  { formatted_name: 'Gold Pound', ask: '47528.0', bid: '46802.0' },
  { formatted_name: '21K Gold', ask: '5906.1', bid: '5843.8' },
  { formatted_name: '24K/ Gold', ask: '6749.01', bid: '6677.84' },
  { formatted_name: '5 Gram Ingot', ask: '33974.0', bid: '33432.0' },
  { formatted_name: '10 Gram Ingot', ask: '67949.0', bid: '66863.0' },
  { formatted_name: '20 Gram Ingot', ask: '135817.0', bid: '133726.0' },
  { formatted_name: 'Gold Ounce', ask: '211154.0', bid: '207964.0' },
  { formatted_name: '50 Gram Ingot', ask: '338968.0', bid: '333890.0' },
  { formatted_name: '100 Gram Ingot', ask: '677937.0', bid: '667780.0' },
  { formatted_name: 'Something new', ask: '1', bid: '1' },
];
const products = rows.map(mapBtcRow).filter((p): p is GoldProduct => p !== null);
products.push({ id: '18k_gold', name: '18K Gold', karat: '18k', kind: 'gram', weight: 1, ask: 5061.76, bid: 5008.38, estimated: true });

const form = (f: Partial<FormState>): FormState => ({
  calcType: 'goldToMoney', productId: '21k_gold', pieces: '1', weight: '1', fee: '', budget: '100000', buyMode: 'pieces', ...f,
});
const close = (a: number, b: number, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test('maps the BTC board to products and skips unknown rows', () => {
  assert.equal(products.length, 10);
  const pound = products.find(p => p.id === 'gold_pound')!;
  assert.deepEqual([pound.kind, pound.karat, pound.weight, pound.ask], ['piece', '21k', 8, 47528]);
  assert.equal(products.find(p => p.id === 'gold_ounce')!.weight, 31.1034768);
  assert.equal(products.find(p => p.id === 'ingot_5')!.karat, '24k');
});

test('gold by the gram uses the weight (1 × 5 g of 21K is 5 g, not 1 g)', () => {
  const { result } = calculate(form({ pieces: '1', weight: '5' }), products);
  assert.ok(result && result.type === 'goldToMoney');
  close(result.totalWeight, 5);
  close(result.goldValue, 5 * 5906.1);
  close(result.sellTotal, 5 * 5843.8); // no workmanship taken off a sale
  // A little over the 8 g pound's 34.9 per gram, because the piece is lighter.
  assert.ok(result.fee!.perGram > 47528 / 8 - 5906.1 && result.fee!.perGram < 40);
  close(result.buyTotal, 5 * (5906.1 + result.fee!.perGram));
});

const perGram = (id: string, grams: number) => estimateFee(products, products.find(p => p.id === id)!, grams).perGram;

test('workmanship per gram falls with weight and matches BTC at its own ingot sizes', () => {
  const five = 33974 / 5 - 6749.01;
  close(perGram('24k_gold', 5), five);
  close(perGram('24k_gold', 20), 135817 / 20 - 6749.01);
  close(perGram('24k_gold', 100), 677937 / 100 - 6749.01);
  // Lighter than anything BTC lists: the usual ratio to the 5 g rate.
  close(perGram('24k_gold', 1), (five * 185) / 85);
  close(perGram('24k_gold', 2.5), (five * 110) / 85);
  close(perGram('21k_gold', 8), 47528 / 8 - 5906.1);
  for (const id of ['24k_gold', '21k_gold']) {
    const fees = [0.5, 1, 2, 2.5, 4, 5, 8, 15, 20, 31.1, 50, 100, 250].map(w => perGram(id, w));
    // Two of BTC's own ingots can differ by pennies the other way.
    fees.slice(1).forEach((f, i) => assert.ok(f <= fees[i]! + 0.2, `${id}: ${fees.join(' ')}`));
    assert.ok(fees[1]! > fees[5]! * 1.3 && fees[5]! > fees[11]!);
  }
});

test('ingots priced at the gram price give no workmanship, never a broken number', () => {
  const g24 = products.find(p => p.id === '24k_gold')!;
  const flat = products.map(p => (p.kind === 'piece' && p.karat === '24k' ? { ...p, ask: p.weight * g24.ask } : p));
  assert.ok(estimateFee(flat, g24, 1).perGram < 1e-6);
  for (const w of [1, 8, 50]) assert.ok(Number.isFinite(estimateFee(flat, flat.find(p => p.id === '21k_gold')!, w).perGram));
});

test('the weight of each piece sets the rate, not the count', () => {
  const one = calculate(form({ productId: '24k_gold', pieces: '10', weight: '1' }), products).result;
  const ten = calculate(form({ productId: '24k_gold', pieces: '1', weight: '10' }), products).result;
  assert.ok(one?.type === 'goldToMoney' && ten?.type === 'goldToMoney');
  assert.ok(one.workmanship > ten.workmanship * 2);
  close(ten.buyTotal, 67949); // what BTC's own 10 g ingot costs
});

test('a typed workmanship wins; 18K is 2% by default; unknown outside Egypt', () => {
  const typed = calculate(form({ productId: '18k_gold', pieces: '2', weight: '5', fee: '100' }), products).result;
  assert.ok(typed && typed.type === 'goldToMoney');
  close(typed.totalWeight, 10);
  close(typed.buyTotal, 10 * (5061.76 + 100));
  close(perGram('18k_gold', 5), 5061.76 * 0.02);
  const grams = products.filter(p => p.kind === 'gram');
  assert.equal(estimateFee(grams, grams[0]!, 5).source, 'none');
  // Egypt without BTC's board: the usual figures.
  const egypt = grams.map(p => ({ ...p, usualFees: true }));
  assert.equal(estimateFee(egypt, egypt.find(p => p.karat === '24k')!, 1).perGram, 185);
  assert.equal(estimateFee(egypt, egypt.find(p => p.karat === '21k')!, 8).perGram, 75);
});

test('coins and ingots use the dealer piece price both ways', () => {
  const r = calculate(form({ productId: 'ingot_5', pieces: '2' }), products).result;
  assert.ok(r && r.type === 'goldToMoney');
  close(r.buyTotal, 67948);
  close(r.sellTotal, 66864);
  close(r.totalWeight, 10);
  close(r.workmanship, 67948 - 10 * 6749.01);
});

test('validation: whole numbers for pieces, positive values, product required', () => {
  assert.equal(validate(form({ productId: 'ingot_5', pieces: '1.5' }), products).pieces, 'Enter a whole number');
  assert.equal(validate(form({ pieces: '0' }), products).pieces, 'Enter a number above 0');
  assert.equal(validate(form({ pieces: '-3' }), products).pieces, 'Enter a number above 0');
  assert.equal(validate(form({ weight: '' }), products).weight, 'Enter the weight');
  assert.equal(validate(form({ productId: 'nope' }), products).product, 'Choose a product');
  assert.equal(validate(form({ calcType: 'moneyToGold', budget: 'abc' }), products).budget, 'Enter a number above 0');
  assert.deepEqual(validate(form({ pieces: '1,000' }), products), {});
});

test('cash to gold: one consistent answer from the best mix of real ingots', () => {
  const r = calculate(form({ calcType: 'moneyToGold', productId: '24k_gold', budget: '150000' }), products).result;
  assert.ok(r && r.type === 'moneyToGold');
  assert.equal(r.mode, 'mix');
  const total = r.items.reduce((s, i) => s + i.cost, 0);
  close(r.spent, total);
  close(r.left, 150000 - total);
  assert.ok(r.left >= 0);
  close(r.grams, 20); // 20 g ingot (135,817); nothing else fits in the 14,183 left
  close(r.sellBack, 133726);
});

test('best mix gets the most grams, not just the biggest piece first', () => {
  const pieces: GoldProduct[] = [
    { id: 'a', name: 'A', karat: '24k', kind: 'piece', weight: 10, ask: 100, bid: 90 },
    { id: 'b', name: 'B', karat: '24k', kind: 'piece', weight: 6, ask: 55, bid: 50 },
  ];
  // Greedy takes 1 × 10 g (100) and stops; two 6 g pieces (110) give 12 g.
  const mix = bestMix(110, pieces);
  assert.equal(mix.reduce((s, i) => s + i.count * i.product.weight, 0), 12);
});

test('cash to gold by the gram includes workmanship', () => {
  const r = calculate(form({ calcType: 'moneyToGold', productId: '21k_gold', budget: '100000', buyMode: 'grams' }), products).result;
  assert.ok(r && r.type === 'moneyToGold');
  close(r.grams * (5906.1 + r.fee!.perGram), 100000);
  close(r.workmanship + r.grams * 5906.1, 100000);
});

test('a budget below the cheapest piece says so', () => {
  const r = calculate(form({ calcType: 'moneyToGold', productId: '24k_gold', budget: '3000' }), products).result;
  assert.ok(r && r.type === 'moneyToGold');
  assert.equal(r.cheapest?.id, 'ingot_5');
  assert.equal(r.items.length, 0);
});

test('cash to gold for a single coin counts whole coins', () => {
  const r = calculate(form({ calcType: 'moneyToGold', productId: 'gold_pound', budget: '100000' }), products).result;
  assert.ok(r && r.type === 'moneyToGold');
  assert.equal(r.pieces, 2);
  close(r.left, 100000 - 2 * 47528);
});
