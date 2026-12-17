import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAdminLoginInput, sanitizeSearchQuery } from './validation';

test('validateAdminLoginInput rejects empty fields', () => {
  const res = validateAdminLoginInput('', '');
  assert.equal(res.valid, false);
  assert.equal(res.emailError, 'required');
  assert.equal(res.passwordError, 'required');
});

test('validateAdminLoginInput rejects malformed email and short password', () => {
  const res = validateAdminLoginInput('badodor-admin', '123');
  assert.equal(res.valid, false);
  assert.equal(res.emailError, 'invalid');
  assert.equal(res.passwordError, 'too_short');
});

test('validateAdminLoginInput accepts valid admin Gmail and 6+ char password', () => {
  const res = validateAdminLoginInput('admin.badodar@gmail.com', 'securePass123');
  assert.equal(res.valid, true);
  assert.equal(res.emailError, null);
  assert.equal(res.passwordError, null);
});

test('sanitizeSearchQuery trims and limits input length', () => {
  assert.equal(sanitizeSearchQuery('  Groundnut  '), 'groundnut');
  assert.equal(sanitizeSearchQuery('a'.repeat(200)).length, 120);
});
