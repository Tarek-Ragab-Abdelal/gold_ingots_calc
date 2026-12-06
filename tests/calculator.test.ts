// Pricing tests against a real BTC board (6 Dec 2026). Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapBtcRow } from '../src/lib/goldApi';
import { bestMix, calculate, liveFee, validate } from '../src/lib/calculator';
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
  // Live 21K workmanship comes from the pound: 47528 / 8 − 5906.1 = 34.9 per gram
  close(result.fee!.perGram, 47528 / 8 - 5906.1);
  close(result.buyTotal, 5 * (47528 / 8));
});

test('workmanship tier follows the weight of each piece, not the count', () => {
  const g24 = products.find(p => p.id === '24k_gold')!;
  close(liveFee(products, g24, 100).perGram, 677937 / 100 - 6749.01);
  close(liveFee(products, g24, 12).perGram, 67949 / 10 - 6749.01);
  assert.equal(liveFee(products, g24, 1).basis, '5 Gram Ingot');
});

test('a typed workmanship wins over the estimate, and 18K has no estimate', () => {
  const typed = calculate(form({ productId: '18k_gold', pieces: '2', weight: '5', fee: '100' }), products).result;
  assert.ok(typed && typed.type === 'goldToMoney');
  close(typed.totalWeight, 10);
  close(typed.buyTotal, 10 * (5061.76 + 100));
  const none = calculate(form({ productId: '18k_gold', pieces: '2', weight: '5' }), products).result;
  assert.ok(none && none.type === 'goldToMoney');
  assert.equal(none.fee!.source, 'none');
  close(none.buyTotal, 10 * 5061.76);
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
