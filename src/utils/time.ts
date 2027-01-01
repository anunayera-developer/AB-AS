export interface DurationParts {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Returns current wall-clock components in Asia/Kolkata (IST, UTC+05:30)
 * regardless of the viewer's device timezone.
 */
function getISTComponents(date: Date) {
  const istMs = date.getTime() + 5.5 * 60 * 60 * 1000;
  const ist = new Date(istMs);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth() + 1,
    day: ist.getUTCDate(),
    hour: ist.getUTCHours(),
    minute: ist.getUTCMinutes(),
    second: ist.getUTCSeconds(),
  };
}

function daysInMonth(year: number, month1to12: number): number {
  return new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
}

export function calculateCalendarDurationIST(
  startYear: number,
  startMonth: number,
  startDay: number,
  now: Date = new Date()
): DurationParts {
  const cur = getISTComponents(now);

  // If before start date, return zeros
  const startTuple = [startYear, startMonth, startDay, 0, 0, 0];
  const curTuple = [cur.year, cur.month, cur.day, cur.hour, cur.minute, cur.second];
  for (let i = 0; i < 6; i++) {
    if (curTuple[i] < startTuple[i]) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    if (curTuple[i] > startTuple[i]) break;
  }

  let years = cur.year - startYear;
  let months = cur.month - startMonth;
  let days = cur.day - startDay;
  const hours = cur.hour;
  const minutes = cur.minute;
  const seconds = cur.second;

  if (days < 0) {
    months -= 1;
    let prevMonth = cur.month - 1;
    let prevYear = cur.year;
    if (prevMonth <= 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    days += daysInMonth(prevYear, prevMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours,
    minutes,
    seconds,
  };
}
