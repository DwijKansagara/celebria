import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUsername, resolveRecipient, RECIPIENTS } from '../src/config/recipients.ts';

test('normalizeUsername handles casing and whitespace', () => {
  assert.equal(normalizeUsername('  kavya.jethva  '), 'kavya.jethva');
  assert.equal(normalizeUsername('Kavya.Jethva'), 'kavya.jethva');
  assert.equal(normalizeUsername('  KAVYA.JETHVA \n'), 'kavya.jethva');
  assert.equal(normalizeUsername(''), '');
  assert.equal(normalizeUsername('   '), '');
});

test('resolveRecipient recognizes Kavya with various inputs', () => {
  const resultExact = resolveRecipient('kavya.jethva');
  assert.ok(resultExact);
  assert.equal(resultExact.displayName, 'Kavya');
  assert.equal(resultExact.welcomeHeadline, 'Welcome, Kavya.');
  assert.equal(resultExact.confirmationMessage, 'Your birthday surprise is coming soon.');

  const resultTrimmed = resolveRecipient('  kavya.jethva  ');
  assert.ok(resultTrimmed);
  assert.equal(resultTrimmed.displayName, 'Kavya');

  const resultCase = resolveRecipient('KAVYA.JETHVA');
  assert.ok(resultCase);
  assert.equal(resultCase.displayName, 'Kavya');
});

test('resolveRecipient rejects unrecognized usernames without leaking candidates', () => {
  assert.equal(resolveRecipient('admin'), null);
  assert.equal(resolveRecipient('unknown.user'), null);
  assert.equal(resolveRecipient('kavya'), null);
  assert.equal(resolveRecipient(''), null);
  assert.equal(resolveRecipient('   '), null);
});

test('RECIPIENTS configuration satisfies recipient isolation constraints', () => {
  // Only Kavya should be configured currently
  assert.equal(RECIPIENTS.length, 1);
  const kavya = RECIPIENTS[0];
  assert.equal(kavya.username, 'kavya.jethva');
  assert.equal(kavya.displayName, 'Kavya');

  // Verify no confidential dates or passwords stored
  assert.equal('password' in kavya, false);
  assert.equal('birthDate' in kavya, false);
  assert.equal('date' in kavya, false);
});
