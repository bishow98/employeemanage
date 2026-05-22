export function calcDuration(clockIn, clockOut) {
  if (!clockIn || !clockOut) return null;
  const diffMs = new Date(clockOut) - new Date(clockIn);
  const totalMinutes = Math.round(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { hours, minutes, totalMinutes };
}

export function formatDuration(clockIn, clockOut) {
  const d = calcDuration(clockIn, clockOut);
  if (!d) return '-';
  if (d.hours === 0) return `${d.minutes}m`;
  if (d.minutes === 0) return `${d.hours}h`;
  return `${d.hours}h ${d.minutes}m`;
}

export function totalDuration(records) {
  const total = records.reduce((sum, r) => {
    const d = calcDuration(r.clockIn, r.clockOut);
    return sum + (d?.totalMinutes || 0);
  }, 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function avgDuration(records) {
  const withClockOut = records.filter(r => r.clockOut);
  if (withClockOut.length === 0) return '-';
  const total = withClockOut.reduce((sum, r) => {
    const d = calcDuration(r.clockIn, r.clockOut);
    return sum + (d?.totalMinutes || 0);
  }, 0);
  const avg = Math.round(total / withClockOut.length);
  const h = Math.floor(avg / 60);
  const m = avg % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
