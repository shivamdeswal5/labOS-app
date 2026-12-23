import { createServerClient } from '@supabase/ssr';
import { type EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { SUPPORT_COOKIE_MAX_AGE_SECONDS, SUPPORT_LAB_NAME_COOKIE, SUPPORT_SESSION_COOKIE } from '@/lib/support-session';

const SET_PASSWORD_PATH = '/auth/set-password';

/** Only same-site paths: `next=https://evil.example` or `//evil.example` would otherwise redirect off-site. */
function safeInternalPath(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/';
}

/** Finishes email links, OAuth sign-ins and support sign-ins on the server, so no token ever stays in the address bar. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const token_hash = searchParams.get('token_hash');
  const type = (searchParams.get('type') as EmailOtpType) || 'magiclink';
  const code = searchParams.get('code');
  const next = safeInternalPath(searchParams.get('next'));
  const isSupport = searchParams.get('support') === 'true';
  const labName = searchParams.get('lab_name') || '';

  // Invite links are sent on WhatsApp, which opens every link itself to draw a preview. That would use up the single-use
  // token, so a person must press a button first (/auth/confirm sends them back here with confirmed=1).
  const isSentLink = Boolean(token_hash) && next === SET_PASSWORD_PATH;
  if (isSentLink && searchParams.get('confirmed') !== '1') {
    return NextResponse.redirect(new URL(`/auth/confirm?${searchParams}`, origin));
  }

  const redirectUrl = new URL(next, origin);
  const response = NextResponse.redirect(redirectUrl);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      // Must match the browser client and middleware, or the new session is written where nothing reads it.
      cookieOptions: { name: 'sb-labos-auth-token' },
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // Flow 1: PKCE Code Exchange
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error('PKCE exchange failed:', error.message);
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(error.message)}`, origin),
      );
    }
  }

  // Flow 2: Token Hash OTP Verification (Magic links & Admin Support)
  if (token_hash) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    if (error) {
      console.error('OTP token verification failed:', error.message);
      return NextResponse.redirect(
        new URL(`/login?error=${encodeURIComponent(error.message)}`, origin),
      );
    }
  }

  // For the support banner. A sign-in of the person themselves must not keep a banner from an earlier support session.
  const supportCookie = { path: '/', maxAge: SUPPORT_COOKIE_MAX_AGE_SECONDS, sameSite: 'lax' } as const;
  if (isSupport) {
    response.cookies.set(SUPPORT_SESSION_COOKIE, 'true', supportCookie);
    response.cookies.set(SUPPORT_LAB_NAME_COOKIE, labName, supportCookie);
  } else {
    response.cookies.delete(SUPPORT_SESSION_COOKIE);
    response.cookies.delete(SUPPORT_LAB_NAME_COOKIE);
  }

  return response;
}
