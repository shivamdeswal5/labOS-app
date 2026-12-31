import type { Metadata } from 'next';
import { LoginForm } from './_components/login-form';

export const metadata: Metadata = {
  title: 'Sign in — Pathiq',
};

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams; // set by /auth/callback when an invite or reset link could not be used
  return <LoginForm isLinkInvalid={Boolean(error)} />;
}
