// End-to-end check against a running server: npm run smoke
const assert = require('node:assert');
const BASE = process.env.API_URL || 'http://localhost:5000/api';
async function call(method, path, token, body, expected = 200) {
  const res = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  const data = await res.json();
  assert.strictEqual(res.status, expected, `${method} ${path}: ${JSON.stringify(data)}`);
  console.log('ok', method, path, res.status);
  return data;
}
(async () => {
  const [a, r] = await Promise.all(['Ajay', 'Rahul'].map((name) => call('POST', '/auth/register', null, { name, email: `${name}${Date.now()}@test.com`, password: 'password123' }, 201)));
  const { group } = await call('POST', '/groups', a.token, { name: 'Flat 101' }, 201);
  await call('POST', '/groups/join', r.token, { inviteCode: group.inviteCode });
  await call('POST', '/expenses', a.token, { groupId: group._id, title: 'Wi-Fi', amount: 600, paidBy: a.user._id, participants: [a.user._id, r.user._id] }, 201);
  const pay = { groupId: group._id, sender: r.user._id, receiver: a.user._id };
  await call('POST', '/settlements', r.token, { ...pay, amount: 301 }, 400);
  await call('POST', '/settlements', r.token, { ...pay, amount: 100 }, 201);
  assert.strictEqual((await call('GET', `/balances/${group._id}/me`, r.token)).youOwe, 200);
  await call('POST', '/settlements', r.token, { ...pay, amount: 200 }, 201);
  assert.deepStrictEqual((await call('GET', `/balances/${group._id}/suggestions`, a.token)).suggestions, []);
  console.log('All workflows passed');
})().catch((e) => { console.error(e.message); process.exit(1); });
