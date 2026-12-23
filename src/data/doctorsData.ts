function addDaysIso(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

export const UPCOMING_DATES = [
  addDaysIso(0),
  addDaysIso(1),
  addDaysIso(2),
  addDaysIso(3),
  addDaysIso(4),
];
