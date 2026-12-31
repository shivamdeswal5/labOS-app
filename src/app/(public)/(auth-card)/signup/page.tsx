import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SignupForm } from './_components/signup-form';

export const metadata: Metadata = {
  title: 'Open your lab — Pathiq',
  description: 'Open an account for your diagnostic lab. Free for 14 days, no card needed.',
};

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
