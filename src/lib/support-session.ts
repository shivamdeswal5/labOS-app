/** Set by /auth/callback when Pathiq support signs in as a lab's owner, for the banner that says so. */
export const SUPPORT_SESSION_COOKIE = 'x-support-session';
export const SUPPORT_LAB_NAME_COOKIE = 'x-support-lab-name';

/** As long as the sign-in itself can last: the banner must never disappear while support is still signed in. */
export const SUPPORT_COOKIE_MAX_AGE_SECONDS = 400 * 24 * 60 * 60;

/** Call on every sign-in and sign-out, so the banner never appears over someone's own account. */
export function clearSupportSession(): void {
  for (const name of [SUPPORT_SESSION_COOKIE, SUPPORT_LAB_NAME_COOKIE]) {
    document.cookie = `${name}=; path=/; max-age=0`;
  }
}
