import { SharedReportPage } from './_components/shared-report-page';

interface PatientReportPageProps {
  params: Promise<{ token: string }>;
}

export default async function PatientReportPage({ params }: PatientReportPageProps) {
  const { token } = await params;
  return <SharedReportPage token={token} />;
}
