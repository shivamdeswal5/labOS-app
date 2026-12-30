/** Money, dates and times as shown on screen and on paper. Ages are in `patient-age.ts`. */

const LAB_TIME_ZONE = 'Asia/Kolkata';
const NOT_RECORDED = '—';

type DateInput = string | number | Date | null | undefined;

const RUPEES = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** "₹4,82,450", and "₹99.50" only when there are paise. The backend sends some amounts as text ("150.00"). */
export function formatCurrency(amount: number | string): string {
  const text = RUPEES.format(Number(amount) + 0); // "+ 0" turns -0 into 0, so nothing reads "-₹0".
  return /\.\d$/.test(text) ? `${text}0` : text;
}

const dateFormatter = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-IN', { timeZone: LAB_TIME_ZONE, ...options });
  return (date: DateInput): string => (date ? format.format(new Date(date)) : NOT_RECORDED);
};

const DAY: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
const TIME: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };

/** "10 Sep" */
export const formatDayMonth = dateFormatter({ day: 'numeric', month: 'short' });
/** "10 Sep 2026" */
export const formatDate = dateFormatter(DAY);
/** "10 Sep 2026, 2:00 pm" */
export const formatDateTime = dateFormatter({ ...DAY, ...TIME });
/** "2:00 pm" */
export const formatTime = dateFormatter(TIME);
/** "Thursday, 24 December" */
export const formatWeekday = dateFormatter({ weekday: 'long', day: 'numeric', month: 'long' });

/** "December" */
export const formatMonthName = dateFormatter({ month: 'long' });

const DAY_IN_INDIA = new Intl.DateTimeFormat('en-CA', { timeZone: LAB_TIME_ZONE });

/** The calendar day in India as YYYY-MM-DD. `toISOString()` would give yesterday until 5:30 am. */
export const dayInIndia = (date: string | number | Date): string => DAY_IN_INDIA.format(new Date(date));
export const todayInIndia = (): string => dayInIndia(new Date());

/** "11:32 am" today, "03 Mar 2026" on another day. */
export const formatMoment = (moment: string): string => (dayInIndia(moment) === todayInIndia() ? formatTime(moment) : formatDate(moment));

const HOUR_MINUTES = 60;
const DAY_MINUTES = 24 * HOUR_MINUTES;

/** "2 h 10 min", and only the largest part from a day on: "3 days". */
export function formatDuration(minutes: number): string {
  if (minutes < HOUR_MINUTES) return `${minutes} min`;
  if (minutes < DAY_MINUTES) return [`${Math.floor(minutes / HOUR_MINUTES)} h`, minutes % HOUR_MINUTES && `${minutes % HOUR_MINUTES} min`].filter(Boolean).join(' ');
  const days = Math.floor(minutes / DAY_MINUTES);
  return days === 1 ? '1 day' : `${days} days`;
}
