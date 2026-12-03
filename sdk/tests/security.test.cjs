const test = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const sdk = require('../dist');
const rootSdk = require('../../dist');

process.env.ETHORA_CHAT_API_URL = 'https://example.invalid';
const makeService = (implementation = sdk) => new implementation.EthoraSDKService({ chatAppId: 'app', chatAppSecret: 'test-secret' });

test('createUser generates independent passwords and keeps supplied passwords', async () => {
  const service = makeService();
  const sent = [];
  service.httpClient.request = async (config) => { sent.push(config.data); return { data: {} }; };
  await service.createUser('same-user');
  await service.createUser('same-user');
  await service.createUser('other-user', { password: 'chosen-password' });
  const passwords = sent.map((x) => x.usersList[0].password);
  assert.match(passwords[0], /^[a-f0-9]{64}$/);
  assert.notEqual(passwords[0], passwords[1]);
  assert.equal(passwords[2], 'chosen-password');
});

test('published root build also uses random credentials', async () => {
  const service = makeService(rootSdk);
  const sent = [];
  service.httpClient.request = async (config) => { sent.push(config.data); return { data: {} }; };
  await service.createUser('same-user');
  await service.createUser('same-user');
  assert.notEqual(sent[0].usersList[0].password, sent[1].usersList[0].password);
  assert.match(sent[0].usersList[0].password, /^[a-f0-9]{64}$/);
});

test('logs and errors never include credentials from requests or responses', async () => {
  const service = makeService();
  const lines = [];
  const original = { ...console };
  for (const level of ['debug', 'info', 'warn', 'error']) console[level] = (...args) => lines.push(args.join(' '));
  try {
    service.httpClient.request = async () => ({ data: {} });
    await service.createUser('user', { password: 'private-password', token: 'private-payload-token' });
    service.httpClient.request = async (config) => {
      throw new axios.AxiosError('failed', 'ERR_BAD_REQUEST', config, {}, { status: 400, data: { token: 'private-response-token' }, config });
    };
    await assert.rejects(service.createUser('user', { password: 'private-password' }), (error) => {
      assert.equal(error.status, 400);
      assert.deepEqual(error.response, { status: 400, data: { token: "[redacted]" } });
      assert.equal(error.config, undefined);
      assert.doesNotMatch(error.message, /private-|Bearer|eyJ/);
      return true;
    });
    assert.doesNotMatch(lines.join('\n'), /private-|test-secret|Bearer|eyJ/);
  } finally {
    for (const level of ['debug', 'info', 'warn', 'error']) console[level] = original[level];
  }
});
