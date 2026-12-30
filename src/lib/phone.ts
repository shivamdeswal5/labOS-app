const INDIAN_MOBILE = /^(?:91|0)?([6-9]\d{9})$/;

/**
 * The one format in which patient and doctor mobiles are stored: "+919812345678". Accepts what people type
 * ("98123 45678", "+91 98123-45678", "098123 45678"). Null when it is not an Indian mobile number.
 */
export function toIndianMobile(input: string | null | undefined): string | null {
  const digits = INDIAN_MOBILE.exec((input ?? '').replace(/\D/g, ''))?.[1];
  return digits ? `+91${digits}` : null;
}

export const INDIAN_MOBILE_MESSAGE = 'Enter a valid Indian mobile number, for example 98123 45678';

/** "+919812345678" as people read it: "98123 45678". Any other number stays as it was typed. */
export function formatPhone(phone: string): string {
  const digits = toIndianMobile(phone)?.slice(3);
  return digits ? `${digits.slice(0, 5)} ${digits.slice(5)}` : phone;
}
