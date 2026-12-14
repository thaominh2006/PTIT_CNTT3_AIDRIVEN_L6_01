export const CURRENT_USER = 'Nam';

export function formatDate(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function hasTimeOverlap(booking, date, startTime, endTime) {
  if (!date || !startTime || !endTime || endTime <= startTime) return false;
  return booking.date === date && booking.startTime < endTime && booking.endTime > startTime;
}

export async function requestJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Đã xảy ra lỗi, vui lòng thử lại');
  }
  return data;
}
