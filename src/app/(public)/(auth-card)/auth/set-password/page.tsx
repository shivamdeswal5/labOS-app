import type { Metadata } from 'next';
import { SetPasswordForm } from './_components/set-password-form';

export const metadata: Metadata = {
  title: 'Choose your password — Pathiq',
};

export default function SetPasswordPage() {
  return <SetPasswordForm />;
}
