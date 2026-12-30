/** The time of a home visit is kept as "07:30-08:30", on the 24-hour clock. */

const halfOf = (hour: number) => (hour < 12 ? 'am' : 'pm');
const onClock = (time: string) => {
  const [hour, minutes] = time.split(':').map(Number);
  return { hour, minutes, text: `${hour % 12 || 12}:${String(minutes).padStart(2, '0')}` };
};
const short = (text: string) => text.replace(':00', '');

/** The start large, the rest beside it: "7:30" and "to 8:30 am", or "11:00" and "am to 12 noon". */
export function splitVisitTime(timeSlot: string): { from: string; until: string } {
  const [start, end] = timeSlot.split('-').map(onClock);
  const endText = end.hour === 12 && end.minutes === 0 ? '12 noon' : `${short(end.text)} ${halfOf(end.hour)}`;
  return { from: start.text, until: halfOf(start.hour) === halfOf(end.hour) ? `to ${endText}` : `${halfOf(start.hour)} to ${endText}` };
}

/** "7:30 to 8:30 am" */
export function formatVisitTime(timeSlot: string): string {
  const { from, until } = splitVisitTime(timeSlot);
  return `${short(from)} ${until}`;
}

/** "7:30 am" */
export function formatVisitStart(timeSlot: string): string {
  const { text, hour } = onClock(timeSlot.split('-')[0]);
  return `${short(text)} ${halfOf(hour)}`;
}
