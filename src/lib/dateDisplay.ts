const DAY_MS = 24 * 60 * 60 * 1000;

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function daysUntil(endDate: string | null, from = new Date()): number | null {
  if (!endDate) {
    return null;
  }

  const parsed = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return Math.round((startOfLocalDay(parsed) - startOfLocalDay(from)) / DAY_MS);
}

export function isClosingWithinDays(endDate: string | null, from = new Date(), days = 3): boolean {
  const remainingDays = daysUntil(endDate, from);
  return remainingDays !== null && remainingDays >= 0 && remainingDays <= days;
}

export function dDayLabel(endDate: string | null, from = new Date()): string {
  const remainingDays = daysUntil(endDate, from);
  if (remainingDays === null) {
    return "-";
  }
  if (remainingDays < 0) {
    return "마감";
  }
  return `D-${remainingDays}`;
}
