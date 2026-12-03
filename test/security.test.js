const test = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');

process.env.ETHORA_CHAT_API_URL = 'https://example.invalid';
process.env.ETHORA_CHAT_APP_ID = 'app123';
process.env.ETHORA_CHAT_APP_SECRET = 'secret123';

const { EthoraSDKService } = require('../dist/repositories/EthoraSDKService');

function failing(status, data) {
  return async (config) => {
    throw new axios.AxiosError('failed', 'ERR_BAD_REQUEST', config, {}, { status, data, config });
  };
}

async function captureConsole(run) {
  const lines = [];
  const original = {};
  for (const level of ['debug', 'info', 'warn', 'error']) {
    original[level] = console[level];
    console[level] = (...args) => lines.push(args.join(' '));
  }
  try {
    await run();
  } finally {
    Object.assign(console, original);
  }
  return lines.join('\n');
}

test('createUser without a password sends an independent random one', async () => {
  const service = new EthoraSDKService();
  const sent = [];
  service.httpClient.request = async (config) => { sent.push(config.data.usersList[0].password); return { data: {} }; };
  await service.createUser('same-user');
  await service.createUser('same-user');
  await service.createUser('same-user', { password: 'chosen-password' });
  assert.match(sent[0], /^[a-f0-9]{64}$/);
  assert.notEqual(sent[0], sent[1]);
  assert.equal(sent[2], 'chosen-password');
});

test('logs and thrown errors carry no credentials, in any NODE_ENV', async () => {
  const service = new EthoraSDKService();
  const jwtLike = 'eyJhbGci.eyJkYXRh.c2lnbmF0dXJl';
  const logs = await captureConsole(async () => {
    service.httpClient.request = async () => ({ data: {} });
    await service.createUser('user', { password: 'private-password' });
    service.httpClient.request = failing(400, {
      error: `bad token ${jwtLike}`,
      user: { password: 'private-password', refreshToken: 'private-token' },
    });
    await assert.rejects(service.createUser('user', { password: 'private-password' }), (error) => {
      assert.equal(error.status, 400);
      assert.equal(error.config, undefined);
      assert.doesNotMatch(JSON.stringify(error.response) + error.message, /private-|eyJ/);
      return true;
    });
  });
  assert.doesNotMatch(logs, /private-|secret123|Bearer|eyJ/);
});

test('"not found" 422 is still ignored on delete', async () => {
  const service = new EthoraSDKService();
  service.httpClient.request = failing(422, 'Chat not found');
  await captureConsole(async () => {
    assert.deepEqual(await service.deleteChatRoom('room-1'), { ok: false, reason: 'Chat room not found' });
    assert.deepEqual(await service.deleteUsers(['user-1']), { ok: false });
  });
});
