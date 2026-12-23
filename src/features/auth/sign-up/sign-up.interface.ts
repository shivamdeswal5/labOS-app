export interface SignUpDetails {
  email: string;
  password: string;
  ownerFullName: string;
}

export interface SignUpResult {
  /** True when Supabase must confirm the email before the first sign-in. */
  requiresEmailConfirmation: boolean;
}
