const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const AR_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const AR_WEEKDAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/** Convert western digits inside any string to Arabic-Indic digits. */
export function toArabicDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
}

/** 6500 -> ٦٬٥٠٠ */
export function arNumber(value: number): string {
  const grouped = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  return toArabicDigits(grouped);
}

export function arMoney(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return 'مش محدد';
  return `${arNumber(value)} جنيه`;
}

export function arPercent(value: number): string {
  return `${toArabicDigits(Math.round(value))}٪`;
}

/** Cairo wall-clock parts for a date, without relying on Intl locale data. */
export function cairoParts(date: Date) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const weekdayIndex = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pick('weekday'));
  return {
    year: Number(pick('year')),
    month: Number(pick('month')),
    day: Number(pick('day')),
    hour: Number(pick('hour')),
    minute: Number(pick('minute')),
    weekday: weekdayIndex < 0 ? 0 : weekdayIndex,
  };
}

export function formatLongDate(date: Date): string {
  const p = cairoParts(date);
  return `${AR_WEEKDAYS[p.weekday]} ${toArabicDigits(p.day)} ${AR_MONTHS[p.month - 1]} ${toArabicDigits(p.year)}`;
}

export function formatShortDate(date: Date): string {
  const p = cairoParts(date);
  return `${toArabicDigits(p.day)} ${AR_MONTHS[p.month - 1]}`;
}

export function formatClock(date: Date): string {
  const p = cairoParts(date);
  const hour12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  const suffix = p.hour < 12 ? 'ص' : 'م';
  const minutes = p.minute.toString().padStart(2, '0');
  return `${toArabicDigits(hour12)}:${toArabicDigits(minutes)} ${suffix}`;
}

export function timeAgo(iso: string, now = new Date()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const minutes = Math.max(0, Math.round((now.getTime() - then) / 60000));
  if (minutes < 60) return minutes <= 1 ? 'دلوقتي' : `من ${toArabicDigits(minutes)} دقيقة`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `من ${toArabicDigits(hours)} ساعة`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'امبارح';
  if (days < 30) return `من ${toArabicDigits(days)} أيام`;
  return `من ${toArabicDigits(Math.round(days / 30))} شهر`;
}

/** Day-of-year used as the journal issue number. */
export function issueNumber(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const diff = date.getTime() - start;
  return Math.floor(diff / 86400000);
}

export function dayKey(date: Date): string {
  const p = cairoParts(date);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

export function durationLabel(days: number | null | undefined): string {
  if (!days) return 'مش محدد';
  if (days === 1) return 'يوم واحد';
  if (days === 2) return 'يومين';
  if (days <= 10) return `${toArabicDigits(days)} أيام`;
  return `${toArabicDigits(days)} يوم`;
}

export function budgetLabel(min: number | null, max: number | null): string {
  if (min && max && min !== max) return `من ${arNumber(min)} لـ ${arNumber(max)} جنيه`;
  const single = max ?? min;
  return arMoney(single);
}
