export interface BirthdayDate {
  day: number;
  month: number; // 1-12
  year?: number; // Optional
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const MONTH_OPTIONS = MONTH_NAMES.map((name, index) => ({
  value: index + 1,
  label: name,
}));

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(month: number, year?: number): number {
  if (month < 1 || month > 12) return 31;
  if (month === 2) {
    if (year !== undefined && !isNaN(year)) {
      return isLeapYear(year) ? 29 : 28;
    }
    // If year is omitted, allow 29 for potential leap-day birthdays
    return 29;
  }
  if ([4, 6, 9, 11].includes(month)) {
    return 30;
  }
  return 31;
}

export function validateBirthday(
  day: number,
  month: number,
  year?: number
): { valid: boolean; error?: string } {
  if (!day || isNaN(day) || day < 1) {
    return { valid: false, error: 'Please enter a valid birthday day (1-31).' };
  }
  if (!month || isNaN(month) || month < 1 || month > 12) {
    return { valid: false, error: 'Please select a valid birth month.' };
  }

  const maxDays = getDaysInMonth(month, year);
  if (day > maxDays) {
    const monthName = MONTH_NAMES[month - 1];
    if (month === 2 && day === 29 && year && !isLeapYear(year)) {
      return { valid: false, error: `${year} is not a leap year, so February only has 28 days.` };
    }
    return { valid: false, error: `${monthName} only has ${maxDays} days.` };
  }

  if (year !== undefined && !isNaN(year)) {
    const currentYear = new Date().getFullYear();
    if (year < 1900 || year > currentYear) {
      return { valid: false, error: `Year must be between 1900 and ${currentYear}.` };
    }
  }

  return { valid: true };
}

export function formatBirthdayDisplay(bday: BirthdayDate): string {
  const monthName = MONTH_NAMES[bday.month - 1] || 'Celebration';
  const dayStr = `${bday.day}${getOrdinalSuffix(bday.day)}`;

  if (bday.year) {
    const age = calculateAge(bday.day, bday.month, bday.year);
    const ageStr = age ? ` · ${age}${getOrdinalSuffix(age)} Birthday` : '';
    return `${monthName} ${dayStr}, ${bday.year}${ageStr}`;
  }

  return `${monthName} ${dayStr}`;
}

function getOrdinalSuffix(n: number): string {
  const j = n % 10;
  const k = n % 100;
  if (j === 1 && k !== 11) return 'st';
  if (j === 2 && k !== 12) return 'nd';
  if (j === 3 && k !== 13) return 'rd';
  return 'th';
}

export function calculateAge(day: number, month: number, year: number): number | null {
  if (!year) return null;
  const today = new Date();
  let age = today.getFullYear() - year;
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  if (currentMonth < month || (currentMonth === month && currentDay < day)) {
    age--;
  }
  return Math.max(0, age);
}
