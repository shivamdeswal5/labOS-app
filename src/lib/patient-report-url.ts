/**
 * The patient-facing report page is served by this app at /v/<shareToken>.
 * Must match PUBLIC_REPORT_PATH in labOS-service (domain/report/public-report-url.ts),
 * which builds the same link for the PDF QR code and the WhatsApp notification.
 * Client-only: call it from event handlers or client-rendered views, where window exists.
 */
export function buildPatientReportUrl(shareToken: string): string {
  return `${window.location.origin}/v/${encodeURIComponent(shareToken)}`;
}
