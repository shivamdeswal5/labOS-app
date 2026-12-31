import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to Pathiq, the software for independent diagnostic labs.',
};

/** Sign-in, sign-up and set-password. Each draws its own `AuthScreen`, because its picture follows the form. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return children;
}
