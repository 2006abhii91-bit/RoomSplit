const test = require('node:test');
const assert = require('node:assert');
const b = require('../utils/balanceCalculator');

test('paise remainder is preserved', () => {
  assert.deepStrictEqual(b.splitEqually(100, ['a', 'b', 'c']).map((s) => s.share), [33.34, 33.33, 33.33]);
});
test('partial and full settlement', () => {
  const e = [{ paidBy: 'a', amount: 600, splitDetails: b.splitEqually(600, ['a', 'b', 'c']) }];
  const part = b.calculateNet(e, [{ sender: 'b', receiver: 'a', amount: 50 }]);
  assert.deepStrictEqual([...part.values()], [35000, -15000, -20000]);
  const full = b.calculateNet(e, [{ sender: 'b', receiver: 'a', amount: 200 }, { sender: 'c', receiver: 'a', amount: 200 }]);
  assert.deepStrictEqual(b.suggestPayments(full), []);
});
