import type { ReactNode } from 'react';
import { TubeRack } from './_components/tube-rack';

interface AuthScreenProps {
  title: string;
  subtitle?: ReactNode;
  /** Which parts of the form are done. The tubes in the picture fill with them. */
  doneParts?: boolean[];
  children: ReactNode;
}

/** The two halves of every page before signing in: our picture and the form. On a phone the picture is a strip on top. */
export function AuthScreen({ title, subtitle, doneParts = [], children }: AuthScreenProps) {
  const share = doneParts.length > 0 ? doneParts.filter(Boolean).length / doneParts.length : 0;

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1">
      <div className="relative flex flex-col overflow-hidden bg-deep bg-[radial-gradient(ellipse_at_50%_85%,#14616c_0%,transparent_62%)] px-5 pt-5 text-deep-foreground md:justify-between md:px-14 md:pt-10">
        <p className="text-xl font-semibold">Pathiq</p>
        <div className="hidden py-10 md:block">
          <p className="text-[clamp(2.5rem,4vw,3.75rem)] leading-[1.05] font-medium tracking-tight">
            Every sample,
            <br />
            on time.
          </p>
          <p className="mt-4.5 max-w-sm text-lg text-deep-muted">Register, enter results, sign and send. Made for independent labs.</p>
        </div>
        <TubeRack share={share} />
      </div>

      <main className="relative -mt-4 flex items-start rounded-t-3xl bg-card px-5 py-8 md:mt-0 md:items-center md:rounded-none md:p-10">
        <div className="mx-auto w-full max-w-100">
          <h1 className="text-[34px] leading-tight font-medium tracking-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-base text-muted-foreground">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
