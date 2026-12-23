import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { rankSellableProducts } from '../src/lib/productSearch.js';

const catalogue = [
  { id: '1', title: 'Nalla Karam Powder', short_description: 'Podi that is often served with ghee rice', category_name: 'Spices' },
  { id: '2', title: 'Garlic Karam', short_description: 'Spicy karam', category_name: 'Spices' },
  { id: '3', title: 'Pure Cow Ghee', short_description: 'Cow ghee', category_name: 'Ghee', product_group: 'Ghee' },
  { id: '4', title: 'Pure Buffalo Ghee', short_description: 'Buffalo ghee', category_name: 'Ghee', product_group: 'Ghee' },
  { id: '5', title: 'Multi Floral Honey', short_description: 'Honey', category_name: 'Honey' },
  { id: '6', title: 'Tulsi Honey', category_name: 'Honey' },
  { id: '7', title: 'Organic Foxtail Millet', category_name: 'Millets' },
];

describe('rankSellableProducts', () => {
  it('ranks ghee products ahead of karam descriptions', () => {
    const results = rankSellableProducts(catalogue, 'ghee');
    assert.deepEqual(results.map((row) => row.title), [
      'Pure Buffalo Ghee',
      'Pure Cow Ghee',
    ]);
  });

  it('finds honey products', () => {
    const results = rankSellableProducts(catalogue, 'honey');
    assert.equal(results.length, 2);
    assert.ok(results.every((row) => row.title.toLowerCase().includes('honey')));
  });

  it('finds cow ghee without buffalo ghee', () => {
    const results = rankSellableProducts(catalogue, 'cow ghee');
    assert.deepEqual(results.map((row) => row.title), ['Pure Cow Ghee']);
  });

  it('finds buffalo ghee from buffalo', () => {
    const results = rankSellableProducts(catalogue, 'buffalo');
    assert.deepEqual(results.map((row) => row.title), ['Pure Buffalo Ghee']);
  });

  it('returns nothing only when the catalogue has no match', () => {
    assert.deepEqual(rankSellableProducts(catalogue, 'quinoa'), []);
  });
});
