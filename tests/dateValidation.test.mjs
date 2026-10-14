import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateBirthday,
  formatBirthdayDisplay,
  isLeapYear,
  getDaysInMonth,
} from '../src/utils/dateValidation.ts';

test('isLeapYear handles standard, century, and 400-year leap rules', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(1900), false);
  assert.equal(isLeapYear(2023), false);
});

test('getDaysInMonth returns correct days for all months and February leap conditions', () => {
  assert.equal(getDaysInMonth(1), 31);
  assert.equal(getDaysInMonth(4), 30);
  assert.equal(getDaysInMonth(2, 2024), 29);
  assert.equal(getDaysInMonth(2, 2023), 28);
  assert.equal(getDaysInMonth(2), 29); // when year omitted, allow 29
});

test('validateBirthday rejects invalid calendar dates and accepts valid ones', () => {
  // Valid dates
  assert.equal(validateBirthday(15, 10, 1998).valid, true);
  assert.equal(validateBirthday(29, 2, 2024).valid, true);
  assert.equal(validateBirthday(29, 2).valid, true); // year omitted

  // Invalid dates
  assert.equal(validateBirthday(31, 4).valid, false); // April has 30 days
  assert.equal(validateBirthday(29, 2, 2023).valid, false); // 2023 not leap
  assert.equal(validateBirthday(32, 1).valid, false);
  assert.equal(validateBirthday(0, 5).valid, false);
  assert.equal(validateBirthday(10, 13).valid, false);
});

test('formatBirthdayDisplay creates tasteful display with and without year', () => {
  assert.equal(formatBirthdayDisplay({ day: 15, month: 10 }), 'October 15th');
  assert.match(formatBirthdayDisplay({ day: 15, month: 10, year: 1998 }), /October 15th, 1998/);
});
