import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPrivateOrReservedIp,
  validatePublicHttpUrl,
} from './urlSafety.ts';

test('blocks loopback, private, link-local, metadata, and IPv6 private ranges', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.0.0.5'), true);
  assert.equal(isPrivateOrReservedIp('172.16.4.1'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.10'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('0.0.0.0'), true);
  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('fe80::1'), true);
  assert.equal(isPrivateOrReservedIp('fd00::1'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('93.184.216.34'), false);
});

test('validatePublicHttpUrl allows clean public domains and blocks SSRF attempts', () => {
  const valid = validatePublicHttpUrl('globalinfosoft.in');
  assert.equal(valid.ok, true);
  assert.equal(valid.normalizedUrl, 'https://globalinfosoft.in/');

  assert.equal(validatePublicHttpUrl('http://localhost:3000').ok, false);
  assert.equal(validatePublicHttpUrl('http://127.0.0.1/admin').ok, false);
  assert.equal(validatePublicHttpUrl('http://169.254.169.254/latest/meta-data/').ok, false);
  assert.equal(validatePublicHttpUrl('http://metadata.google.internal').ok, false);
  assert.equal(validatePublicHttpUrl('file:///etc/passwd').ok, false);
  assert.equal(validatePublicHttpUrl('javascript:alert(1)').ok, false);
  assert.equal(validatePublicHttpUrl('https://user:pass@example.com').ok, false);
  assert.equal(validatePublicHttpUrl('http://2130706433').ok, false);
  assert.equal(validatePublicHttpUrl('https://example.com:8080').ok, false);
});
