
// Get the start and end of a date in Pakistan time.
export function getPakistanDayRange(dateString) {
  // Check that the date is in YYYY-MM-DD format.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    throw new Error("Date must be in YYYY-MM-DD format");
  }

  // Pakistan uses UTC+5.
  const start = new Date(`${dateString}T00:00:00+05:00`);

  // Check that the supplied date is valid.
  if (Number.isNaN(start.getTime()) ||
      start.toISOString().slice(0, 10) !== dateString &&
      new Date(`${dateString}T12:00:00+05:00`).toISOString().slice(0, 10) !== dateString) {
    throw new Error("Invalid date");
  }

  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  return { start, end };
}
